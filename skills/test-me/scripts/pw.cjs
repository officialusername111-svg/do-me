// Loads the computer-wide Playwright install, from any folder, for any project.
// Usage in a test script (CommonJS):
//   const { chromium, devices } = require(require('os').homedir() + '/.claude/skills/test-me/scripts/pw.cjs');
// Order tried: the current project's own copy, then the global npm copy.
// If neither exists it stops with the one command that fixes it.
const path = require('path');
const { execSync } = require('child_process');

function load() {
  try { return require(require.resolve('playwright', { paths: [process.cwd()] })); } catch (_) {}
  let root = '';
  try { root = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (_) {}
  if (root) {
    try { return require(path.join(root, 'playwright')); } catch (_) {}
  }
  const msg = 'Playwright is not installed on this computer. Fix: npm install -g playwright && playwright install chromium';
  console.error(msg);
  process.exit(3);
}

module.exports = load();
