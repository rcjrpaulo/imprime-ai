// Registry of the activities: options (controls), default parameters and assembly of the sheets.
// Used by the build (static HTML) and by the browser (generate another, change options).
// Each activity lives in src/lib/activities/ and has: defaults (parameters), controls (form), generate (draw)
// and render (sheets and answer keys in HTML).
//
// The activity names, the parameter names (`nivel`, `tam`, `lista`…) and the option values (`facil`,
// `embaralhada`…) are in Portuguese on purpose: they are part of the addresses and of the # of the links people
// share. Renaming one of them breaks links that already exist. Inside the generators the names are in English.
import { escapeHtml } from './text.js';
import { cleanSeed, cleanCode, cleanText, LIMITS } from './sanitize.js';
import { tableNumber } from './activities/common.js';
import { wordSearch } from './activities/word-search.js';
import { crossword } from './activities/crossword.js';
import { sudoku } from './activities/sudoku.js';
import { maze } from './activities/maze.js';
import { arithmetic } from './activities/arithmetic.js';
import { timesTable } from './activities/times-tables.js';
import { bingo } from './activities/bingo.js';
import { literacy } from './activities/literacy.js';
import { handwriting } from './activities/handwriting.js';

export const ACTIVITIES = {
  'caca-palavras': wordSearch,
  cruzadinha: crossword,
  sudoku,
  labirinto: maze,
  continhas: arithmetic,
  tabuada: timesTable,
  bingo,
  alfabetizacao: literacy,
  caligrafia: handwriting,
};

/**
 * Joins the type's defaults + the page's defaults + what came from the address (untrusted input).
 * Only accepts known keys; the seed and the options have a fixed format and the free texts have a limit.
 */
export function resolveParams(type, fromPage = {}, fromAddress = {}) {
  const defaults = ACTIVITIES[type].defaults;
  const p = { ...defaults, ...fromPage };
  for (const k of Object.keys(defaults)) {
    if (!Object.hasOwn(fromAddress, k) || typeof fromAddress[k] !== 'string') continue;
    const v = fromAddress[k];
    if (k === 's') p.s = cleanSeed(v, p.s);
    else if (k in LIMITS) p[k] = cleanText(v, LIMITS[k]);
    else p[k] = cleanCode(v, p[k]);
  }
  return p;
}

/**
 * The part after the # in the "Jogar online" (play online) link that matches the current sheet (same seed, same
 * game).
 */
export function playHash(type, p, themeSlug) {
  const q = new URLSearchParams();
  q.set('s', p.s);
  if (type === 'tabuada') {
    if (p.modo === 'estudo') q.set('tab', p.n);
    else if (p.modo === 'embaralhada') {
      const a = Math.min(tableNumber(p.de, 2), tableNumber(p.ate, 9)),
        z = Math.max(tableNumber(p.de, 2), tableNumber(p.ate, 9));
      q.set('tab', Array.from({ length: z - a + 1 }, (_, i) => a + i).join(','));
    }
    return q.toString();
  }
  const usesList = 'lista' in ACTIVITIES[type].defaults && p.lista;
  if (themeSlug && !usesList) q.set('tema', themeSlug);
  for (const k of ['nivel', 'tam']) if (k in ACTIVITIES[type].defaults) q.set(k, p[k]);
  if (type === 'cruzadinha') q.set('q', p.q);
  if (usesList) q.set('lista', p.lista);
  return q.toString();
}

export function renderActivity(type, p, data) {
  return ACTIVITIES[type].render(p, data);
}

/** HTML of the options form. */
export function controlsHtml(type, p, data) {
  const esc = escapeHtml;
  return ACTIVITIES[type]
    .controls(p, data)
    .map(c => {
      const id = `op-${c.id}`;
      const hint = c.hint ? `<small id="${id}-hint">${esc(c.hint)}</small>` : '';
      const described = c.hint ? ` aria-describedby="${id}-hint"` : '';
      let field;
      if (c.type === 'area')
        field = `<textarea id="${id}" name="${c.id}" rows="4" maxlength="${c.max}"${described}>${esc(p[c.id] || '')}</textarea>`;
      else if (c.type === 'text')
        field = `<input id="${id}" name="${c.id}" type="text" maxlength="${c.max}" value="${esc(p[c.id] || '')}"${described}>`;
      else
        field = `<select id="${id}" name="${c.id}"${described}>${c.options.map(([v, r]) => `<option value="${esc(v)}"${String(p[c.id]) === String(v) ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
      return `<div class="field field-${c.type || 'select'}"><label for="${id}">${esc(c.label)}</label>${field}${hint}</div>`;
    })
    .join('');
}
