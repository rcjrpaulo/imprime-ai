// Builds an image with the sheets of several pages side by side, to review the looks at once.
// Usage: node scripts/gallery.mjs <output.png> <base-url> <path[@n]> [...]   (@n = nth sheet of the page,
// starting at 0)
import puppeteer from 'puppeteer-core';
import { CHROME, tempFolder } from './browser.mjs';

const [output, base, ...paths] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: tempFolder('screenshot-profile'),
  args: ['--disable-gpu'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 1000 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  const images = [];
  for (const item of paths) {
    const [path, n = '0'] = item.split('@');
    await page.goto(base + path, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const sheets = await page.$$('.sheet');
    if (!sheets[Number(n)]) {
      console.error(`no sheet ${n} in ${path}`);
      continue;
    }
    images.push(await sheets[Number(n)].screenshot({ encoding: 'base64' }));
  }
  const columns = images.length > 1 ? 2 : 1;
  await page.setViewport({ width: 770 * columns, height: 1100 });
  await page.goto('about:blank'); // leaves the site: its CSP would block the embedded style of this montage
  await page.setContent(
    `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${columns},1fr);gap:8px;padding:8px">${images.map(i => `<img style="width:100%;display:block" src="data:image/png;base64,${i}">`).join('')}</body>`
  );
  await page.screenshot({ path: output, fullPage: true });
  console.log(output);
} finally {
  await browser.close();
}
