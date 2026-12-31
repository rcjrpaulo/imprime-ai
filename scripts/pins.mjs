// Gera imagens verticais (1000 × 1500) para divulgar cada atividade no Pinterest, mais pins/pins.csv
// com título, descrição e link. Fica fora do CI: usa o Chrome instalado (puppeteer-core).
// Uso: npm run build && npm run pins [-- --limite=20] [--filtro=caca-palavras] [--pular=0]
import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME, pastaTemporaria } from './navegador.mjs';
import { criarServidor } from './servidor.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(RAIZ, 'dist'),
  PINS = join(RAIZ, 'pins');
if (!existsSync(join(DIST, 'sitemap.xml'))) {
  console.error('Rode "npm run build" antes.');
  process.exit(1);
}
const config = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x.startsWith(`--${nome}=`));
  return a ? a.split('=')[1] : padrao;
};
const limite = Number(arg('limite', '0')),
  filtro = arg('filtro', ''),
  pular = Number(arg('pular', '0'));

const CORES = {
  caca: '#e4572e',
  cruz: '#2f6fb7',
  sudoku: '#7a58c7',
  lab: '#2f9e6e',
  contas: '#d9488b',
  tab: '#b97f00',
  cali: '#0f8a94',
  bingo: '#c0392b',
  alfa: '#5c8a14',
};
const PAINEIS = {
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
const texto = t =>
  t
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const csv = v => `"${String(v).replace(/"/g, '""')}"`;
const fonte = arq => readFileSync(join(RAIZ, 'vendor/fontes', arq)).toString('base64');

// Páginas com folha (as que carregam o gerador), na ordem do sitemap
const caminhos = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m =>
  m[1].slice(config.baseUrl.length)
);
const alvos = [];
for (const caminho of caminhos) {
  if (filtro && !caminho.includes(filtro)) continue;
  const html = readFileSync(join(DIST, caminho, 'index.html'), 'utf8');
  if (!html.includes('id="dados-atividade"')) continue;
  alvos.push({
    caminho,
    titulo: texto(html.match(/<h1>([^<]*)<\/h1>/)[1]),
    descricao: texto(html.match(/<meta name="description" content="([^"]*)">/)[1]),
    cor: CORES[(html.match(/<body class="[^"]*cor-([a-z]+)/) || [])[1]] || CORES.caca,
    gabarito: html.includes('class="folha gabarito'),
  });
}
const lote = alvos.slice(pular, limite ? pular + limite : undefined);
console.log(`${alvos.length} páginas com folha; gerando ${lote.length} pin(s) em ${PINS}`);

mkdirSync(PINS, { recursive: true });
const servidor = criarServidor();
await new Promise((res, rej) => servidor.once('error', rej).listen(0, '127.0.0.1', res));
const base = `http://127.0.0.1:${servidor.address().port}${config.basePath}`;
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: pastaTemporaria('perfil-pins'),
  args: ['--disable-gpu'],
});
const linhas = [['titulo', 'descricao', 'link', 'imagem', 'painel_sugerido'].map(csv).join(',')];
try {
  const pagina = await navegador.newPage();
  await pagina.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  const css = `@font-face{font-family:F;src:url(data:font/woff2;base64,${fonte('fredoka.woff2')}) format('woff2');font-weight:400 700}
@font-face{font-family:L;src:url(data:font/woff2;base64,${fonte('playwrite-br-logo.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;overflow:hidden;font-family:F,sans-serif;color:#fff;position:relative;background:var(--cor)}
.fundo{position:absolute;inset:0;background:radial-gradient(circle at 20% 0,rgba(255,255,255,.22),transparent 55%),repeating-linear-gradient(0deg,transparent 0 58px,rgba(255,255,255,.09) 58px 60px)}
.topo{position:absolute;left:60px;right:60px;top:54px}.selo{display:inline-block;background:#fff;color:var(--cor);font-weight:700;font-size:27px;letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:8px 24px}
h1{font-weight:700;line-height:1.04;margin-top:22px;letter-spacing:-.01em;text-shadow:0 3px 0 rgba(0,0,0,.18)}
.folha{position:absolute;left:50%;top:var(--topo);width:var(--larg);transform:translateX(-50%) rotate(-2.2deg);border-radius:8px;box-shadow:0 30px 60px -20px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.08)}
.atras{position:absolute;left:50%;top:var(--topo);width:var(--larg);aspect-ratio:210/297;transform:translateX(-50%) rotate(3deg);background:#fdfbf5;border-radius:8px;box-shadow:0 20px 40px -20px rgba(0,0,0,.5)}
.base{position:absolute;left:0;right:0;bottom:0;height:150px;background:#1e2a3a;display:flex;align-items:center;justify-content:space-between;padding:0 60px}
.marca{font:400 52px L,cursive}.end{font-size:27px;font-weight:500;opacity:.92;text-align:right;line-height:1.25}.end b{display:block;color:#f6c445;font-weight:600}`;
  let feitos = 0;
  for (const alvo of lote) {
    await pagina.setViewport({ width: 1100, height: 1400, deviceScaleFactor: 1.5 });
    await pagina.goto(base + alvo.caminho, { waitUntil: 'networkidle0' });
    await pagina.evaluate(() => document.fonts.ready);
    const folha = await pagina.$('#folhas .folha');
    const imagem = await folha.screenshot({ encoding: 'base64' });
    const tam = alvo.titulo.length > 46 ? 62 : alvo.titulo.length > 30 ? 74 : 90;
    const linhasTitulo = Math.ceil((alvo.titulo.length * tam * 0.5) / 880);
    const topo = 54 + 52 + 22 + linhasTitulo * tam * 1.04 + 46;
    const largura = Math.min(800, Math.round((1500 - 150 + 150 - topo) * 0.62));
    await pagina.goto('about:blank');
    await pagina.setViewport({ width: 1000, height: 1500, deviceScaleFactor: 1 });
    await pagina.setContent(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css}</style></head><body style="--cor:${alvo.cor};--topo:${Math.round(topo)}px;--larg:${largura}px"><div class="fundo"></div>
<div class="topo"><span class="selo">Para imprimir${alvo.gabarito ? ' · com gabarito' : ''}</span><h1 style="font-size:${tam}px">${esc(alvo.titulo)}</h1></div>
<div class="atras"></div><img class="folha" src="data:image/png;base64,${imagem}" alt="">
<div class="base"><span class="marca">${esc(config.nome)}</span><span class="end"><b>Grátis, sem cadastro</b>${esc(config.baseUrl.replace(/^https?:\/\//, ''))}</span></div></body></html>`);
    await pagina.evaluate(() => document.fonts.ready);
    const nome = `${alvo.caminho.replace(/^\/|\/$/g, '').replace(/\//g, '--')}.png`;
    await pagina.screenshot({ path: join(PINS, nome), clip: { x: 0, y: 0, width: 1000, height: 1500 } });
    linhas.push(
      [
        alvo.titulo,
        alvo.descricao,
        config.baseUrl + alvo.caminho,
        nome,
        PAINEIS[alvo.caminho.split('/')[1]] || 'Atividades para imprimir',
      ]
        .map(csv)
        .join(',')
    );
    if (++feitos % 25 === 0) console.log(`  ${feitos}/${lote.length}`);
  }
} finally {
  await navegador.close();
  await new Promise(r => servidor.close(r));
}
writeFileSync(join(PINS, 'pins.csv'), '\ufeff' + linhas.join('\r\n') + '\r\n');
console.log(`Pronto: ${linhas.length - 1} imagem(ns) e pins/pins.csv.`);
