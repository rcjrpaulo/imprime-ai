// Turns the description of a page (scripts/pages/) into HTML. There are four types: home, activity, game and
// text.
import { esc, safeJson } from '../util.mjs';
import { ACTIVITIES, playHash, controlsHtml, renderActivity, resolveParams } from '../../src/lib/activities.js';
import { pageSeed } from '../../src/lib/rng.js';
import { ad, supportHtml, faqHtml, groupsHtml, breadcrumbsHtml, questionsHtml, sectionsHtml } from './blocks.mjs';
import { frame } from './frame.mjs';

// The public address of a game is in Portuguese; its script in src/client is not.
const GAME_FILES = {
  'caca-palavras': 'game-word-search',
  sudoku: 'game-sudoku',
  cruzadinha: 'game-crossword',
  labirinto: 'game-maze',
  tabuada: 'game-times-tables',
};

/** What the browser receives of a theme: without the fields that only serve the build. */
export const publicTheme = (themes, slug) => ({
  title: themes[slug].title,
  words: themes[slug].words,
  ...(themes[slug].clues ? { clues: themes[slug].clues } : {}),
});

/**
 * Sheet data: the same objects assemble the sheet in the build and go in the page's JSON, for the browser to
 * redraw it.
 */
function sheetData({ type, params = {}, themeSlug = '' }, seed, { themes, wordBank, metrics, identity }) {
  const data = {
    type,
    page: { ...params, s: seed },
    theme: themeSlug ? publicTheme(themes, themeSlug) : null,
    themeSlug,
    site: identity,
  };
  if (type === 'alfabetizacao') data.wordBank = wordBank;
  if (type === 'caligrafia') data.metrics = metrics;
  return data;
}

function workshopHtml(pg, site) {
  const { u } = site;
  const data = sheetData(pg.activity, pageSeed(pg.path), site);
  const { type, themeSlug } = data;
  const p = resolveParams(type, data.page, {});
  const r = renderActivity(type, p, data);
  const game = ACTIVITIES[type].game;
  const sheets =
    r.sheets.join('') +
    (r.answerKeys.length
      ? '<p class="answer-key-label screen">Gabarito (sai em página separada)</p>' + r.answerKeys.join('')
      : '');
  return `<div class="workshop">
<aside class="panel screen" aria-label="Opções e impressão">
<div class="actions">
<button type="button" class="btn primary" id="btn-print">Imprimir</button>
<div class="pair"><button type="button" class="btn" id="btn-another">Gerar outra</button>${game ? `<a class="btn" id="btn-play" href="${u(`/jogar/${game}/`)}#${esc(playHash(type, p, themeSlug))}">Jogar online</a>` : '<button type="button" class="btn" id="btn-link">Copiar link</button>'}</div>
<label class="check"${r.answerKeys.length ? '' : ' hidden'}><input type="checkbox" id="with-answer-key" checked> Imprimir também o gabarito (em página separada)</label>
<p class="sheet-code">Código desta folha: <b id="sheet-code">${esc(p.s)}</b></p>
${game ? '<button type="button" class="btn small" id="btn-link">Copiar link desta folha</button>' : ''}
</div>
<h2>Opções</h2>
<button type="button" class="btn small options-toggle" id="options-toggle" aria-expanded="false" aria-controls="options">Mostrar ou esconder as opções</button>
<form id="options" autocomplete="off">${controlsHtml(type, p, data)}</form>
<noscript><p class="note">A folha ao lado já pode ser impressa pelo menu do navegador. Para mudar as opções ou gerar outra, ative o JavaScript.</p></noscript>
</aside>
<div><p class="sheet-notice screen" id="sheet-notice" role="status">${esc(r.notice || '')}</p><div class="sheets" id="sheets">${sheets}</div></div>
</div>
<script type="application/json" id="activity-data">${safeJson(data)}</script>`;
}

function gameHtml(pg, u) {
  return `<section class="game" aria-label="${esc(pg.gameName)}">
<div class="game-modes" role="group" aria-label="Modo de jogo"><button type="button" data-mode="daily" aria-pressed="true">Desafio do dia</button><button type="button" data-mode="free" aria-pressed="false">Jogo livre</button></div>
${pg.form ? `<form class="game-options" id="game-options" hidden autocomplete="off">${pg.form}</form>` : ''}
<div class="game-status"><span class="time" id="g-time" aria-label="Tempo">00:00</span><span id="g-info" role="status"></span><span class="streak" id="g-streak"></span></div>
<div class="game-stage" id="stage"><noscript>Este jogo precisa de JavaScript. Se preferir, <a href="${u(pg.print)}">imprima a versão em papel</a>.</noscript></div>
<div class="game-end" id="end" hidden><h2>Muito bem!</h2><p id="end-text"></p><div class="game-actions"><button type="button" class="btn primary" id="end-another">Jogar outro</button><button type="button" class="btn" id="end-copy">Copiar link deste jogo</button></div></div>
<div class="game-actions"><button type="button" class="btn small" id="g-new">Novo jogo</button><button type="button" class="btn small" id="g-restart">Recomeçar</button><a class="btn small" id="g-print" href="${u(pg.print)}">Imprimir este jogo</a></div>
</section>`;
}

const header = (pg, u) =>
  `${breadcrumbsHtml(pg, u)}<h1>${esc(pg.h1 || '')}</h1>${pg.intro ? `<p class="intro">${esc(pg.intro)}</p>` : ''}`;

function home(pg, site) {
  const data = sheetData(pg.homeSheet, pageSeed('/capa'), site);
  const sheet = renderActivity(data.type, resolveParams(data.type, data.page, {}), data).sheets[0];
  const body = pg.body
    .replace('{{HOME_SHEET}}', sheet)
    .replace('{{FAQ}}', faqHtml(pg.faq))
    .replace('{{SUPPORT}}', supportHtml(site) + ad('home', site));
  return frame(pg, body, site);
}

function activity(pg, site) {
  const body = `<div class="screen">${header(pg, site.u)}${pg.highlight || ''}</div>
${workshopHtml(pg, site)}
<div class="screen">${ad('middle', site)}<div class="prose">${sectionsHtml(pg)}</div>
${questionsHtml(pg)}
${groupsHtml(pg, site.u)}</div>`;
  return frame(pg, body, site, { scripts: ['client/workshop.js'], className: `page-activity color-${pg.color}` });
}

function game(pg, site) {
  const body = `${header(pg, site.u)}
${gameHtml(pg, site.u)}
${ad('middle', site)}<div class="prose">${sectionsHtml(pg)}</div>
${groupsHtml(pg, site.u)}`;
  return frame(pg, body, site, {
    scripts: [`client/${GAME_FILES[pg.game]}.js`],
    className: `page-plain page-game color-${pg.color}`,
  });
}

function text(pg, site) {
  const body = `${header(pg, site.u)}
${pg.body}
${questionsHtml(pg)}
${groupsHtml(pg, site.u)}${pg.path === '/sobre/' ? supportHtml(site) : ''}`;
  return frame(pg, body, site);
}

export function render(pg, site) {
  if (pg.type === 'home') return home(pg, site);
  if (pg.activity) return activity(pg, site);
  if (pg.type === 'game') return game(pg, site);
  return text(pg, site);
}
