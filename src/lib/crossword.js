// Crossword generator from a list of word + clue.
import { createRng } from './rng.js';
import { wordKey, displayWord } from './text.js';

const cellKey = (l, c) => l * 1000 + c;
const stepOf = horizontal => (horizontal ? [0, 1] : [1, 0]);
const measures = ({ l0, l1, c0, c1 }) => ({ width: c1 - c0 + 1, height: l1 - l0 + 1 });

/** Bounds of the diagram after receiving a word. */
function boundsWith({ l0, l1, c0, c1 }, size, l, c, horizontal) {
  const [dl, dc] = stepOf(horizontal);
  return {
    l0: Math.min(l0, l),
    l1: Math.max(l1, l + dl * (size - 1)),
    c0: Math.min(c0, c),
    c1: Math.max(c1, c + dc * (size - 1)),
  };
}

/** Diagram under construction: letters by cell, words placed and the bounds they take up. */
function createDiagram() {
  const squares = new Map(); // key -> { letter, h: bool, v: bool }
  const placed = [];
  const bounds = { l0: 0, l1: 0, c0: 0, c1: 0 };
  const read = (l, c) => squares.get(cellKey(l, c));

  return {
    placed,
    bounds,
    /** How many words the new one would cross at that position, or -1 if it cannot go there. */
    crossings(key, l, c, horizontal) {
      const [dl, dc] = stepOf(horizontal);
      if (read(l - dl, c - dc) || read(l + dl * key.length, c + dc * key.length)) return -1;
      let total = 0;
      for (let i = 0; i < key.length; i++) {
        const cl = l + dl * i,
          cc = c + dc * i;
        const current = read(cl, cc);
        if (current) {
          if (current.letter !== key[i]) return -1;
          if (horizontal ? current.h : current.v) return -1; // overlap in the same direction
          total++;
        } else if (read(cl + dc, cc + dl) || read(cl - dc, cc - dl)) {
          return -1; // would touch the side of another word
        }
      }
      return total;
    },
    write(item, l, c, horizontal) {
      const [dl, dc] = stepOf(horizontal);
      for (let i = 0; i < item.key.length; i++) {
        const k = cellKey(l + dl * i, c + dc * i);
        const current = squares.get(k) || { letter: item.key[i], h: false, v: false };
        if (horizontal) current.h = true;
        else current.v = true;
        squares.set(k, current);
      }
      Object.assign(bounds, boundsWith(bounds, item.key.length, l, c, horizontal));
      placed.push({ ...item, l, c, horizontal });
    },
  };
}

/** Every position in which the word crosses one already placed, with the score of each. */
function placements(diagram, item, rng, maxColumns) {
  const list = [];
  const evaluate = (l, c, horizontal) => {
    const crossed = diagram.crossings(item.key, l, c, horizontal);
    if (crossed < 1) return;
    const { width, height } = measures(boundsWith(diagram.bounds, item.key.length, l, c, horizontal));
    if (width > maxColumns) return;
    list.push({ l, c, horizontal, score: crossed * 12 - width * 1.3 - height + rng.next() * 3 });
  };
  for (const p of diagram.placed)
    for (let i = 0; i < p.key.length; i++)
      for (let j = 0; j < item.key.length; j++) {
        if (p.key[i] !== item.key[j]) continue;
        if (p.horizontal) evaluate(p.l - j, p.c + i, false);
        else evaluate(p.l + i, p.c - j, true);
      }
  return list;
}

function tryToBuild(items, rng, maxColumns) {
  const diagram = createDiagram();
  let pending = items.slice();
  const first = pending.shift();
  diagram.write(first, 0, 0, first.key.length <= maxColumns);
  let progress = true;
  // A word that did not fit may fit after others go in
  while (pending.length && progress) {
    progress = false;
    const rest = [];
    for (const item of pending) {
      const [best] = placements(diagram, item, rng, maxColumns).sort((a, b) => b.score - a.score);
      if (!best) {
        rest.push(item);
        continue;
      }
      diagram.write(item, best.l, best.c, best.horizontal);
      progress = true;
    }
    pending = rest;
  }
  return { placed: diagram.placed, leftOut: pending, bounds: diagram.bounds };
}

/** Only words that fit, with a clue and without repetition. */
function validItems(items, maxColumns) {
  const seen = new Set();
  const valid = [];
  for (const it of items) {
    const key = wordKey(it.word);
    if (key.length < 2 || key.length > maxColumns || !it.clue || seen.has(key)) continue;
    seen.add(key);
    valid.push({ text: displayWord(it.word), key, clue: String(it.clue).trim() });
  }
  return valid;
}

/** First attempt: longest first. The others: shuffled order with a slight preference for the longest. */
function attemptOrder(chosen, attempt, rng) {
  if (attempt === 0) return chosen.slice().sort((a, b) => b.key.length - a.key.length);
  return chosen
    .map(it => ({ it, weight: it.key.length + rng.next() * 6 }))
    .sort((a, b) => b.weight - a.weight)
    .map(x => x.it);
}

/** Moves the words to a grid that starts at (0, 0). */
function fillGrid({ placed, bounds, width, height }) {
  const squares = Array.from({ length: height }, () => Array(width).fill(null));
  for (const p of placed) {
    const [dl, dc] = stepOf(p.horizontal);
    for (let i = 0; i < p.key.length; i++) {
      const l = p.l - bounds.l0 + dl * i,
        c = p.c - bounds.c0 + dc * i;
      squares[l][c] = squares[l][c] || { letter: p.key[i] };
    }
  }
  return squares;
}

/** Numbering: left to right, top to bottom; words that start in the same cell share the number. */
function numberWords({ placed, bounds }, squares) {
  const start = new Map();
  for (const p of placed) {
    const k = cellKey(p.l - bounds.l0, p.c - bounds.c0);
    if (!start.has(k)) start.set(k, []);
    start.get(k).push(p);
  }
  let number = 0;
  const across = [],
    down = [];
  for (const k of [...start.keys()].sort((a, b) => a - b)) {
    number++;
    const l = Math.floor(k / 1000),
      c = k % 1000;
    squares[l][c].number = number;
    for (const { clue, text, key, horizontal } of start.get(k))
      (horizontal ? across : down).push({ number, clue, text, key, l, c, size: key.length });
  }
  return { across, down };
}

/**
 * Generates a crossword.
 * @param {object} o
 * @param {{word: string, clue: string}[]} o.items
 * @param {string} o.seed
 * @param {number} [o.maxWords=12]
 * @param {number} [o.maxColumns=15]
 */
export function generateCrossword({ items, seed = 'a', maxWords = 12, maxColumns = 15, attempts = 30 }) {
  const rng = createRng(`cruz:${seed}:${maxWords}`);
  const chosen = rng.shuffle(validItems(items, maxColumns)).slice(0, maxWords);
  if (!chosen.length) return { rows: 0, columns: 0, squares: [], across: [], down: [], leftOut: [] };

  let best = null;
  for (let t = 0; t < attempts; t++) {
    const r = tryToBuild(attemptOrder(chosen, t, rng), rng, maxColumns);
    const { width, height } = measures(r.bounds);
    const score = r.placed.length * 1000 - width * height - Math.max(0, width - height) * 4;
    if (!best || score > best.score) best = { ...r, score, width, height };
  }

  const squares = fillGrid(best);
  const { across, down } = numberWords(best, squares);
  return {
    rows: best.height,
    columns: best.width,
    squares,
    across,
    down,
    leftOut: best.leftOut.map(f => f.text),
  };
}
