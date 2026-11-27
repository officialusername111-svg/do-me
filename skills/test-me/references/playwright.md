# Playwright: the shared browser for UI and UX checks

Playwright is installed once for the whole computer (global npm copy, plus its Chrome). It is
the **first choice** for every UI and UX check in every project: frontend-tester,
everyday-user, reference-enforcer, logical-hunter repros, and test-me's UI lane. A project
never needs its own copy, and adding one to a project still needs that project's owner OK.

Why this and not the app's browser pane: agents run in their own shells and only have Bash.
Playwright works from Bash, so every agent can drive a real browser and save real pictures.

## Is it here?

```bash
playwright --version          # prints "Version 1.x"
```

If it is missing: `npm install -g playwright && playwright install chromium`
(set-me does this on a fresh machine).

## The three helpers (all in `~/.claude/skills/test-me/scripts/`)

| Helper | What it does |
|---|---|
| `ui-check.cjs` | Opens pages at several widths. Saves a picture of each one. Lists problems: console errors, failed requests, sideways scrolling, controls with no name, images with no alt text, text under 12px, tap targets under 24px on phones. |
| `sign-in.cjs` | Signs in once with a test account and saves the session to a file, so the other scripts open signed-in pages. |
| `pw.cjs` | Lets your own script load Playwright from any folder: `const { chromium } = require(require('os').homedir() + '/.claude/skills/test-me/scripts/pw.cjs')`. |

### Quick sweep

```bash
S=~/.claude/skills/test-me/scripts
node $S/ui-check.cjs http://localhost:5000/ http://localhost:5000/Events --out ui-evidence/sweep
# --widths 320,768,1280 is the default. Add --dark for dark mode.
```

Exit code 0 means nothing found, 1 means problems were listed, and 2 means the check itself
broke. Every finding names the element, so it can go straight into a report. The pictures and
`report.json` in `--out` are the evidence pack (DISPATCH.md §0 rule 4). Hand them on, so no
later agent opens the browser again for the same thing.

### Signed-in pages

```bash
UI_PASSWORD='<test password from the project CLAUDE.md>' \
  node $S/sign-in.cjs http://localhost:5000/Account/SignIn owner@example.com --out ui-evidence/owner.json
node $S/ui-check.cjs http://localhost:5000/Dashboard --state ui-evidence/owner.json --out ui-evidence/owner
```

Use only the test or demo accounts the project names, on a local or test copy of the app.
Never a real person's password. Do not commit the saved session file.

## Flows: write a short script

The sweep checks how pages *look*. Flows (fill a form, click Save, lock a list) need a script.
Keep it in the run's evidence folder, not in the project, unless the project already has a
Playwright test folder.

```js
// ui-evidence/flow-lock-list.cjs
const { chromium } = require(require('os').homedir() + '/.claude/skills/test-me/scripts/pw.cjs');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ storageState: 'ui-evidence/owner.json', viewport: { width: 1280, height: 900 } });
  await page.goto('http://localhost:5000/Events/EVT-2026-0012/Final');
  await page.getByRole('button', { name: 'Lock the list' }).click();
  await page.getByText('List locked').waitFor();                 // the check: fails loudly if missing
  await page.screenshot({ path: 'ui-evidence/locked.png', fullPage: true });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
```

Rules for flow scripts:
- Find things the way a person sees them: `getByRole`, `getByLabel`, `getByText`. Never by
  CSS position. If a control can't be found by its name, that is a finding.
- Pick a list row by its name, never by its place. Many lists show the newest first, so
  "the last one" is often an old record, and the check passes for the wrong reason.
- A number that looks odd is a reason to stop and look at the picture, even when the check
  passed. (A brand-new link that already has 8 entries means the script opened the wrong one.)
- Steps that change data (lock, delete, go live) go last in the script. Restart the app to reset
  its test data before running the script again.
- Every PASS needs a line that would fail if the thing were broken (`waitFor`, `expect`),
  plus a picture.
- Phone checks: `browser.newContext({ ...devices['iPhone SE'] })`, or a viewport 320 to 375 wide
  with `isMobile: true, hasTouch: true`.
- Keyboard checks: `page.keyboard.press('Tab')`, then
  `await page.evaluate(() => document.activeElement.outerHTML)` to see where focus went.
- One app start and one sign-in for the whole pass (§0 "Dispatch economy").

## UX checks the pictures are for

The helper finds the mechanical problems. The pictures are for the judgment calls, which the
agent makes by opening the PNG files with Read:
- Can the least confident user (from the project's `.claude/rules/domain*.md`) tell what the
  page is for, and what to press next?
- Is the main action the most visible thing? Are words the owner's words, not developer words?
- Does it still read on a small phone and on the widest screen the project names?

## When the browser can't run

If the app won't start or Chrome won't launch, report **blocked** with the exact error. Fall
back to HTTP checks plus reading the HTML only for things that need no browser, and label
those verdicts "markup only".
