// Pedaços de página que dependem da configuração ou se repetem entre os tipos de página.
import { esc } from '../util.mjs';
import { urlExternaSegura } from '../../src/lib/seguro.js';

export function migalhasHtml(pg, u) {
  if (pg.caminho === '/' || pg.semIndice) return '';
  const itens = [['Início', '/'], ...pg.migalhas];
  return `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map(([r, c]) => `<li><a href="${u(c)}">${esc(r)}</a></li>`).join('')}<li aria-current="page">${esc(pg.h1)}</li></ol></nav>`;
}

export function gruposHtml(pg, u) {
  return (pg.grupos || [])
    .filter(g => g.links.length)
    .map(
      g =>
        `<section><h2>${esc(g.h2)}</h2><ul class="lista-links${g.colunas ? ' colunas' : ''}">${g.links.map(([c, r]) => `<li><a href="${u(c).replace(/&/g, '&amp;')}">${esc(r)}</a></li>`).join('')}</ul></section>`
    )
    .join('');
}

export const faqHtml = faq =>
  faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
export const secoesHtml = pg => (pg.secoes || []).map(s => `<h2>${esc(s.h2)}</h2>${s.html}`).join('');
export const perguntasHtml = pg =>
  pg.faq ? `<section class="faq texto"><h2>Perguntas frequentes</h2>${faqHtml(pg.faq)}</section>` : '';
export const anuncio = (posicao, { config, temAds }) =>
  temAds
    ? `<div class="ad-slot tela" hidden><ins class="adsbygoogle" data-ad-client="${esc(config.adsenseClient)}" data-ad-format="auto" data-full-width-responsive="true" data-tag-for-child-directed-treatment="1" data-posicao="${posicao}"></ins></div>`
    : '';

export function apoioHtml({ config }) {
  let h = '';
  const afiliados = Object.values(config.afiliados || {}).filter(a => urlExternaSegura(a.url));
  if (afiliados.length)
    h += `<aside class="afiliados tela" aria-label="Indicações"><h2>Indicações</h2><ul>${afiliados.map(a => `<li><a href="${esc(urlExternaSegura(a.url))}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.rotulo)}</a> <small>(link de afiliado)</small></li>`).join('')}</ul><p><small>Se você comprar por um link de afiliado, o site pode receber uma comissão, sem custo extra para você.</small></p></aside>`;
  if (config.pixChave)
    h += `<aside class="apoie tela" aria-label="Apoie o projeto"><h2>Apoie o projeto</h2><p>O Imprime Aí é gratuito. Se ele ajudou, você pode contribuir com qualquer valor por Pix. É voluntário e não libera nada a mais: tudo já é aberto.</p><p><code>${esc(config.pixChave)}</code> <button type="button" class="btn pequeno" data-copiar="${esc(config.pixChave)}">Copiar chave Pix</button></p></aside>`;
  return h;
}
