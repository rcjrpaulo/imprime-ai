// Generator of bingo cards (numbers, words, letters, times tables).
import { createRng } from './rng.js';

/**
 * Classic 75-number cards: 5 × 5, columns B-I-N-G-O (1–15, 16–30, 31–45, 46–60, 61–75), free center.
 * @returns {{columns:number, rows:number, cells:(number|null)[]}[]} cells in reading order; null = free cell
 */
export function generateCards75({ quantity = 4, seed = 'a' }) {
  const rng = createRng(`bingo75:${seed}:${quantity}`);
  const seen = new Set();
  const cards = [];
  while (cards.length < quantity) {
    const cols = [0, 1, 2, 3, 4].map(k =>
      rng
        .shuffle(Array.from({ length: 15 }, (_, i) => k * 15 + i + 1))
        .slice(0, 5)
        .sort((a, b) => a - b)
    );
    const cells = [];
    for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) cells.push(l === 2 && c === 2 ? null : cols[c][l]);
    const key = cells.join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({ rows: 5, columns: 5, cells });
  }
  return cards;
}

/**
 * Generic cards: draws rows × columns different items from a list.
 * Ensures that no two cards have the same set of items (when the list allows it).
 */
export function generateCards({ items, rows = 3, columns = 3, quantity = 6, sort = false, seed = 'a' }) {
  const unique = [...new Set(items)];
  const perCard = rows * columns;
  if (unique.length < perCard)
    throw new Error(`São necessários pelo menos ${perCard} itens diferentes para cartelas ${rows} × ${columns}.`);
  const rng = createRng(`bingo:${seed}:${rows}x${columns}:${quantity}:${unique.length}`);
  const seen = new Set();
  const cards = [];
  let attempts = 0;
  while (cards.length < quantity) {
    let cells = rng.shuffle(unique).slice(0, perCard);
    if (sort) cells = cells.sort((a, b) => a - b);
    const key = cells.slice().sort().join('|');
    attempts++;
    if (seen.has(key) && attempts < quantity * 50) continue;
    seen.add(key);
    cards.push({ rows, columns, cells });
  }
  return cards;
}

/** Items of the times table bingo: each result appears once, with a question for the draw. */
export function timesTableBingoItems(tables) {
  const byResult = new Map();
  for (const a of tables)
    for (let b = 1; b <= 10; b++) {
      if (!byResult.has(a * b)) byResult.set(a * b, `${a} × ${b}`);
    }
  return [...byResult.entries()].sort((x, y) => x[0] - y[0]).map(([result, question]) => ({ result, question }));
}

/** Shuffled drawing order (for those who have no bingo cage or bag). */
export function drawOrder(items, seed) {
  return createRng(`sorteio:${seed}`).shuffle(items);
}
