// Generator of "perfect" mazes (a single path between any two cells).
import { createRng } from './rng.js';

export const N = 1,
  E = 2,
  S = 4,
  W = 8; // open passages of each cell (north, east, south, west)
const MOVES = [
  { bit: N, dl: -1, dc: 0, opposite: S },
  { bit: E, dl: 0, dc: 1, opposite: W },
  { bit: S, dl: 1, dc: 0, opposite: N },
  { bit: W, dl: 0, dc: -1, opposite: E },
];

export const LEVELS = {
  facil: { label: 'Fácil', rows: 10, columns: 8 },
  medio: { label: 'Médio', rows: 16, columns: 13 },
  dificil: { label: 'Difícil', rows: 24, columns: 19 },
  'muito-dificil': { label: 'Muito difícil', rows: 34, columns: 27 },
};

/**
 * @param {object} o
 * @param {number} o.rows
 * @param {number} o.columns
 * @param {string} o.seed
 * @returns {{rows:number, columns:number, cells:number[][], start:number[], end:number[], solution:number[][]}}
 */
export function generateMaze({ rows = 16, columns = 13, seed = 'a' }) {
  const rng = createRng(`lab:${seed}:${rows}x${columns}`);
  const cells = Array.from({ length: rows }, () => Array(columns).fill(0));
  const visited = Array.from({ length: rows }, () => Array(columns).fill(false));
  // Depth-first search with a stack (no recursion, for large mazes)
  const stack = [[rng.int(rows), rng.int(columns)]];
  visited[stack[0][0]][stack[0][1]] = true;
  while (stack.length) {
    const [l, c] = stack[stack.length - 1];
    const free = MOVES.filter(m => {
      const nl = l + m.dl,
        nc = c + m.dc;
      return nl >= 0 && nl < rows && nc >= 0 && nc < columns && !visited[nl][nc];
    });
    if (!free.length) {
      stack.pop();
      continue;
    }
    const m = rng.pick(free);
    const nl = l + m.dl,
      nc = c + m.dc;
    cells[l][c] |= m.bit;
    cells[nl][nc] |= m.opposite;
    visited[nl][nc] = true;
    stack.push([nl, nc]);
  }
  const start = [0, 0],
    end = [rows - 1, columns - 1];
  return { rows, columns, cells, start, end, solution: solveMaze(cells, start, end) };
}

/** Shortest path (breadth-first search) between two cells; list of [row, column]. */
export function solveMaze(cells, start, end) {
  const rows = cells.length,
    columns = cells[0].length;
  const previous = new Map();
  const k = (l, c) => l * columns + c;
  const queue = [start];
  previous.set(k(...start), -1);
  while (queue.length) {
    const [l, c] = queue.shift();
    if (l === end[0] && c === end[1]) break;
    for (const m of MOVES) {
      if (!(cells[l][c] & m.bit)) continue;
      const nl = l + m.dl,
        nc = c + m.dc;
      if (nl < 0 || nl >= rows || nc < 0 || nc >= columns || previous.has(k(nl, nc))) continue;
      previous.set(k(nl, nc), k(l, c));
      queue.push([nl, nc]);
    }
  }
  if (!previous.has(k(...end))) return [];
  const path = [];
  for (let current = k(...end); current !== -1; current = previous.get(current))
    path.push([Math.floor(current / columns), current % columns]);
  return path.reverse();
}

/** Is it possible to go from a cell to its neighbour? */
export function canMove(cells, l, c, nl, nc) {
  const m = MOVES.find(x => x.dl === nl - l && x.dc === nc - c);
  return !!m && (cells[l][c] & m.bit) !== 0;
}
