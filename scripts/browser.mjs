// Where Chrome is and where the test scripts (e2e, screenshots, pins) keep temporary files.
// CHROME_PATH and TMP_FOLDER can be set in the environment; nothing is downloaded.
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
export const CHROME = CANDIDATES.find(c => c && existsSync(c));
if (!CHROME) {
  console.error('Chrome not found. Set CHROME_PATH to the path of the executable.');
  process.exit(1);
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export function tempFolder(name) {
  const folder = join(process.env.TMP_FOLDER || join(ROOT, '.tmp'), name);
  mkdirSync(folder, { recursive: true });
  return folder;
}
