import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCrossword } from '../src/lib/crossword.js';

const ITENS = [
  ['CACHORRO', 'Late'],
  ['GATO', 'Mia'],
  ['ELEFANTE', 'Tem tromba'],
  ['GIRAFA', 'Pescoço comprido'],
  ['LEÃO', 'Rei da selva'],
  ['MACACO', 'Gosta de banana'],
  ['ZEBRA', 'Listrada'],
  ['TIGRE', 'Felino listrado'],
  ['CAVALO', 'Relincha'],
  ['COELHO', 'Orelhas compridas'],
  ['TARTARUGA', 'Tem casco'],
  ['JACARÉ', 'Réptil de boca grande'],
  ['ARARA', 'Ave colorida'],
  ['BALEIA', 'Maior animal do mar'],
  ['ABELHA', 'Faz mel'],
].map(([word, clue]) => ({ word, clue }));

function check(cz) {
  const readBack = [];
  const letter = (l, c) => (cz.squares[l] && cz.squares[l][c] ? cz.squares[l][c].letter : null);
  for (let l = 0; l < cz.rows; l++) {
    let streak = '',
      start = 0;
    for (let c = 0; c <= cz.columns; c++) {
      const x = letter(l, c);
      if (x) {
        if (!streak) start = c;
        streak += x;
      } else {
        if (streak.length > 1) readBack.push(`H:${l}:${start}:${streak}`);
        streak = '';
      }
    }
  }
  for (let c = 0; c < cz.columns; c++) {
    let streak = '',
      start = 0;
    for (let l = 0; l <= cz.rows; l++) {
      const x = letter(l, c);
      if (x) {
        if (!streak) start = l;
        streak += x;
      } else {
        if (streak.length > 1) readBack.push(`V:${start}:${c}:${streak}`);
        streak = '';
      }
    }
  }
  const expected = [...cz.across.map(h => `H:${h.l}:${h.c}:${h.key}`), ...cz.down.map(v => `V:${v.l}:${v.c}:${v.key}`)];
  assert.deepEqual(
    readBack.sort(),
    expected.sort(),
    'every sequence of letters in the diagram is a word of the list (and vice versa)'
  );
}

test('valid diagram: only the listed words exist, all crossed and connected', () => {
  for (let s = 0; s < 40; s++) {
    const cz = generateCrossword({ items: ITENS, seed: `c${s}`, maxWords: 12 });
    check(cz);
    const total = cz.across.length + cz.down.length;
    assert.ok(total >= 8, `few words placed: ${total}`);
    assert.ok(cz.columns <= 15);
    // connectivity
    const cells = [];
    for (let l = 0; l < cz.rows; l++)
      for (let c = 0; c < cz.columns; c++) if (cz.squares[l][c]) cells.push(`${l},${c}`);
    const seen = new Set([cells[0]]);
    const queue = [cells[0]];
    while (queue.length) {
      const [l, c] = queue.pop().split(',').map(Number);
      for (const [dl, dc] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]) {
        const k = `${l + dl},${c + dc}`;
        if (cells.includes(k) && !seen.has(k)) {
          seen.add(k);
          queue.push(k);
        }
      }
    }
    assert.equal(seen.size, cells.length, 'all the words are connected');
  }
});

test('the numbering grows in reading order and matches the cells', () => {
  const cz = generateCrossword({ items: ITENS, seed: 'num', maxWords: 12 });
  let last = 0;
  for (let l = 0; l < cz.rows; l++)
    for (let c = 0; c < cz.columns; c++) {
      const cell = cz.squares[l][c];
      if (cell && cell.number) {
        assert.equal(cell.number, last + 1);
        last = cell.number;
      }
    }
  for (const item of [...cz.across, ...cz.down]) {
    assert.equal(cz.squares[item.l][item.c].number, item.number);
    assert.equal(item.size, item.key.length);
    assert.ok(item.clue.length > 0);
  }
});

test('deterministic by the seed; Ç is a letter of its own and accents are removed', () => {
  const a = generateCrossword({ items: ITENS, seed: 'x1' }),
    b = generateCrossword({ items: ITENS, seed: 'x1' });
  assert.deepEqual(a, b);
  const cz = generateCrossword({
    items: [
      { word: 'maçã', clue: 'Fruta' },
      { word: 'açaí', clue: 'Fruta roxa' },
      { word: 'café', clue: 'Bebida' },
      { word: 'faca', clue: 'Corta' },
    ],
    seed: 'ced',
  });
  const keys = [...cz.across, ...cz.down].map(x => x.key);
  assert.ok(keys.every(x => /^[A-ZÇ]+$/.test(x)));
  assert.ok(keys.includes('MAÇA') || cz.leftOut.includes('MAÇÃ'));
});

test('an empty list or one without a clue does not break', () => {
  const cz = generateCrossword({ items: [{ word: 'GATO', clue: '' }], seed: 'v' });
  assert.equal(cz.rows, 0);
});
