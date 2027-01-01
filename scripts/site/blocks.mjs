// Pieces of page that depend on the configuration or repeat across the page types.
import { esc } from '../util.mjs';
import { safeExternalUrl } from '../../src/lib/sanitize.js';

export function breadcrumbsHtml(pg, u) {
  if (pg.path === '/' || pg.noIndex) return '';
  const items = [['Início', '/'], ...pg.breadcrumbs];
  return `<nav class="breadcrumbs" aria-label="Você está em"><ol>${items.map(([r, c]) => `<li><a href="${u(c)}">${esc(r)}</a></li>`).join('')}<li aria-current="page">${esc(pg.h1)}</li></ol></nav>`;
}

export function groupsHtml(pg, u) {
  return (pg.groups || [])
    .filter(g => g.links.length)
    .map(
      g =>
        `<section><h2>${esc(g.h2)}</h2><ul class="link-list${g.columns ? ' columns' : ''}">${g.links.map(([c, r]) => `<li><a href="${u(c).replace(/&/g, '&amp;')}">${esc(r)}</a></li>`).join('')}</ul></section>`
    )
    .join('');
}

export const faqHtml = faq =>
  faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
export const sectionsHtml = pg => (pg.sections || []).map(s => `<h2>${esc(s.h2)}</h2>${s.html}`).join('');
export const questionsHtml = pg =>
  pg.faq ? `<section class="faq prose"><h2>Perguntas frequentes</h2>${faqHtml(pg.faq)}</section>` : '';
export const ad = (position, { config, hasAds }) =>
  hasAds
    ? `<div class="ad-slot screen" hidden><ins class="adsbygoogle" data-ad-client="${esc(config.adsenseClient)}" data-ad-format="auto" data-full-width-responsive="true" data-tag-for-child-directed-treatment="1" data-position="${position}"></ins></div>`
    : '';

export function supportHtml({ config }) {
  let h = '';
  const affiliates = Object.values(config.affiliates || {}).filter(a => safeExternalUrl(a.url));
  if (affiliates.length)
    h += `<aside class="affiliates screen" aria-label="Indicações"><h2>Indicações</h2><ul>${affiliates.map(a => `<li><a href="${esc(safeExternalUrl(a.url))}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.label)}</a> <small>(link de afiliado)</small></li>`).join('')}</ul><p><small>Se você comprar por um link de afiliado, o site pode receber uma comissão, sem custo extra para você.</small></p></aside>`;
  if (config.pixKey)
    h += `<aside class="support screen" aria-label="Apoie o projeto"><h2>Apoie o projeto</h2><p>O Imprime Aí é gratuito. Se ele ajudou, você pode contribuir com qualquer valor por Pix. É voluntário e não libera nada a mais: tudo já é aberto.</p><p><code>${esc(config.pixKey)}</code> <button type="button" class="btn small" data-copy="${esc(config.pixKey)}">Copiar chave Pix</button></p></aside>`;
  return h;
}
