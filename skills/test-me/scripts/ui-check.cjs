#!/usr/bin/env node
// Quick UI/UX sweep with Playwright. Works for any project; needs only the running app's URL.
//
//   node ~/.claude/skills/test-me/scripts/ui-check.cjs <url> [<url> ...]
//        [--widths 320,768,1280] [--out <folder>] [--state <signed-in-state.json>]
//        [--dark] [--no-full]
//
// For every page at every width it saves a screenshot and checks:
//   - errors in the browser console, and crashes in the page's own script
//   - requests that failed or came back 400+
//   - the page scrolling sideways (and which elements stick out)
//   - buttons, links and fields with no name a screen reader could read
//   - images with no alt text
//   - text smaller than 12px (change with --min-text 14 when the project's users need bigger)
//   - tap targets smaller than 24x24px (only at widths under 768)
// It writes report.json plus one screenshot per page and width into --out.
// Exit code: 0 = nothing found, 1 = problems found, 2 = the check itself failed.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require(path.join(__dirname, 'pw.cjs'));

function parseArgs(argv) {
  const o = { urls: [], widths: [320, 768, 1280], out: null, state: null, dark: false, full: true, minText: 12 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--widths') o.widths = argv[++i].split(',').map(Number).filter(Boolean);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--state') o.state = argv[++i];
    else if (a === '--min-text') o.minText = Number(argv[++i]) || 12;
    else if (a === '--dark') o.dark = true;
    else if (a === '--no-full') o.full = false;
    else if (a === '--help' || a === '-h') { o.help = true; }
    else o.urls.push(a);
  }
  return o;
}

function slug(u) {
  try { const x = new URL(u); return (x.pathname + x.search).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'; }
  catch (_) { return 'page'; }
}

// Runs inside the page. Must not use anything from outside its own body.
function pageChecks({ phoneWidth, minText }) {
  const vis = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false; // screen-reader-only text is hidden on purpose
    if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') return false;
    return true;
  };
  const describe = (el) => {
    let d = el.tagName.toLowerCase();
    if (el.id) d += '#' + el.id;
    else if (el.classList.length) d += '.' + [...el.classList].slice(0, 2).join('.');
    const t = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return t ? `${d} "${t}"` : d;
  };
  const nameOf = (el) => {
    const aria = el.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
    const lb = el.getAttribute('aria-labelledby');
    if (lb) { const t = lb.split(/\s+/).map((id) => document.getElementById(id)?.innerText || '').join(' ').trim(); if (t) return t; }
    if (el.labels && el.labels.length) { const t = [...el.labels].map((l) => l.innerText).join(' ').trim(); if (t) return t; }
    const txt = (el.innerText || '').trim();
    if (txt) return txt;
    const img = el.querySelector && el.querySelector('img[alt]');
    if (img && img.alt.trim()) return img.alt.trim();
    if (el.title && el.title.trim()) return el.title.trim();
    if (el.tagName === 'INPUT' && ['submit', 'button', 'reset'].includes(el.type) && el.value) return el.value;
    if (el.placeholder) return el.placeholder; // weak, but a name
    return '';
  };

  const vw = document.documentElement.clientWidth;
  const sideScroll = document.documentElement.scrollWidth > vw + 1;
  const stickOut = [];
  if (sideScroll) {
    for (const el of document.body.querySelectorAll('*')) {
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      // Report the outermost elements that stick out, not every child inside them.
      if (r.right > vw + 1 && !stickOut.some((o) => o.node.contains(el))) stickOut.push({ node: el, text: `${describe(el)} (right edge at ${Math.round(r.right)}px)` });
      if (stickOut.length >= 5) break;
    }
  }

  const controls = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link]')].filter(vis);
  const unnamed = controls.filter((el) => !nameOf(el)).slice(0, 10).map(describe);
  const noAlt = [...document.querySelectorAll('img')].filter((el) => vis(el) && !el.hasAttribute('alt')).slice(0, 10).map((el) => el.getAttribute('src') || describe(el));

  const smallText = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode() && smallText.length < 10) {
    const n = walker.currentNode;
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || !vis(el)) continue;
    seen.add(el);
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px < minText) smallText.push(`${describe(el)} (${px}px)`);
  }

  const smallTaps = [];
  if (phoneWidth) {
    for (const el of controls) {
      const r = el.getBoundingClientRect();
      const inlineLink = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, td');
      if (!inlineLink && (r.width < 24 || r.height < 24)) smallTaps.push(`${describe(el)} (${Math.round(r.width)}x${Math.round(r.height)})`);
      if (smallTaps.length >= 10) break;
    }
  }

  return { title: document.title, sideScroll, pageWidth: document.documentElement.scrollWidth, viewWidth: vw, stickOut: stickOut.map((o) => o.text), unnamed, noAlt, smallText, smallTaps };
}

(async () => {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.urls.length) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 17).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    process.exit(o.help ? 0 : 2);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const out = path.resolve(o.out || path.join(os.tmpdir(), 'ui-check', stamp));
  fs.mkdirSync(out, { recursive: true });

  const browser = await chromium.launch();
  const report = { started: new Date().toISOString(), out, widths: o.widths, pages: [] };
  let problems = 0;
  try {
    for (const url of o.urls) {
      for (const w of o.widths) {
        const phone = w < 768;
        const ctx = await browser.newContext({
          viewport: { width: w, height: phone ? 800 : 900 },
          deviceScaleFactor: 1,
          isMobile: phone,
          hasTouch: phone,
          colorScheme: o.dark ? 'dark' : 'light',
          storageState: o.state || undefined,
        });
        const page = await ctx.newPage();
        const consoleErrors = [];
        const pageErrors = [];
        const failed = [];
        page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
        page.on('pageerror', (e) => pageErrors.push(String(e.message || e).slice(0, 300)));
        page.on('requestfailed', (r) => failed.push(`${r.method()} ${r.url()} (${r.failure()?.errorText || 'failed'})`));
        page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.request().method()} ${r.url()} (${r.status()})`); });

        const entry = { url, width: w };
        try {
          const resp = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
          await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
          entry.status = resp ? resp.status() : null;
          entry.finalUrl = page.url();
          Object.assign(entry, await page.evaluate(pageChecks, { phoneWidth: phone, minText: o.minText }));
          const shot = path.join(out, `${slug(url)}-${w}.png`);
          await page.screenshot({ path: shot, fullPage: o.full });
          entry.screenshot = shot;
        } catch (e) {
          entry.error = String(e.message || e).split('\n')[0];
        }
        entry.consoleErrors = consoleErrors;
        entry.pageErrors = pageErrors;
        entry.failedRequests = [...new Set(failed)];
        const n = (entry.error ? 1 : 0) + (entry.status >= 400 ? 1 : 0) + (entry.sideScroll ? 1 : 0)
          + consoleErrors.length + pageErrors.length + entry.failedRequests.length
          + (entry.unnamed || []).length + (entry.noAlt || []).length + (entry.smallText || []).length + (entry.smallTaps || []).length;
        entry.problemCount = n;
        problems += n;
        report.pages.push(entry);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));

  // Build each page's problem lines, then pull out the ones repeated on several pages
  // (a shared top bar, say) so they are listed once instead of burying the rest.
  const kinds = [['consoleErrors', 'console error'], ['pageErrors', 'script crash'], ['failedRequests', 'failed request'], ['unnamed', 'control with no name'], ['noAlt', 'image with no alt text'], ['smallText', `text under ${o.minText}px`], ['smallTaps', 'tap target under 24px']];
  for (const p of report.pages) {
    const lines = [];
    if (p.error) lines.push(`could not open: ${p.error}`);
    if (p.status >= 400) lines.push(`page answered ${p.status}`);
    if (p.finalUrl && p.finalUrl !== p.url) lines.push(`ended up at ${p.finalUrl}`);
    if (p.sideScroll) lines.push(`scrolls sideways (${p.pageWidth}px wide in a ${p.viewWidth}px screen). Sticking out: ${p.stickOut.join('; ')}`);
    for (const [k, label] of kinds) for (const v of p[k] || []) lines.push(`${label}: ${v}`);
    p.lines = lines;
  }
  const shared = new Map(); // "width|line" -> count of pages
  for (const p of report.pages) for (const l of p.lines) { if (!l.startsWith('scrolls sideways')) { const k = `${p.width}|${l}`; shared.set(k, (shared.get(k) || 0) + 1); } }
  const pagesAt = (w) => report.pages.filter((p) => p.width === w).length;
  const isShared = (p, l) => pagesAt(p.width) > 1 && (shared.get(`${p.width}|${l}`) || 0) > 1;
  for (const p of report.pages) {
    const own = p.lines.filter((l) => !isShared(p, l));
    const nShared = p.lines.length - own.length;
    const head = p.lines.length ? `${p.lines.length} problem(s)${nShared ? `, ${nShared} also on other pages (listed at the end)` : ''}` : 'OK';
    console.log(`\n${p.url} at ${p.width}px  ->  ${head}${p.screenshot ? '\n  picture: ' + p.screenshot : ''}`);
    for (const l of own) console.log('  - ' + l);
  }
  const sharedByWidth = {};
  for (const [k, n] of shared) if (n > 1) { const [w, ...rest] = k.split('|'); (sharedByWidth[w] = sharedByWidth[w] || []).push(`${rest.join('|')}  [on ${n} of ${pagesAt(Number(w))} pages]`); }
  for (const w of Object.keys(sharedByWidth)) {
    console.log(`\nSeen on more than one page at ${w}px (probably a shared part like the top bar):`);
    for (const l of sharedByWidth[w]) console.log('  - ' + l);
  }
  report.shared = sharedByWidth;
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nReport: ${path.join(out, 'report.json')}`);
  process.exit(problems ? 1 : 0);
})().catch((e) => { console.error('ui-check failed:', e); process.exit(2); });
