// Captura de tela com o Chrome instalado (para conferir o visual).
// Uso: node scripts/captura.mjs <url> <arquivo.png> [largura] [altura] [--inteira] [--claro|--escuro]
import puppeteer from 'puppeteer-core';
import { CHROME, pastaTemporaria } from './navegador.mjs';

const [url, arquivo, largura = '390', altura = '844', ...resto] = process.argv.slice(2);
if (!url || !arquivo) {
  console.error('Uso: node scripts/captura.mjs <url> <arquivo.png> [largura] [altura] [--inteira] [--claro|--escuro]');
  process.exit(1);
}
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: pastaTemporaria('perfil-captura'),
  args: ['--disable-gpu'],
});
try {
  const pagina = await navegador.newPage();
  const w = Number(largura);
  await pagina.setViewport({
    width: w,
    height: Number(altura),
    deviceScaleFactor: w < 600 ? 2 : 1,
    isMobile: w < 600,
    hasTouch: w < 600,
  });
  if (resto.includes('--claro') || resto.includes('--escuro'))
    await pagina.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: resto.includes('--escuro') ? 'dark' : 'light' },
    ]);
  await pagina.goto(url, { waitUntil: 'networkidle0' });
  await pagina.evaluate(() => document.fonts.ready);
  const transborda = await pagina.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  await pagina.screenshot({ path: arquivo, fullPage: resto.includes('--inteira') });
  console.log(
    `${arquivo} (${largura}x${altura})${transborda > 0 ? `  ATENÇÃO: a página transborda ${transborda}px na horizontal` : ''}`
  );
} finally {
  await navegador.close();
}
