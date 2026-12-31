// Monta uma imagem com as folhas de várias páginas lado a lado, para revisar o visual de uma vez.
// Uso: node scripts/galeria.mjs <saida.png> <url-base> <caminho[@n]> [...]   (@n = n-ésima folha da página, começando em 0)
import puppeteer from 'puppeteer-core';
import { CHROME, pastaTemporaria } from './navegador.mjs';

const [saida, base, ...caminhos] = process.argv.slice(2);
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: pastaTemporaria('perfil-captura'),
  args: ['--disable-gpu'],
});
try {
  const pagina = await navegador.newPage();
  await pagina.setViewport({ width: 1500, height: 1000 });
  await pagina.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  const imagens = [];
  for (const item of caminhos) {
    const [caminho, n = '0'] = item.split('@');
    await pagina.goto(base + caminho, { waitUntil: 'networkidle0' });
    await pagina.evaluate(() => document.fonts.ready);
    const folhas = await pagina.$$('.folha');
    if (!folhas[Number(n)]) {
      console.error(`sem folha ${n} em ${caminho}`);
      continue;
    }
    imagens.push(await folhas[Number(n)].screenshot({ encoding: 'base64' }));
  }
  const colunas = imagens.length > 1 ? 2 : 1;
  await pagina.setViewport({ width: 770 * colunas, height: 1100 });
  await pagina.goto('about:blank'); // sai do site: a CSP dele bloquearia o estilo embutido desta montagem
  await pagina.setContent(
    `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${colunas},1fr);gap:8px;padding:8px">${imagens.map(i => `<img style="width:100%;display:block" src="data:image/png;base64,${i}">`).join('')}</body>`
  );
  await pagina.screenshot({ path: saida, fullPage: true });
  console.log(saida);
} finally {
  await navegador.close();
}
