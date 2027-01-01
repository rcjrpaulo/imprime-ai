// End-to-end test in the installed Chrome (puppeteer-core, without downloading a browser).
// Usage: npm run build && npm run e2e
// What it proves:
//  1. with the default configuration, NO request leaves the site's origin and the CSP reports nothing;
//  2. generator: generate another, change options, own list and a link that reopens the same sheet;
//  3. malicious input in the address (#) and in the localStorage becomes neither HTML nor code;
//  4. games played to the end: word search, sudoku (daily challenge, with streak), crossword, maze and
//     times tables;
//  5. printing to A4 PDF (sheet + answer key on separate pages);
//  6. "delete my data" clears only what belongs to the site;
//  7. in a test copy with ads and statistics ON: nothing from third parties before the acceptance,
//     separate options, declining works, and only what was accepted is loaded (Consent Mode v2);
//  8. data stored by the first version of the site (keys in Portuguese) keeps working.
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CHROME, tempFolder } from './browser.mjs';
import { createSiteServer } from './server.mjs';
import { DIST, scoreboard, PORT, OUTPUT } from './e2e/support.mjs';
import { mainPages } from './e2e/pages.mjs';
import { generator } from './e2e/generator.mjs';
import { maliciousInput } from './e2e/inputs.mjs';
import { gamesToTheEnd } from './e2e/games.mjs';
import { print } from './e2e/print.mjs';
import { deleteData, consent } from './e2e/privacy.mjs';
import { firstVersionData } from './e2e/legacy-data.mjs';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Run "npm run build" before the e2e.');
  process.exit(1);
}
const STEPS = [mainPages, generator, maliciousInput, gamesToTheEnd, print, deleteData, consent, firstVersionData];

const server = createSiteServer();
await new Promise((res, rej) => server.once('error', rej).listen(PORT, '127.0.0.1', res));
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: tempFolder('e2e-profile'),
  args: ['--disable-gpu'],
});
const { failures } = scoreboard;

try {
  for (const step of STEPS) await step(browser);
} catch (e) {
  failures.push(`exception: ${e.stack || e}`);
  console.error(e);
} finally {
  await browser.close();
  await new Promise(r => server.close(r));
}

console.log(`\ne2e: ${scoreboard.passed} checks passed, ${failures.length} failed.`);
if (failures.length) {
  console.log('Failures:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log(`Generated files (PDFs and screenshots): ${OUTPUT}`);
