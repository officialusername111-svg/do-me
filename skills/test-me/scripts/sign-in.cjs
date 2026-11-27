#!/usr/bin/env node
// Signs in to a running app once and saves the session, so ui-check.cjs (or your own
// Playwright script) can open signed-in pages without typing the password again.
//
//   node ~/.claude/skills/test-me/scripts/sign-in.cjs <sign-in-page-url> <email> --out <state.json>
//        [--password-env NAME]   (default: reads the password from env var UI_PASSWORD)
//
// Only for test accounts on a local or test copy of the app. It finds the email field
// (type=email, or name/id containing "email" or "user"), the password field, presses Enter,
// waits for the page to change, and saves the session to --out.
// Exit code: 0 = signed in, 1 = still on the sign-in page, 2 = the script failed.
const path = require('path');
const { chromium } = require(path.join(__dirname, 'pw.cjs'));

(async () => {
  const args = process.argv.slice(2);
  const get = (flag, dflt) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : dflt; };
  const [url, email] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
  const out = get('--out', 'signed-in-state.json');
  const password = process.env[get('--password-env', 'UI_PASSWORD')];
  if (!url || !email || !password) {
    console.error('Need: <sign-in-page-url> <email> --out <file>, and the password in env var UI_PASSWORD (or --password-env NAME).');
    process.exit(2);
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'load' });
    const emailBox = page.locator('input[type=email], input[name*=email i], input[id*=email i], input[name*=user i], input[id*=user i]').first();
    await emailBox.fill(email);
    await page.locator('input[type=password]').first().fill(password);
    const before = page.url();
    await Promise.all([
      page.waitForURL((u) => u.toString() !== before, { timeout: 15000 }).catch(() => {}),
      page.locator('input[type=password]').first().press('Enter'),
    ]);
    await page.waitForLoadState('load');
    const stillThere = await page.locator('input[type=password]').count();
    await page.context().storageState({ path: out });
    console.log(stillThere ? `Still on the sign-in page (${page.url()}). Check the email and password.` : `Signed in. Now at ${page.url()}. Session saved to ${path.resolve(out)}`);
    process.exitCode = stillThere ? 1 : 0;
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('sign-in failed:', e); process.exit(2); });
