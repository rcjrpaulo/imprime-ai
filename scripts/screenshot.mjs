// Screenshot with the installed Chrome (to check the looks).
// Usage: node scripts/screenshot.mjs <url> <file.png> [width] [height] [--full] [--light|--dark]
import puppeteer from 'puppeteer-core';
import { CHROME, tempFolder } from './browser.mjs';

const [url, file, width = '390', height = '844', ...remainder] = process.argv.slice(2);
if (!url || !file) {
  console.error('Usage: node scripts/screenshot.mjs <url> <file.png> [width] [height] [--full] [--light|--dark]');
  process.exit(1);
}
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: tempFolder('screenshot-profile'),
  args: ['--disable-gpu'],
});
try {
  const page = await browser.newPage();
  const w = Number(width);
  await page.setViewport({
    width: w,
    height: Number(height),
    deviceScaleFactor: w < 600 ? 2 : 1,
    isMobile: w < 600,
    hasTouch: w < 600,
  });
  if (remainder.includes('--light') || remainder.includes('--dark'))
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: remainder.includes('--dark') ? 'dark' : 'light' },
    ]);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  await page.screenshot({ path: file, fullPage: remainder.includes('--full') });
  console.log(
    `${file} (${width}x${height})${overflows > 0 ? `  WARNING: the page overflows by ${overflows}px horizontally` : ''}`
  );
} finally {
  await browser.close();
}
