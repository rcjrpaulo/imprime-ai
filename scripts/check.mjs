// Verificador do site gerado: links e arquivos internos, âncoras, metadados obrigatórios e
// regras de segurança do HTML. Uso: npm run build && npm run check
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cspMeta, problemasDeHtml } from './seguranca.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
// DIST_DIR e SITE_CONFIG: os mesmos do build, para conferir uma cópia de teste.
const DIST = process.env.DIST_DIR || join(RAIZ, 'dist');
const config = JSON.parse(readFileSync(process.env.SITE_CONFIG || join(RAIZ, 'site.config.json'), 'utf8'));
const base = (config.basePath || '').replace(/\/$/, '');
if (!existsSync(DIST)) {
  console.error('dist/ não existe. Rode "npm run build" antes.');
  process.exit(1);
}

const htmls = [];
(function andar(pasta) {
  for (const nome of readdirSync(pasta)) {
    const cam = join(pasta, nome);
    if (statSync(cam).isDirectory()) andar(cam);
    else if (nome.endsWith('.html')) htmls.push(cam);
  }
})(DIST);

const erros = [];
const idsDe = new Map();
const ids = arquivo => {
  if (!idsDe.has(arquivo))
    idsDe.set(arquivo, new Set([...readFileSync(arquivo, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  return idsDe.get(arquivo);
};
const arquivoDe = caminho => {
  const alvo = join(DIST, decodeURIComponent(caminho));
  if (existsSync(alvo) && statSync(alvo).isDirectory())
    return existsSync(join(alvo, 'index.html')) && caminho.endsWith('/') ? join(alvo, 'index.html') : null;
  return existsSync(alvo) ? alvo : null;
};
const csp = cspMeta(config);
const titulos = new Map(),
  descricoes = new Map();
let links = 0;

for (const arquivo of htmls) {
  const html = readFileSync(arquivo, 'utf8');
  const rel = arquivo.slice(DIST.length);
  const falha = m => erros.push(`${rel}: ${m}`);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const url = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|https?:\/\/)/.test(url)) continue; // externos: conferidos à parte (rel) em problemasDeHtml
    links++;
    if (url.startsWith('#')) {
      if (url.length > 1 && !ids(arquivo).has(url.slice(1))) falha(`âncora inexistente ${url}`);
      continue;
    }
    if (!url.startsWith(base + '/')) {
      falha(`link fora do basePath: ${url}`);
      continue;
    }
    const [caminho, ancora] = url.slice(base.length).split('#');
    const alvo = arquivoDe(caminho.split('?')[0]);
    if (!alvo) {
      falha(`link quebrado: ${url}`);
      continue;
    }
    // Só confere âncora de páginas comuns: nos geradores e jogos o # carrega as opções (s=..., tema=...)
    if (ancora && alvo.endsWith('.html') && !ancora.includes('=') && !ids(alvo).has(ancora))
      falha(`âncora inexistente: ${url}`);
  }
  for (const p of problemasDeHtml(html)) falha(`segurança: ${p}`);
  if (!html.startsWith('<!doctype html>\n<html lang="pt-BR"')) falha('falta <html lang="pt-BR">');
  if (
    !html.includes(`<meta http-equiv="Content-Security-Policy" content="${csp.replace(/'/g, '&#39;')}">`) &&
    !html.includes(`<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  )
    falha('CSP ausente ou diferente da configuração');
  if (!html.includes('<meta name="referrer" content="strict-origin-when-cross-origin">')) falha('falta meta referrer');
  const titulo = (html.match(/<title>([^<]*)<\/title>/) || [])[1],
    descBruta = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1];
  const desc =
    descBruta &&
    descBruta
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
  if (!titulo) falha('sem <title>');
  else if (titulos.has(titulo)) falha(`título repetido (também em ${titulos.get(titulo)})`);
  else titulos.set(titulo, rel);
  if (!desc || desc.length < 50) falha('descrição ausente ou curta');
  else if (desc.length > 175) falha(`descrição longa (${desc.length})`);
  else if (descricoes.has(desc)) falha(`descrição repetida (também em ${descricoes.get(desc)})`);
  else descricoes.set(desc, rel);
  if (!rel.endsWith('404.html')) {
    if (!html.includes('<link rel="canonical" href="' + config.baseUrl)) falha('sem canonical');
    if (!html.includes('property="og:image"') || !html.includes('name="twitter:card"')) falha('sem Open Graph/Twitter');
    if (!html.includes('application/ld+json')) falha('sem JSON-LD');
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) falha('precisa ter exatamente um <h1>');
  for (const bloco of html.matchAll(/<script type="application\/(?:ld\+)?json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(bloco[1]);
    } catch {
      falha('bloco JSON inválido');
    }
  }
}
for (const fixo of [
  'sitemap.xml',
  'robots.txt',
  '404.html',
  'favicon.svg',
  'manifest.webmanifest',
  '_headers',
  'og/capa.png',
  'dados/temas.json',
])
  if (!existsSync(join(DIST, fixo))) erros.push(`falta ${fixo}`);
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : '';
const noMapa = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of noMapa)
  if (!loc.startsWith(config.baseUrl + '/') || !arquivoDe(loc.slice(config.baseUrl.length)))
    erros.push(`sitemap aponta para página inexistente: ${loc}`);
if (noMapa.length !== htmls.length - 1)
  erros.push(`sitemap tem ${noMapa.length} endereços para ${htmls.length - 1} páginas indexáveis`);

if (erros.length) {
  console.error(erros.slice(0, 60).join('\n'));
  console.error(`\n${erros.length} problema(s) em ${htmls.length} páginas.`);
  process.exit(1);
}
console.log(
  `Check ok: ${htmls.length} páginas, ${links} links e arquivos internos conferidos, ${noMapa.length} endereços no sitemap, 0 problemas.`
);
