// Generator of 4x4, 6x6 and 9x9 sudokus with a single solution, checked by a verifier.
import { createRng } from './rng.js';

export const FORMATS = {
  4: { n: 4, bl: 2, bc: 2, label: '4 × 4 (infantil)' },
  6: { n: 6, bl: 2, bc: 3, label: '6 × 6 (infantil)' },
  9: { n: 9, bl: 3, bc: 3, label: '9 × 9 (clássico)' },
};

// Number of cells already filled in by format and level; "logic" = can be solved with just
// "single candidate" and "single place", without guessing.
export const LEVELS = {
  4: { facil: { givens: 9, logic: true }, medio: { givens: 7, logic: true }, dificil: { givens: 5, logic: true } },
  6: {
    facil: { givens: 22, logic: true },
    medio: { givens: 17, logic: true },
    dificil: { givens: 13, logic: true },
  },
  9: {
    facil: { givens: 42, logic: true },
    medio: { givens: 33, logic: true },
    dificil: { givens: 26, logic: false },
  },
};
export const LEVEL_LABELS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

function structure(n, bl, bc) {
  // For each cell: row, column and block indexes
  const block = (l, c) => Math.floor(l / bl) * bl + Math.floor(c / bc);
  return { n, bl, bc, block, all: (1 << n) - 1 };
}

const bits = m => {
  let q = 0;
  while (m) {
    m &= m - 1;
    q++;
  }
  return q;
};

function masks(grid, e) {
  const rowMask = new Int32Array(e.n),
    col = new Int32Array(e.n),
    blocks = new Int32Array(e.n);
  for (let i = 0; i < grid.length; i++) {
    const v = grid[i];
    if (!v) continue;
    const l = Math.floor(i / e.n),
      c = i % e.n,
      b = 1 << (v - 1);
    rowMask[l] |= b;
    col[c] |= b;
    blocks[e.block(l, c)] |= b;
  }
  return { rowMask, col, blocks };
}

/** Counts solutions (stops at the limit). Does not change the grid it receives. */
export function countSolutions(originalGrid, n, bl, bc, limit = 2) {
  const e = structure(n, bl, bc);
  const grid = Array.from(originalGrid);
  const { rowMask, col, blocks } = masks(grid, e);
  let total = 0;
  const step = () => {
    let best = -1,
      bestCandidates = 0,
      smallest = 99;
    for (let i = 0; i < grid.length; i++) {
      if (grid[i]) continue;
      const l = Math.floor(i / n),
        c = i % n;
      const candidates = e.all & ~(rowMask[l] | col[c] | blocks[e.block(l, c)]);
      const q = bits(candidates);
      if (q === 0) return;
      if (q < smallest) {
        smallest = q;
        best = i;
        bestCandidates = candidates;
        if (q === 1) break;
      }
    }
    if (best < 0) {
      total++;
      return;
    }
    const l = Math.floor(best / n),
      c = best % n,
      b = e.block(l, c);
    for (let v = 1; v <= n && total < limit; v++) {
      const bit = 1 << (v - 1);
      if (!(bestCandidates & bit)) continue;
      grid[best] = v;
      rowMask[l] |= bit;
      col[c] |= bit;
      blocks[b] |= bit;
      step();
      grid[best] = 0;
      rowMask[l] &= ~bit;
      col[c] &= ~bit;
      blocks[b] &= ~bit;
    }
  };
  step();
  return total;
}

/** Groups of cells in which no number repeats: rows, columns and blocks. */
function cellGroups(n, bl, bc) {
  const consecutive = Array.from({ length: n }, (_, k) => k);
  const groups = consecutive.flatMap(k => [consecutive.map(j => k * n + j), consecutive.map(j => j * n + k)]);
  for (let l0 = 0; l0 < n; l0 += bl)
    for (let c0 = 0; c0 < n; c0 += bc) {
      const g = [];
      for (let l = l0; l < l0 + bl; l++) for (let c = c0; c < c0 + bc; c++) g.push(l * n + c);
      groups.push(g);
    }
  return groups;
}

/**
 * Tries to solve with simple logic only (single candidate in the cell; single place in the row, column or
 * block).
 */
export function solvesByLogic(originalGrid, n, bl, bc) {
  const e = structure(n, bl, bc);
  const grid = Array.from(originalGrid);
  const { rowMask, col, blocks } = masks(grid, e);
  const candidates = i => {
    const l = Math.floor(i / n),
      c = i % n;
    return e.all & ~(rowMask[l] | col[c] | blocks[e.block(l, c)]);
  };
  const put = (i, v) => {
    const l = Math.floor(i / n),
      c = i % n,
      bit = 1 << (v - 1);
    grid[i] = v;
    rowMask[l] |= bit;
    col[c] |= bit;
    blocks[e.block(l, c)] |= bit;
  };
  /**
   * The only cell of the group where the number still fits; undefined if it is already there or if there is
   * more than one.
   */
  const singlePlace = (group, v) => {
    if (group.some(i => grid[i] === v)) return undefined;
    const places = group.filter(i => !grid[i] && candidates(i) & (1 << (v - 1)));
    return places.length === 1 ? places[0] : undefined;
  };
  const fillSingleCandidates = () => {
    let changed = false;
    for (let i = 0; i < grid.length; i++) {
      const m = grid[i] ? 0 : candidates(i);
      if (!m || (m & (m - 1)) !== 0) continue;
      put(i, Math.log2(m) + 1);
      changed = true;
    }
    return changed;
  };
  const groups = cellGroups(n, bl, bc);
  const fillSinglePlaces = () => {
    let changed = false;
    for (const g of groups)
      for (let v = 1; v <= n; v++) {
        const place = singlePlace(g, v);
        if (place === undefined) continue;
        put(place, v);
        changed = true;
      }
    return changed;
  };
  let changed = true;
  while (changed) {
    const byCell = fillSingleCandidates();
    changed = fillSinglePlaces() || byCell;
  }
  return grid.every(v => v > 0);
}

function completeGrid(e, rng) {
  const { n } = e;
  const grid = new Array(n * n).fill(0);
  const { rowMask, col, blocks } = masks(grid, e);
  const step = () => {
    let best = -1,
      bestCandidates = 0,
      smallest = 99;
    for (let i = 0; i < grid.length; i++) {
      if (grid[i]) continue;
      const l = Math.floor(i / n),
        c = i % n;
      const candidates = e.all & ~(rowMask[l] | col[c] | blocks[e.block(l, c)]);
      const q = bits(candidates);
      if (q === 0) return false;
      if (q < smallest) {
        smallest = q;
        best = i;
        bestCandidates = candidates;
      }
    }
    if (best < 0) return true;
    const l = Math.floor(best / n),
      c = best % n,
      b = e.block(l, c);
    for (const v of rng.shuffle(Array.from({ length: n }, (_, k) => k + 1))) {
      const bit = 1 << (v - 1);
      if (!(bestCandidates & bit)) continue;
      grid[best] = v;
      rowMask[l] |= bit;
      col[c] |= bit;
      blocks[b] |= bit;
      if (step()) return true;
      grid[best] = 0;
      rowMask[l] &= ~bit;
      col[c] &= ~bit;
      blocks[b] &= ~bit;
    }
    return false;
  };
  // The shuffled first row ensures variety from the start
  rng.shuffle(Array.from({ length: n }, (_, k) => k + 1)).forEach((v, c) => {
    grid[c] = v;
    rowMask[0] |= 1 << (v - 1);
    col[c] |= 1 << (v - 1);
    blocks[e.block(0, c)] |= 1 << (v - 1);
  });
  step();
  return grid;
}

/**
 * Generates a sudoku with a single solution.
 * @param {object} o
 * @param {4|6|9} o.size
 * @param {'facil'|'medio'|'dificil'} o.level
 * @param {string} o.seed
 */
export function generateSudoku({ size = 9, level = 'facil', seed = 'a' }) {
  const f = FORMATS[size] || FORMATS[9];
  const usedLevel = LEVELS[f.n][level] ? level : 'facil';
  const target = LEVELS[f.n][usedLevel];
  const rng = createRng(`sudoku:${seed}:${f.n}:${level}`);
  const e = structure(f.n, f.bl, f.bc);
  const solution = completeGrid(e, rng);
  const puzzle = solution.slice();
  let givens = puzzle.length;
  const total = puzzle.length;
  const stillGood = () =>
    countSolutions(puzzle, f.n, f.bl, f.bc, 2) === 1 && (!target.logic || solvesByLogic(puzzle, f.n, f.bl, f.bc));
  // Removes the numbers in symmetric pairs (180° turn), the classic look of printed sudokus
  for (const i of rng.shuffle(Array.from({ length: total }, (_, k) => k))) {
    if (givens <= target.givens) break;
    const pair = total - 1 - i;
    if (!puzzle[i]) continue;
    const cells = pair !== i && puzzle[pair] && givens - 2 >= target.givens ? [i, pair] : [i];
    for (const k of cells) puzzle[k] = 0;
    if (stillGood()) givens -= cells.length;
    else for (const k of cells) puzzle[k] = solution[k];
  }
  return { n: f.n, bl: f.bl, bc: f.bc, level: usedLevel, puzzle, solution, givens };
}

/** Checks whether a complete grid obeys the rules. */
export function validSolution(grid, n, bl, bc) {
  const e = structure(n, bl, bc);
  const rowMask = new Int32Array(n),
    col = new Int32Array(n),
    blocks = new Int32Array(n);
  for (let i = 0; i < grid.length; i++) {
    const v = grid[i];
    if (!(v >= 1 && v <= n)) return false;
    const l = Math.floor(i / n),
      c = i % n,
      bit = 1 << (v - 1),
      b = e.block(l, c);
    if ((rowMask[l] | col[c] | blocks[b]) & bit) return false;
    rowMask[l] |= bit;
    col[c] |= bit;
    blocks[b] |= bit;
  }
  return true;
}
