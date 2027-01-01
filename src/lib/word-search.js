// Deterministic word search generator.
import { createRng } from './rng.js';
import { wordKey, displayWord, FORBIDDEN_WORDS } from './text.js';

// Directions as [row change, column change]
const H = [0, 1],
  V = [1, 0],
  D1 = [1, 1],
  D2 = [-1, 1];
const inv = ([l, c]) => [-l, -c];
export const ALL_DIRECTIONS = [H, V, D1, D2, inv(H), inv(V), inv(D1), inv(D2)];

export const LEVELS = {
  facil: { label: 'Fácil', description: 'palavras só na horizontal e na vertical', directions: [H, V] },
  medio: { label: 'Médio', description: 'horizontal, vertical e diagonal', directions: [H, V, D1, D2] },
  dificil: {
    label: 'Difícil',
    description: 'todas as direções, inclusive de trás para frente',
    directions: ALL_DIRECTIONS,
  },
};

export const SIZES = {
  p: { label: 'Pequeno (10 × 10)', rows: 10, columns: 10, words: 8 },
  m: { label: 'Médio (13 × 13)', rows: 13, columns: 13, words: 12 },
  g: { label: 'Grande (15 × 15)', rows: 15, columns: 15, words: 16 },
  gg: { label: 'Muito grande (18 × 18)', rows: 18, columns: 18, words: 20 },
};

const fits = (grid, key, l, c, dl, dc) => {
  const L = grid.length,
    C = grid[0].length;
  const fl = l + dl * (key.length - 1),
    fc = c + dc * (key.length - 1);
  if (fl < 0 || fl >= L || fc < 0 || fc >= C) return -1;
  let crossings = 0;
  for (let i = 0; i < key.length; i++) {
    const current = grid[l + dl * i][c + dc * i];
    if (current === key[i]) crossings++;
    else if (current !== '') return -1;
  }
  return crossings;
};

/** Counts in how many places (position + direction) the sequence appears in the grid. Palindromes count once. */
export function countOccurrences(grid, key) {
  const L = grid.length,
    C = grid[0].length;
  let n = 0;
  for (let l = 0; l < L; l++) {
    for (let c = 0; c < C; c++) {
      if (grid[l][c] !== key[0]) continue;
      for (const [dl, dc] of ALL_DIRECTIONS) {
        const fl = l + dl * (key.length - 1),
          fc = c + dc * (key.length - 1);
        if (fl < 0 || fl >= L || fc < 0 || fc >= C) continue;
        let ok = true;
        for (let i = 1; i < key.length && ok; i++) ok = grid[l + dl * i][c + dc * i] === key[i];
        if (ok) n++;
      }
    }
  }
  const palindrome = key === key.split('').reverse().join('');
  return palindrome && key.length > 1 ? n / 2 : n;
}

/** Picks the words of the sheet: no repeats, none inside another, all fitting in the grid. */
export function pickWords(words, { max, maxSize, rng }) {
  const seen = new Set();
  const candidates = [];
  for (const p of words) {
    const key = wordKey(p);
    if (key.length < 2 || key.length > maxSize || seen.has(key)) continue;
    seen.add(key);
    candidates.push({ text: displayWord(p), key });
  }
  const chosen = [];
  const spare = [];
  for (const candidate of rng.shuffle(candidates)) {
    const rev = candidate.key.split('').reverse().join('');
    const conflict = chosen.some(
      e => e.key.includes(candidate.key) || candidate.key.includes(e.key) || e.key.includes(rev) || rev.includes(e.key)
    );
    if (conflict) continue;
    if (chosen.length < max) chosen.push(candidate);
    else spare.push(candidate);
  }
  return { chosen, spare };
}

/**
 * Generates a word search.
 * @param {object} o
 * @param {string[]} o.words list of words (with accents; they are normalized for the grid)
 * @param {number} o.rows
 * @param {number} o.columns
 * @param {'facil'|'medio'|'dificil'} o.level
 * @param {number} o.maxWords
 * @param {string} o.seed
 */
export function generateWordSearch(options) {
  // If a swear word (or a repeated word) comes out of the meeting of the placed words themselves,
  // changing the filler letters does not solve it: the whole diagram is redone with another subseed.
  let game = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    game = buildDiagram(options, attempt);
    if (game.clean) break;
  }
  return game;
}

/** Draws up to 90 positions and keeps the best one. Crossing another word is worth points, but not too many. */
function drawPlace(grid, key, directions, rng) {
  let best = null;
  for (let t = 0; t < 90; t++) {
    const [dl, dc] = rng.pick(directions);
    const l = rng.int(grid.length),
      c = rng.int(grid[0].length);
    const points = fits(grid, key, l, c, dl, dc);
    if (points < 0) continue;
    const score = Math.min(points, 2) + rng.next();
    if (!best || score > best.score) best = { l, c, dl, dc, score };
    if (t > 25) break;
  }
  return best;
}

/** Complete sweep, before giving up on the word. */
function findPlace(grid, key, directions, rng) {
  const all = [];
  for (let l = 0; l < grid.length; l++)
    for (let c = 0; c < grid[0].length; c++)
      for (const [dl, dc] of directions) if (fits(grid, key, l, c, dl, dc) >= 0) all.push({ l, c, dl, dc });
  return all.length ? rng.pick(all) : null;
}

function placeWord(grid, { text, key }, directions, rng) {
  const place = drawPlace(grid, key, directions, rng) || findPlace(grid, key, directions, rng);
  if (!place) return null;
  const { l, c, dl, dc } = place;
  for (let i = 0; i < key.length; i++) grid[l + dl * i][c + dc * i] = key[i];
  return { text, key, l, c, dl, dc };
}

/**
 * Fills the empty cells, with more weight for vowels and for the letters of the words themselves. Returns
 * whether the diagram came out clean: each word appears only once and no swear word was formed.
 */
function fill(grid, placed, rng) {
  const wordLetters = placed.map(p => p.key).join('');
  const urn = ('AAAAEEEEIIIOOOOUU' + 'ABCDEFGHIJLMNOPQRSTUVXZ'.repeat(2) + wordLetters).split('');
  const empty = grid.flatMap((row, l) => row.flatMap((letter, c) => (letter === '' ? [[l, c]] : [])));
  const keys = new Set(placed.map(p => p.key));
  const forbidden = FORBIDDEN_WORDS.filter(p => !keys.has(p));
  const gridOk = () =>
    placed.every(p => countOccurrences(grid, p.key) === 1) && forbidden.every(p => countOccurrences(grid, p) === 0);
  for (let t = 0; t < 40; t++) {
    for (const [l, c] of empty) grid[l][c] = rng.pick(urn);
    if (gridOk()) return true;
  }
  return false;
}

function buildDiagram({ words, rows = 13, columns = 13, level = 'medio', maxWords = 12, seed = 'a' }, attempt) {
  const directions = (LEVELS[level] || LEVELS.medio).directions;
  const rng = createRng(`caca:${seed}:${rows}x${columns}:${level}:${maxWords}${attempt ? ':' + attempt : ''}`);
  const { chosen, spare } = pickWords(words, {
    max: maxWords,
    maxSize: Math.max(rows, columns),
    rng,
  });
  const grid = Array.from({ length: rows }, () => Array(columns).fill(''));
  const placed = [];
  const leftOut = [];
  const tryToPlace = item => {
    const placement = placeWord(grid, item, directions, rng);
    if (placement) placed.push(placement);
    return !!placement;
  };

  const queue = chosen.slice().sort((a, b) => b.key.length - a.key.length);
  for (const item of queue) {
    if (tryToPlace(item)) continue;
    leftOut.push(item.text);
    // A spare word goes in place of the one that did not fit
    while (spare.length) {
      if (tryToPlace(spare.shift())) break;
    }
  }

  const clean = fill(grid, placed, rng);
  placed.sort((a, b) => a.text.localeCompare(b.text, 'pt-BR'));
  return { rows, columns, level, grid, words: placed, leftOut, clean };
}

/** Cells [row, column] taken up by a placed word. */
export function wordCells(p) {
  return Array.from({ length: p.key.length }, (_, i) => [p.l + p.dl * i, p.c + p.dc * i]);
}
