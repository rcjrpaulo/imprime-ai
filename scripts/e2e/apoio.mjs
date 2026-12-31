// O que todas as etapas do e2e usam: endereço do site, placar, aba vigiada e a busca por código injetado.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pastaTemporaria } from '../navegador.mjs';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const DIST = join(RAIZ, 'dist');
export const config = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
export const PORTA = Number(process.env.PORTA || 8104);
export const ORIGEM = `http://127.0.0.1:${PORTA}`;
export const BASE = ORIGEM + config.basePath;
export const SAIDA = pastaTemporaria('e2e');

export const placar = { passou: 0, falhas: [] };
export const ok = (cond, nome) => {
  if (cond) {
    placar.passou++;
    console.log(`  ok  ${nome}`);
  } else {
    placar.falhas.push(nome);
    console.log(`  FALHOU  ${nome}`);
  }
};
export const etapa = nome => console.log(`\n${nome}`);

/** Abre uma aba vigiada: registra (e bloqueia) toda requisição para fora da origem e todo erro de console/CSP. */
export async function novaAba(contexto, { largura = 390, altura = 844, origem = ORIGEM } = {}) {
  const pagina = await contexto.newPage();
  await pagina.setViewport({
    width: largura,
    height: altura,
    deviceScaleFactor: 1,
    isMobile: largura < 600,
    hasTouch: largura < 600,
  });
  const externas = [],
    erros = [];
  await pagina.setRequestInterception(true);
  pagina.on('request', req => {
    const url = req.url();
    if (url.startsWith(origem + '/') || /^(data|blob|about):/.test(url)) return req.continue();
    externas.push(url);
    req.abort();
  });
  pagina.on('pageerror', e => erros.push(`erro de script: ${e.message}`));
  pagina.on('console', m => {
    if (m.type() === 'error' && !/net::ERR_FAILED|ERR_BLOCKED_BY_CLIENT/.test(m.text()))
      erros.push(`console: ${m.text()}`);
  });
  return { pagina, externas, erros };
}
export const ir = async (pagina, caminho, base = BASE) => {
  await pagina.goto(base + caminho, { waitUntil: 'networkidle0' });
  await pagina.evaluate(() => document.fonts.ready);
};
export const xssDisparou = pagina =>
  pagina.evaluate(
    () =>
      !!(
        window.__xss ||
        {}.polluted ||
        document.querySelector(
          'img[src="x"], script:not([src]):not([type^="application/"]), iframe, [onerror], [onload], [onclick], [onmouseover]'
        )
      )
  );
