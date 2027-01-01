// Generates vertical images (1000 × 1500) to promote each activity on Pinterest, plus pins/pins.csv
// with title, description and link. Kept out of CI: it uses the installed Chrome (puppeteer-core).
// Usage: npm run build && npm run pins [-- --limit=20] [--filter=caca-palavras] [--skip=0]
import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME, tempFolder } from './browser.mjs';
import { createSiteServer } from './server.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist'),
  PINS = join(ROOT, 'pins');
if (!existsSync(join(DIST, 'sitemap.xml'))) {
  console.error('Run "npm run build" first.');
  process.exit(1);
}
const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const arg = (name, fallback) => {
  const a = process.argv.find(x => x.startsWith(`--${name}=`));
  return a ? a.split('=')[1] : fallback;
};
const limit = Number(arg('limit', '0')),
  filter = arg('filter', ''),
  skip = Number(arg('skip', '0'));

const COLORS = {
  search: '#e4572e',
  cross: '#2f6fb7',
  sudoku: '#7a58c7',
  maze: '#2f9e6e',
  sums: '#d9488b',
  times: '#b97f00',
  writing: '#0f8a94',
  bingo: '#c0392b',
  literacy: '#5c8a14',
};
const BOARDS = {
  'caca-palavras': 'Caça-palavras para imprimir',
  cruzadinha: 'Cruzadinhas para imprimir',
  sudoku: 'Sudoku para imprimir',
  labirinto: 'Labirintos para imprimir',
  continhas: 'Continhas e matemática',
  tabuada: 'Tabuada',
  caligrafia: 'Caligrafia e alfabetização',
  bingo: 'Bingo para imprimir',
  alfabetizacao: 'Caligrafia e alfabetização',
  'datas-comemorativas': 'Datas comemorativas',
  atividades: 'Atividades por ano escolar',
};
const text = t =>
  t
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const csv = v => `"${String(v).replace(/"/g, '""')}"`;
const font = file => readFileSync(join(ROOT, 'vendor/fonts', file)).toString('base64');

// Pages with a sheet (the ones that load the generator), in sitemap order
const paths = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m =>
  m[1].slice(config.baseUrl.length)
);
const targets = [];
for (const path of paths) {
  if (filter && !path.includes(filter)) continue;
  const html = readFileSync(join(DIST, path, 'index.html'), 'utf8');
  if (!html.includes('id="activity-data"')) continue;
  targets.push({
    path,
    title: text(html.match(/<h1>([^<]*)<\/h1>/)[1]),
    description: text(html.match(/<meta name="description" content="([^"]*)">/)[1]),
    color: COLORS[(html.match(/<body class="[^"]*color-([a-z]+)/) || [])[1]] || COLORS.search,
    answerKey: html.includes('class="sheet answer-key'),
  });
}
const batch = targets.slice(skip, limit ? skip + limit : undefined);
console.log(`${targets.length} pages with a sheet; generating ${batch.length} pin(s) in ${PINS}`);

mkdirSync(PINS, { recursive: true });
const server = createSiteServer();
await new Promise((res, rej) => server.once('error', rej).listen(0, '127.0.0.1', res));
const base = `http://127.0.0.1:${server.address().port}${config.basePath}`;
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: tempFolder('pins-profile'),
  args: ['--disable-gpu'],
});
const rows = [['title', 'description', 'link', 'image', 'suggested_board'].map(csv).join(',')];
try {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  const css = `@font-face{font-family:F;src:url(data:font/woff2;base64,${font('fredoka.woff2')}) format('woff2');font-weight:400 700}
@font-face{font-family:L;src:url(data:font/woff2;base64,${font('playwrite-br-logo.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;overflow:hidden;font-family:F,sans-serif;color:#fff;position:relative;background:var(--color)}
.backdrop{position:absolute;inset:0;background:radial-gradient(circle at 20% 0,rgba(255,255,255,.22),transparent 55%),repeating-linear-gradient(0deg,transparent 0 58px,rgba(255,255,255,.09) 58px 60px)}
.top{position:absolute;left:60px;right:60px;top:54px}.badge{display:inline-block;background:#fff;color:var(--color);font-weight:700;font-size:27px;letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:8px 24px}
h1{font-weight:700;line-height:1.04;margin-top:22px;letter-spacing:-.01em;text-shadow:0 3px 0 rgba(0,0,0,.18)}
.sheet{position:absolute;left:50%;top:var(--top);width:var(--width);transform:translateX(-50%) rotate(-2.2deg);border-radius:8px;box-shadow:0 30px 60px -20px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.08)}
.behind{position:absolute;left:50%;top:var(--top);width:var(--width);aspect-ratio:210/297;transform:translateX(-50%) rotate(3deg);background:#fdfbf5;border-radius:8px;box-shadow:0 20px 40px -20px rgba(0,0,0,.5)}
.base{position:absolute;left:0;right:0;bottom:0;height:150px;background:#1e2a3a;display:flex;align-items:center;justify-content:space-between;padding:0 60px}
.brand{font:400 52px L,cursive}.address{font-size:27px;font-weight:500;opacity:.92;text-align:right;line-height:1.25}.address b{display:block;color:#f6c445;font-weight:600}`;
  let done = 0;
  for (const target of batch) {
    await page.setViewport({ width: 1100, height: 1400, deviceScaleFactor: 1.5 });
    await page.goto(base + target.path, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const sheet = await page.$('#sheets .sheet');
    const image = await sheet.screenshot({ encoding: 'base64' });
    const size = target.title.length > 46 ? 62 : target.title.length > 30 ? 74 : 90;
    const titleLines = Math.ceil((target.title.length * size * 0.5) / 880);
    const top = 54 + 52 + 22 + titleLines * size * 1.04 + 46;
    const width = Math.min(800, Math.round((1500 - 150 + 150 - top) * 0.62));
    await page.goto('about:blank');
    await page.setViewport({ width: 1000, height: 1500, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css}</style></head><body style="--color:${target.color};--top:${Math.round(top)}px;--width:${width}px"><div class="backdrop"></div>
<div class="top"><span class="badge">Para imprimir${target.answerKey ? ' · com gabarito' : ''}</span><h1 style="font-size:${size}px">${esc(target.title)}</h1></div>
<div class="behind"></div><img class="sheet" src="data:image/png;base64,${image}" alt="">
<div class="base"><span class="brand">${esc(config.name)}</span><span class="address"><b>Grátis, sem cadastro</b>${esc(config.baseUrl.replace(/^https?:\/\//, ''))}</span></div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const name = `${target.path.replace(/^\/|\/$/g, '').replace(/\//g, '--')}.png`;
    await page.screenshot({ path: join(PINS, name), clip: { x: 0, y: 0, width: 1000, height: 1500 } });
    rows.push(
      [
        target.title,
        target.description,
        config.baseUrl + target.path,
        name,
        BOARDS[target.path.split('/')[1]] || 'Atividades para imprimir',
      ]
        .map(csv)
        .join(',')
    );
    if (++done % 25 === 0) console.log(`  ${done}/${batch.length}`);
  }
} finally {
  await browser.close();
  await new Promise(r => server.close(r));
}
writeFileSync(join(PINS, 'pins.csv'), '\ufeff' + rows.join('\r\n') + '\r\n');
console.log(`Done: ${rows.length - 1} image(s) and pins/pins.csv.`);
