// Drawing of the activities in HTML/SVG. Everything here returns text, so it runs the same in the build (Node)
// and in the browser: the sheet in the static HTML is the same one the generator redraws.
import { escapeHtml as e } from './text.js';
import { wordCells } from './word-search.js';
import { E, S } from './maze.js';
import { figureSvg } from './figures.js';

const FONT = 'Arial, Helvetica, sans-serif';

/** Frame of an A4 sheet. */
export function sheet({
  title,
  instruction = '',
  body,
  data,
  seed,
  header = true,
  answerKey = false,
  className = '',
  score = '',
}) {
  const heading =
    header && !answerKey
      ? `<div class="sh-fields"><span class="sh-field sh-name">Nome:<i></i></span><span class="sh-field sh-date">Data:<i></i></span><span class="sh-field sh-class">Turma:<i></i></span></div>`
      : '';
  return `<section class="sheet${answerKey ? ' answer-key' : ''}${className ? ' ' + className : ''}" aria-label="${e(answerKey ? 'Gabarito: ' : 'Folha: ')}${e(title)}">
<div class="sheet-inner">${heading}
<div class="sh-top"><h2 class="sh-title">${answerKey ? '<span class="sh-badge">Gabarito</span> ' : ''}${e(title)}</h2>${instruction ? `<p class="sh-instruction">${e(instruction)}</p>` : ''}</div>
<div class="sh-body">${body}</div>
<div class="sh-footer"><span>${e(data.site.name)} · ${e(data.site.address)}</span><span>${score ? e(score) + ' · ' : ''}folha ${e(seed)}</span></div>
</div></section>`;
}

// ---------- Word search ----------
export function wordSearchSvg(game, { answerKey = false, large = false } = {}) {
  const { rows, columns, grid } = game;
  const W = columns * 10,
    H = rows * 10;
  let marks = '';
  if (answerKey) {
    for (const p of game.words) {
      const cells = wordCells(p);
      const [l0, c0] = cells[0],
        [l1, c1] = cells[cells.length - 1];
      marks += `<line x1="${c0 * 10 + 5}" y1="${l0 * 10 + 5}" x2="${c1 * 10 + 5}" y2="${l1 * 10 + 5}"/>`;
    }
    marks = `<g stroke="#f2b824" stroke-opacity=".55" stroke-width="7.4" stroke-linecap="round">${marks}</g>`;
  }
  let letters = '';
  for (let l = 0; l < rows; l++) {
    letters += `<text y="${l * 10 + 5}">`;
    for (let c = 0; c < columns; c++)
      letters += `<tspan x="${c * 10 + 5}" dy="${c === 0 ? '.36em' : 0}">${e(grid[l][c])}</tspan>`;
    letters += '</text>';
  }
  return `<svg class="ws-grid" viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Diagrama de letras do caça-palavras, ${rows} por ${columns}">
<rect x="-2" y="-2" width="${W + 4}" height="${H + 4}" rx="4" fill="#fff" stroke="#1e2a3a" stroke-width=".9"/>${marks}
<g font-family="${FONT}" font-size="${large ? 6.6 : 6}" font-weight="${large ? 700 : 600}" text-anchor="middle" fill="#111">${letters}</g></svg>`;
}

export function wordSearchHtml(game, options = {}) {
  const n = game.words.length;
  const columns = options.large ? (n > 9 ? 3 : 2) : n > 12 ? 4 : 3;
  const list = game.words.map(p => `<li>${e(p.text)}</li>`).join('');
  const width = options.large ? 100 : game.columns <= 10 ? 80 : game.columns <= 13 ? 88 : game.columns <= 15 ? 92 : 96;
  return `<div class="ws${options.large ? ' ws-large' : ''}"><div class="ws-area w-${width}">${wordSearchSvg(game, options)}</div>
<ul class="ws-list col-${columns}${options.answerKey ? ' done' : ''}">${list}</ul></div>`;
}

// ---------- Crossword ----------
export function crosswordSvg(crossword, { answerKey = false } = {}) {
  const W = crossword.columns * 10,
    H = crossword.rows * 10;
  let cells = '',
    texts = '';
  for (let l = 0; l < crossword.rows; l++)
    for (let c = 0; c < crossword.columns; c++) {
      const cell = crossword.squares[l][c];
      if (!cell) continue;
      cells += `<rect x="${c * 10}" y="${l * 10}" width="10" height="10"/>`;
      if (cell.number)
        texts += `<text x="${c * 10 + 0.9}" y="${l * 10 + 3.3}" font-size="2.9" font-weight="700">${cell.number}</text>`;
      if (answerKey)
        texts += `<text x="${c * 10 + 5}" y="${l * 10 + 5.6}" dy=".36em" font-size="5.6" text-anchor="middle" font-weight="600">${e(cell.letter)}</text>`;
    }
  return `<svg class="cw-grid" viewBox="-1 -1 ${W + 2} ${H + 2}" role="img" aria-label="Diagrama da cruzadinha">
<g fill="#fff" stroke="#1e2a3a" stroke-width=".7">${cells}</g><g font-family="${FONT}" fill="#111">${texts}</g></svg>`;
}

export function crosswordHtml(crossword, { answerKey = false, wordBank = false } = {}) {
  // Cell size in mm: fits the usable width (180 mm) and leaves room for the clues
  const total = crossword.across.length + crossword.down.length;
  const maxHeight = total > 12 ? 118 : 132;
  const cell = Math.min(180 / crossword.columns, maxHeight / crossword.rows, 12.5);
  const width = Math.max(10, Math.min(100, Math.round((cell * crossword.columns) / 1.8)));
  const clues = list =>
    list
      .map(
        d =>
          `<li><b>${d.number}.</b> ${e(d.clue)}${answerKey ? ` <i>${e(d.text)}</i>` : ` <span class="cw-length">(${d.size})</span>`}</li>`
      )
      .join('');
  const all = [...crossword.across, ...crossword.down].map(d => d.text).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return `<div class="cw"><div class="cw-area w-${width}">${crosswordSvg(crossword, { answerKey })}</div>
${wordBank && !answerKey ? `<p class="cw-bank"><b>Banco de palavras:</b> ${all.map(e).join(' · ')}</p>` : ''}
<div class="cw-clues${total > 12 ? ' dense' : ''}"><div><h3>Horizontais →</h3><ul>${clues(crossword.across)}</ul></div><div><h3>Verticais ↓</h3><ul>${clues(crossword.down)}</ul></div></div></div>`;
}

// ---------- Sudoku ----------
export function sudokuSvg(sudoku, { answerKey = false } = {}) {
  const { n, bl, bc } = sudoku;
  const T = n * 10;
  let thin = '',
    thick = '',
    numbers = '';
  for (let k = 1; k < n; k++) {
    const v = `M${k * 10} 0V${T}`,
      h = `M0 ${k * 10}H${T}`;
    if (k % bc === 0) thick += v;
    else thin += v;
    if (k % bl === 0) thick += h;
    else thin += h;
  }
  for (let i = 0; i < n * n; i++) {
    const l = Math.floor(i / n),
      c = i % n;
    const given = sudoku.puzzle[i];
    if (given) numbers += `<text x="${c * 10 + 5}" y="${l * 10 + 5}" dy=".36em">${given}</text>`;
    else if (answerKey)
      numbers += `<text x="${c * 10 + 5}" y="${l * 10 + 5}" dy=".36em" fill="#c0392b" font-weight="400">${sudoku.solution[i]}</text>`;
  }
  return `<svg class="sd-grid" viewBox="-1 -1 ${T + 2} ${T + 2}" role="img" aria-label="Sudoku ${n} por ${n}">
<rect width="${T}" height="${T}" fill="#fff"/><path d="${thin}" stroke="#8a93a0" stroke-width=".35" fill="none"/>
<path d="${thick}" stroke="#1e2a3a" stroke-width="1" fill="none"/><rect width="${T}" height="${T}" fill="none" stroke="#1e2a3a" stroke-width="1.4"/>
<g font-family="${FONT}" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111">${numbers}</g></svg>`;
}

// ---------- Maze ----------
/** SVG path (attribute d) of the walls of a maze, with cells of 10 units. */
export function mazeWalls(maze) {
  const { rows, columns, cells } = maze;
  const W = columns * 10,
    H = rows * 10;
  // Outer border with the openings of the entrance (top left) and the exit (bottom right)
  let d = `M10 0H${W}V${H}M${W - 10} ${H}H0V0`;
  for (let l = 0; l < rows - 1; l++) {
    let start = -1;
    for (let c = 0; c <= columns; c++) {
      const wall = c < columns && !(cells[l][c] & S);
      if (wall && start < 0) start = c;
      if (!wall && start >= 0) {
        d += `M${start * 10} ${(l + 1) * 10}H${c * 10}`;
        start = -1;
      }
    }
  }
  for (let c = 0; c < columns - 1; c++) {
    let start = -1;
    for (let l = 0; l <= rows; l++) {
      const wall = l < rows && !(cells[l][c] & E);
      if (wall && start < 0) start = l;
      if (!wall && start >= 0) {
        d += `M${(c + 1) * 10} ${start * 10}V${l * 10}`;
        start = -1;
      }
    }
  }
  return d;
}

export function mazeSvg(maze, { answerKey = false } = {}) {
  const { rows, columns } = maze;
  const W = columns * 10,
    H = rows * 10;
  const d = mazeWalls(maze);
  const stroke = Math.max(0.9, Math.min(1.6, 22 / columns));
  let path = '';
  if (answerKey && maze.solution.length) {
    const pts = [`5,-6`, ...maze.solution.map(([l, c]) => `${c * 10 + 5},${l * 10 + 5}`), `${W - 5},${H + 6}`];
    path = `<polyline points="${pts.join(' ')}" fill="none" stroke="#e4572e" stroke-width="${stroke * 1.7}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const tf = Math.max(5, columns * 0.42);
  return `<svg class="mz-grid" viewBox="-2 ${-tf * 1.9} ${W + 4} ${H + tf * 3.8}" role="img" aria-label="Labirinto de ${rows} por ${columns} casas">
<rect width="${W}" height="${H}" fill="#fff"/>${path}
<path d="${d}" fill="none" stroke="#1e2a3a" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
<g font-family="${FONT}" font-size="${tf}" font-weight="700" fill="#1e2a3a"><text x="0" y="${-tf * 0.55}">▼ Início</text><text x="${W}" y="${H + tf * 1.35}" text-anchor="end">Chegada ★</text></g></svg>`;
}

// ---------- Arithmetic ----------
const formatNumber = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function stackedSum(c, i, answerKey) {
  const heading = `<span class="item-number">${i + 1}</span>`;
  if (c.op === 'divisao') {
    const answer = answerKey
      ? `<span class="quotient answer">${formatNumber(c.result)}</span>`
      : '<span class="quotient"></span>';
    const remainder = answerKey && c.remainder ? `<span class="remainder answer">resto ${c.remainder}</span>` : '';
    return `<div class="sum division">${heading}<div class="long-division"><span class="dividend">${formatNumber(c.a)}</span><span class="bracket"><span class="divisor">${formatNumber(c.b)}</span>${answer}</span></div>${remainder}</div>`;
  }
  return `<div class="sum stacked">${heading}<div class="stack"><span>${formatNumber(c.a)}</span><span><b>${c.sign}</b>${formatNumber(c.b)}</span><span class="rule"></span><span class="answer">${answerKey ? formatNumber(c.result) : '&nbsp;'}</span></div></div>`;
}

function inlineSum(c, i, answerKey) {
  const emptyValue = v => (answerKey ? `<b class="answer">${formatNumber(v)}</b>` : '<i class="blank"></i>');
  const a = c.blank === 'a' ? emptyValue(c.a) : formatNumber(c.a);
  const b = c.blank === 'b' ? emptyValue(c.b) : formatNumber(c.b);
  let r = c.blank ? formatNumber(c.result) : emptyValue(c.result);
  if (!c.blank && c.remainder)
    r += answerKey
      ? ` <span class="answer">(resto ${c.remainder})</span>`
      : ' <span class="remainder-blank">resto <i class="blank short"></i></span>';
  return `<div class="sum inline"><span class="item-number">${i + 1}</span><span class="expression">${a} ${c.sign} ${b} = ${r}</span></div>`;
}

export function sumsHtml(sums, { format = 'stacked', answerKey = false, columns = 4 } = {}) {
  const items = sums
    .map((c, i) => (format === 'stacked' ? stackedSum(c, i, answerKey) : inlineSum(c, i, answerKey)))
    .join('');
  return `<div class="sums sums-${format} grid-${columns}">${items}</div>`;
}

// ---------- Times tables ----------
const fact = (f, answerKey, show) =>
  `<li>${f.a} × ${f.b} = ${show || answerKey ? `<b class="${show ? '' : 'answer'}">${f.result}</b>` : '<i class="blank short"></i>'}</li>`;

export function studyTableHtml(n, order, shuffled, answerKey) {
  const multiples = Array.from({ length: 10 }, (_, i) => n * (i + 1));
  const shows = i => i < 2 || answerKey;
  return `<div class="tt tt-study">
<div class="tt-block"><h3>1. Leia em voz alta</h3><ul class="tt-list model">${order.map(f => fact(f, false, true)).join('')}</ul></div>
<div class="tt-block"><h3>2. Complete na ordem</h3><ul class="tt-list">${order.map(f => fact(f, answerKey)).join('')}</ul></div>
<div class="tt-block"><h3>3. Agora fora de ordem</h3><ul class="tt-list">${shuffled.map(f => fact(f, answerKey)).join('')}</ul></div>
<div class="tt-sequence"><h3>4. Complete a sequência de ${n} em ${n}</h3><ol>${multiples.map((v, i) => `<li${shows(i) ? (i < 2 ? '' : ' class="answer"') : ''}>${shows(i) ? v : ''}</li>`).join('')}</ol></div></div>`;
}

export function fullTableHtml() {
  let h = '<div class="tt tt-table">';
  for (let a = 1; a <= 10; a++) {
    h += `<div class="tt-mini"><h3>Tabuada do ${a}</h3><ul>`;
    for (let b = 1; b <= 10; b++) h += `<li>${a} × ${b} = <b>${a * b}</b></li>`;
    h += '</ul></div>';
  }
  return h + '</div>';
}

export function pythagoreanHtml(answerKey) {
  let h = '<table class="tt-pythagorean"><tr><th>×</th>';
  for (let b = 1; b <= 10; b++) h += `<th>${b}</th>`;
  h += '</tr>';
  for (let a = 1; a <= 10; a++) {
    h += `<tr><th>${a}</th>`;
    for (let b = 1; b <= 10; b++) h += `<td${answerKey ? ' class="answer"' : ''}>${answerKey ? a * b : ''}</td>`;
    h += '</tr>';
  }
  return h + '</table>';
}

export function shuffledTablesHtml(facts, answerKey) {
  return `<ul class="tt tt-shuffled">${facts.map((f, i) => `<li><span class="item-number">${i + 1}</span>${f.a} × ${f.b} = ${answerKey ? `<b class="answer">${f.result}</b>` : '<i class="blank short"></i>'}</li>`).join('')}</ul>`;
}

// ---------- Bingo ----------
export function cardHtml(card, { number, header = null, title = 'BINGO' } = {}) {
  const long = card.cells.some(v => String(v ?? '').length > 6);
  let h = `<div class="bg-card bg-${card.columns}${long ? ' bg-long' : ''}"><div class="bg-top"><span>${e(title)}</span><span>Cartela ${number}</span></div><div class="bg-cells grid-${card.columns}">`;
  if (header) h += header.map(x => `<b class="bg-letter">${e(x)}</b>`).join('');
  h += card.cells
    .map(v => (v === null ? '<span class="bg-free">★<small>livre</small></span>' : `<span>${e(v)}</span>`))
    .join('');
  return h + '</div></div>';
}

export function drawHtml(items, { questions = null } = {}) {
  const pieces = items.map((v, i) => `<span>${e(questions ? questions[i] : v)}</span>`).join('');
  const long = items.some((v, i) => String(questions ? questions[i] : v).length > 4);
  return `<div class="bg-draw${long ? ' bg-long' : ''}${items.length > 60 ? ' bg-many' : ''}">${pieces}</div>`;
}

// ---------- Literacy ----------
const letterCell = (content = '', className = '') => `<span class="lt-cell ${className}">${content}</span>`;

const LITERACY_CLASSES = {
  vogais: 'vowels',
  silaba: 'syllable',
  ordenar: 'order',
  inicial: 'initial',
  separar: 'split',
  escreva: 'write',
};

export function literacyHtml(ex, answerKey) {
  const fig = it => figureSvg(it.figure, 'lt-figure');
  const { type, items } = ex;
  if (type === 'ligue') {
    const left = items
      .map((it, i) => `<li><span>${e(it.word)}</span><i class="lt-dot" data-n="${answerKey ? i + 1 : ''}"></i></li>`)
      .join('');
    const right = ex.figureOrder
      .map(i => `<li><i class="lt-dot" data-n="${answerKey ? i + 1 : ''}"></i>${fig(items[i])}</li>`)
      .join('');
    return `<div class="lt lt-match${answerKey ? ' with-answers' : ''}"><ul class="lt-words">${left}</ul><ul class="lt-figures">${right}</ul></div>`;
  }
  const body = items
    .map((it, i) => {
      let ex2 = '';
      if (type === 'vogais')
        ex2 = `<div class="lt-letters">${it.letters.map(x => (x.hidden ? letterCell(answerKey ? e(x.letter) : '', answerKey ? 'answer' : 'empty') : letterCell(e(x.letter)))).join('')}</div>`;
      else if (type === 'silaba')
        ex2 = `<div class="lt-letters">${it.syllables.map((s, k) => (k === it.missing ? letterCell(answerKey ? e(s) : '', (answerKey ? 'answer' : 'empty') + ' wide') : letterCell(e(s), 'wide'))).join('')}</div>`;
      else if (type === 'ordenar')
        ex2 = `<div class="lt-letters loose">${it.shuffled.map(s => letterCell(e(s), 'wide')).join('')}</div><div class="lt-line">${answerKey ? `<b class="answer">${e(it.word)}</b>` : ''}</div>`;
      else if (type === 'inicial')
        ex2 = `<div class="lt-letters">${letterCell(answerKey ? e(it.word[0]) : '', (answerKey ? 'answer' : 'empty') + ' large')}</div>`;
      else if (type === 'escreva')
        ex2 = `<div class="lt-line">${answerKey ? `<b class="answer">${e(it.word)}</b>` : ''}</div>`;
      else if (type === 'separar') {
        const cells = Array.from({ length: Math.max(4, it.syllables.length) }, (_, k) =>
          letterCell(
            answerKey && it.syllables[k] ? e(it.syllables[k]) : '',
            (answerKey && it.syllables[k] ? 'answer ' : 'empty ') + 'wide'
          )
        ).join('');
        return `<li class="lt-item lt-split-item"><span class="item-number">${i + 1}</span><b class="lt-word">${e(it.word)}</b><div class="lt-letters">${cells}</div><span class="lt-count">${letterCell(answerKey ? it.syllables.length : '', answerKey ? 'answer' : 'empty')} sílabas</span></li>`;
      }
      return `<li class="lt-item"><span class="item-number">${i + 1}</span>${fig(it)}<div class="lt-exercise">${ex2}</div></li>`;
    })
    .join('');
  return `<ul class="lt lt-${LITERACY_CLASSES[type]}">${body}</ul>`;
}

// ---------- Handwriting ----------
const STYLES = {
  cursiva: { family: "'Playwrite BR'", metric: 'cursiva' },
  bastao: { family: "'Raleway Dots'", metric: 'bastao' },
};

export function textWidth(text, metric, size) {
  let w = 0;
  for (const ch of text) w += metric.advance[ch] ?? metric.advance.n ?? 600;
  return (w * size) / metric.upm;
}

/**
 * Handwriting sheet in SVG (unit = 0.1 mm; usable width 1800).
 * @param {{text:string, type:'trace'|'copy'|'empty'}[]} rows
 */
export function handwritingSvg(rows, { style = 'cursiva', xHeight = 50, stroke = 'pontilhado', metrics }) {
  const font = STYLES[style] || STYLES.cursiva;
  const m = metrics[font.metric];
  const size = (xHeight * m.upm) / m.xHeight; // font size for the requested height of the "x"
  const ascent = (Math.max(m.ascender, m.capHeight) * size) / m.upm;
  const desc = (-m.descender * size) / m.upm;
  const step = ascent + desc + xHeight * 0.55;
  const W = 1800;
  const isCursive = style === 'cursiva';
  const patternId = `pt${Math.round(size)}`;
  const side = size * 0.105;
  let h = '';
  rows.forEach((ln, i) => {
    const base = ascent + i * step + 6;
    const guides = `<path d="M0 ${base - ascent}H${W}M0 ${base}H${W}" stroke="#7d8fa6" stroke-width="2.2"/><path d="M0 ${base - xHeight}H${W}" stroke="#7d8fa6" stroke-width="1.8" stroke-dasharray="14 10"/><path d="M0 ${base + desc}H${W}" stroke="#b9c3d0" stroke-width="1.6"/>`;
    let texts = '';
    if (ln.type !== 'empty' && ln.text) {
      const width = textWidth(ln.text, m, size);
      const gap = Math.max(xHeight * 1.1, size * 0.5);
      let x = 14;
      const scale = width > W - 28 ? (W - 28) / width : 1;
      const scaleAttr = scale < 1 ? ` textLength="${W - 28}" lengthAdjust="spacingAndGlyphs"` : '';
      const model = isCursive ? `fill="#111" font-weight="400"` : `fill="#000"`;
      texts += `<text x="${x}" y="${base}" ${model}${scaleAttr}>${e(ln.text)}</text>`;
      x += width * scale + gap;
      if (ln.type === 'trace') {
        const dotted = isCursive
          ? stroke === 'cinza'
            ? `fill="#c6ccd4" font-weight="300"`
            : `fill="url(#${patternId})" font-weight="400"`
          : `fill="#8d96a3"`;
        while (x + width <= W - 10) {
          texts += `<text x="${x}" y="${base}" ${dotted}>${e(ln.text)}</text>`;
          x += width + gap;
        }
      }
    }
    h += guides + texts;
  });
  const H = rows.length * step + 12;
  const defs =
    isCursive && stroke !== 'cinza'
      ? `<defs><pattern id="${patternId}" width="${side}" height="${side}" patternUnits="userSpaceOnUse"><circle cx="${side / 2}" cy="${side / 2}" r="${side * 0.33}" fill="#3a4351"/></pattern></defs>`
      : '';
  return `<svg class="hw-sheet" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pauta de caligrafia" font-family="${font.family}" font-size="${size}">${defs}${h}</svg>`;
}

/** How many ruled lines fit on the sheet for a given height of the "x" (in 0.1 mm). */
export function linesPerSheet({ style = 'cursiva', xHeight = 50, metrics, usableHeight = 2180 }) {
  const m = metrics[(STYLES[style] || STYLES.cursiva).metric];
  const size = (xHeight * m.upm) / m.xHeight;
  const step = ((Math.max(m.ascender, m.capHeight) - m.descender) * size) / m.upm + xHeight * 0.55;
  return Math.max(2, Math.floor(usableHeight / step));
}
