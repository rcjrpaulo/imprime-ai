// What all the e2e steps use: site address, scoreboard, watched tab and the search for injected code.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempFolder } from '../browser.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const DIST = join(ROOT, 'dist');
export const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
export const PORT = Number(process.env.PORT || 8104);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const BASE = ORIGIN + config.basePath;
export const OUTPUT = tempFolder('e2e');

export const scoreboard = { passed: 0, failures: [] };
export const ok = (cond, name) => {
  if (cond) {
    scoreboard.passed++;
    console.log(`  ok  ${name}`);
  } else {
    scoreboard.failures.push(name);
    console.log(`  FAILED  ${name}`);
  }
};
export const step = name => console.log(`\n${name}`);

/** Opens a watched tab: records (and blocks) every request leaving the origin and every console/CSP error. */
export async function newTab(context, { width = 390, height = 844, origin = ORIGIN } = {}) {
  const page = await context.newPage();
  await page.setViewport({
    width,
    height,
    deviceScaleFactor: 1,
    isMobile: width < 600,
    hasTouch: width < 600,
  });
  const external = [],
    errors = [];
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = req.url();
    if (url.startsWith(origin + '/') || /^(data|blob|about):/.test(url)) return req.continue();
    external.push(url);
    req.abort();
  });
  page.on('pageerror', e => errors.push(`script error: ${e.message}`));
  page.on('console', m => {
    if (m.type() === 'error' && !/net::ERR_FAILED|ERR_BLOCKED_BY_CLIENT/.test(m.text()))
      errors.push(`console: ${m.text()}`);
  });
  return { page, external, errors };
}
export const goTo = async (page, path, base = BASE) => {
  await page.goto(base + path, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
};
export const xssFired = page =>
  page.evaluate(
    () =>
      !!(
        window.__xss ||
        {}.polluted ||
        document.querySelector(
          'img[src="x"], script:not([src]):not([type^="application/"]), iframe, [onerror], [onload], [onclick], [onmouseover]'
        )
      )
  );
