// Online word search: drag from the start to the end of the word, or tap the first and the last letter.
import { startGame, base, fetchJson } from './game-common.js';
import { ACTIVITIES } from '../lib/activities.js';
import { wordCells } from '../lib/word-search.js';
import { hashText } from '../lib/rng.js';

const COLORS = ['#e4572e', '#2f6fb7', '#2f9e6e', '#d99a06', '#7a58c7', '#d9488b', '#0f8a94', '#6c9a1f'];
const SVG = 'http://www.w3.org/2000/svg';

const ARROWS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

const boardHtml = (rows, columns) => `<p class="game-title"></p>
<div class="wsg"><div class="wsg-board" id="wsg-board"><div class="wsg-grid" role="grid" aria-label="Diagrama de letras"></div>
<svg viewBox="0 0 ${Number(columns)} ${Number(rows)}" preserveAspectRatio="none" aria-hidden="true"><g id="wsg-found"></g><line id="wsg-preview" stroke="#1e2a3a" stroke-opacity=".28" stroke-width=".74" stroke-linecap="round" visibility="hidden"/></svg></div>
<ul class="wsg-list" aria-label="Palavras para encontrar"></ul></div>`;

function drawGrid(gridEl, grid) {
  const buttons = [];
  grid.forEach((row, l) =>
    row.forEach((letter, c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = letter;
      b.dataset.l = l;
      b.dataset.c = c;
      b.setAttribute('aria-label', `${letter}, linha ${l + 1}, coluna ${c + 1}`);
      b.tabIndex = l === 0 && c === 0 ? 0 : -1;
      gridEl.appendChild(b);
      buttons.push(b);
    })
  );
  return buttons;
}

/**
 * Adjusts the end of the stroke to the nearest valid direction (horizontal, vertical or diagonal), without
 * leaving the grid.
 */
function straighten(a, b, rows, columns) {
  const dl = b.l - a.l,
    dc = b.c - a.c;
  if (!dl && !dc) return { ...a, fl: a.l, fc: a.c, n: 1, pl: 0, pc: 0 };
  const angle = Math.round(Math.atan2(dl, dc) / (Math.PI / 4));
  const pl = [0, 1, 1, 1, 0, -1, -1, -1][(angle + 8) % 8],
    pc = [1, 1, 0, -1, -1, -1, 0, 1][(angle + 8) % 8];
  let n = Math.max(Math.abs(dl), Math.abs(dc));
  while (n > 0 && (a.l + pl * n < 0 || a.l + pl * n >= rows || a.c + pc * n < 0 || a.c + pc * n >= columns)) n--;
  return { ...a, fl: a.l + pl * n, fc: a.c + pc * n, n: n + 1, pl, pc };
}

/** Does the stroke cover the whole word? It counts from start to end and from end to start. */
function covers(stroke, cells) {
  if (cells.length !== stroke.n) return false;
  const start = `${stroke.l},${stroke.c}`,
    end = `${stroke.fl},${stroke.fc}`;
  const p0 = cells[0].join(','),
    p1 = cells[cells.length - 1].join(',');
  return (p0 === start && p1 === end) || (p0 === end && p1 === start);
}

function wordMark(cells, color) {
  const [l0, c0] = cells[0],
    [l1, c1] = cells[cells.length - 1];
  const line = document.createElementNS(SVG, 'line');
  const attributes = {
    x1: c0 + 0.5,
    y1: l0 + 0.5,
    x2: c1 + 0.5,
    y2: l1 + 0.5,
    stroke: color,
    'stroke-opacity': 0.42,
    'stroke-width': 0.74,
    'stroke-linecap': 'round',
  };
  for (const [k, v] of Object.entries(attributes)) line.setAttribute(k, v);
  return line;
}

/** List of words and count. Returns tryStroke(stroke): marks the word if the stroke covers one that is missing. */
function createSearch(stage, words, ctx) {
  const list = stage.querySelector('.wsg-list'),
    foundGroup = stage.querySelector('#wsg-found');
  const items = words.map(word => {
    const li = document.createElement('li');
    li.textContent = word.text;
    li.dataset.key = word.key;
    list.appendChild(li);
    return { li, found: false, cells: wordCells(word) };
  });
  let found = 0;
  const progress = () => ctx.info(`${found} de ${items.length} palavras`);
  progress();
  return stroke => {
    const item = items.find(it => !it.found && covers(stroke, it.cells));
    if (!item) return;
    item.found = true;
    item.li.classList.add('found');
    foundGroup.appendChild(wordMark(item.cells, COLORS[found % COLORS.length]));
    found++;
    progress();
    if (found === items.length) ctx.finish(`Você encontrou as ${items.length} palavras.`);
  };
}

/** Tap two letters: the first stays highlighted (anchor) until the second. */
function createTap(buttonOf, strike) {
  let anchor = null;
  const release = () => {
    if (anchor) buttonOf(anchor).classList.remove('anchor');
    anchor = null;
  };
  const tap = cell => {
    if (!anchor) {
      anchor = cell;
      buttonOf(cell).classList.add('anchor');
      return;
    }
    const a = anchor;
    release();
    if (a.l !== cell.l || a.c !== cell.c) strike(a, cell);
  };
  return { tap, release };
}

function bindDrag(stage, { rows, columns }, tap, strike) {
  const board = stage.querySelector('#wsg-board'),
    gridEl = stage.querySelector('.wsg-grid'),
    preview = stage.querySelector('#wsg-preview');
  let drag = null;
  const cellAtPoint = (x, y) => {
    const r = gridEl.getBoundingClientRect();
    const c = Math.min(columns - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * columns)));
    const l = Math.min(rows - 1, Math.max(0, Math.floor(((y - r.top) / r.height) * rows)));
    return { l, c };
  };
  const drawPreview = r => {
    preview.setAttribute('x1', r.c + 0.5);
    preview.setAttribute('y1', r.l + 0.5);
    preview.setAttribute('x2', r.fc + 0.5);
    preview.setAttribute('y2', r.fl + 0.5);
    preview.setAttribute('visibility', 'visible');
  };
  board.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { start: cellAtPoint(e.clientX, e.clientY), moved: false };
    board.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  board.addEventListener('pointermove', e => {
    if (!drag) return;
    const cell = cellAtPoint(e.clientX, e.clientY);
    if (cell.l !== drag.start.l || cell.c !== drag.start.c) drag.moved = true;
    if (drag.moved) drawPreview(straighten(drag.start, cell, rows, columns));
  });
  board.addEventListener('pointerup', e => {
    if (!drag) return;
    const cell = cellAtPoint(e.clientX, e.clientY);
    preview.setAttribute('visibility', 'hidden');
    const a = drag;
    drag = null;
    if (a.moved && (cell.l !== a.start.l || cell.c !== a.start.c)) {
      tap.release();
      strike(a.start, cell);
    } else tap.tap(a.start);
  });
  board.addEventListener('pointercancel', () => {
    drag = null;
    preview.setAttribute('visibility', 'hidden');
  });
}

/** Keyboard: arrows move through the diagram; Enter or space marks the first and then the last letter. */
function bindKeyboard(gridEl, { rows, columns }, buttonOf, tap) {
  gridEl.addEventListener('keydown', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const l = Number(b.dataset.l),
      c = Number(b.dataset.c);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tap.tap({ l, c });
      return;
    }
    const move = ARROWS[e.key];
    if (!move) return;
    e.preventDefault();
    b.tabIndex = -1;
    const target = buttonOf({
      l: Math.min(rows - 1, Math.max(0, l + move[0])),
      c: Math.min(columns - 1, Math.max(0, c + move[1])),
    });
    target.tabIndex = 0;
    target.focus();
  });
}

startGame({
  game: 'caca-palavras',
  defaults: { tema: 'animais', nivel: 'medio', tam: 'm', lista: '' },
  async ofTheDay(date) {
    const index = await fetchJson('/data/themes.json');
    const chosen = index[hashText(`tema-do-dia:${date}`) % index.length];
    return { tema: chosen.slug, nivel: 'medio', tam: 'm', lista: '' };
  },
  async render(ctx) {
    const { opts, stage } = ctx;
    const themeData = opts.lista ? null : await fetchJson(`/data/theme/${opts.tema}.json`);
    if (!ctx.current()) return;
    const p = {
      ...ACTIVITIES['caca-palavras'].defaults,
      s: ctx.seed,
      nivel: opts.nivel,
      tam: opts.tam,
      lista: opts.lista || '',
    };
    const { game } = ACTIVITIES['caca-palavras'].generate(p, { theme: themeData });
    ctx.print(
      themeData
        ? `${base}/caca-palavras/${opts.tema}/#${new URLSearchParams({ s: ctx.seed, nivel: opts.nivel, tam: opts.tam })}`
        : `${base}/caca-palavras/#${new URLSearchParams({ s: ctx.seed, nivel: opts.nivel, tam: opts.tam, lista: opts.lista })}`
    );

    stage.innerHTML = boardHtml(game.rows, game.columns);
    stage.querySelector('.game-title').textContent = themeData ? `Tema: ${themeData.title}` : 'Lista personalizada';
    const gridEl = stage.querySelector('.wsg-grid');
    gridEl.style.setProperty('--c', game.columns);
    const buttons = drawGrid(gridEl, game.grid);
    const buttonOf = ({ l, c }) => buttons[l * game.columns + c];
    const tryStroke = createSearch(stage, game.words, ctx);
    const strike = (a, b) => tryStroke(straighten(a, b, game.rows, game.columns));
    const tap = createTap(buttonOf, strike);
    bindDrag(stage, game, tap, strike);
    bindKeyboard(gridEl, game, buttonOf, tap);
  },
});
