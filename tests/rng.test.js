import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng, newSeed, pageSeed, dailySeed, localDate, hashText } from '../src/lib/rng.js';
import { stripAccents, wordKey, splitList, splitClues, escapeHtml } from '../src/lib/text.js';

test('the same seed generates the same sequence', () => {
  const a = createRng('abc'),
    b = createRng('abc'),
    c = createRng('abd');
  const sa = Array.from({ length: 20 }, () => a.next());
  assert.deepEqual(
    sa,
    Array.from({ length: 20 }, () => b.next())
  );
  assert.notDeepEqual(
    sa,
    Array.from({ length: 20 }, () => c.next())
  );
  assert.ok(sa.every(v => v >= 0 && v < 1));
});

// The code printed in the footer must reopen the same sheet forever: these numbers cannot change.
test('the sequence of each seed is fixed: old sheets and links are still valid', () => {
  const r = createRng('teste01');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(() => r.int(1000)),
    [93, 783, 72, 253, 464]
  );
  assert.equal(createRng('teste01').shuffle([1, 2, 3, 4, 5, 6, 7, 8]).join(''), '43752861');
  assert.equal(pageSeed('/sudoku/facil/'), 'rbvadt');
});

test('between() respects the limits and shuffle() keeps the items', () => {
  const r = createRng('x');
  for (let i = 0; i < 500; i++) {
    const v = r.between(3, 7);
    assert.ok(v >= 3 && v <= 7);
  }
  const list = [1, 2, 3, 4, 5, 6, 7, 8];
  const shuffled = r.shuffle(list);
  assert.deepEqual(shuffled.slice().sort(), list);
  assert.deepEqual(list, [1, 2, 3, 4, 5, 6, 7, 8], 'does not change the original list');
});

test('the distribution of the generator is reasonably uniform', () => {
  const r = createRng('uniforme');
  const sum = new Array(10).fill(0);
  for (let i = 0; i < 20000; i++) sum[r.int(10)]++;
  for (const c of sum) assert.ok(c > 1800 && c < 2200, `range outside the expected: ${c}`);
});

test('seeds: format, page and daily challenge', () => {
  assert.match(newSeed(), /^[a-z2-9]{6}$/);
  assert.equal(pageSeed('/sudoku/facil/'), pageSeed('/sudoku/facil/'));
  assert.notEqual(pageSeed('/sudoku/facil/'), pageSeed('/sudoku/medio/'));
  assert.equal(dailySeed('2026-12-30', 'sudoku'), 'dia-2026-12-30-sudoku');
  assert.equal(localDate(new Date(2027, 0, 5)), '2027-01-05');
  assert.equal(typeof hashText('a'), 'number');
});

test('text: accents, word key and user lists', () => {
  assert.equal(stripAccents('MAÇÃ coração'), 'MAÇA coraçao');
  assert.equal(wordKey('São Paulo'), 'SAOPAULO');
  assert.equal(wordKey('guarda-chuva'), 'GUARDACHUVA');
  assert.equal(wordKey('maçã'), 'MAÇA');
  assert.deepEqual(splitList('gato, cão;  pato\n\nrato'), ['gato', 'cão', 'pato', 'rato']);
  assert.deepEqual(splitClues('gato = mia\ninválida\ncão: late'), [
    { word: 'gato', clue: 'mia' },
    { word: 'cão', clue: 'late' },
  ]);
  assert.equal(escapeHtml('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
});
