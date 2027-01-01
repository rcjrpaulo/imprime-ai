import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateCards75, generateCards, timesTableBingoItems, drawOrder } from '../src/lib/bingo.js';
import { generateLiteracy, TYPES, isVowel } from '../src/lib/literacy.js';
import { FIGURES, figureSvg } from '../src/lib/figures.js';

const wordBank = JSON.parse(readFileSync(new URL('../content/literacy.json', import.meta.url), 'utf8')).words;

test('75-number bingo: columns in the right ranges, free center, different cards', () => {
  const cards = generateCards75({ quantity: 36, seed: 'b' });
  assert.equal(cards.length, 36);
  assert.equal(new Set(cards.map(c => c.cells.join(','))).size, 36);
  for (const c of cards) {
    assert.equal(c.cells.length, 25);
    assert.equal(c.cells[12], null);
    c.cells.forEach((v, i) => {
      if (v === null) return;
      const col = i % 5;
      assert.ok(v >= col * 15 + 1 && v <= col * 15 + 15, `value ${v} in column ${col}`);
    });
    assert.equal(new Set(c.cells.filter(v => v !== null)).size, 24);
  }
  assert.deepEqual(generateCards75({ quantity: 4, seed: 'k' }), generateCards75({ quantity: 4, seed: 'k' }));
});

test('generic cards: unique items per card, distinct cards, error if an item is missing', () => {
  const items = Array.from({ length: 30 }, (_, i) => i + 1);
  const cs = generateCards({ items, rows: 3, columns: 3, quantity: 30, sort: true, seed: 'g' });
  assert.equal(new Set(cs.map(c => c.cells.join(','))).size, 30);
  for (const c of cs) {
    assert.equal(new Set(c.cells).size, 9);
    assert.deepEqual(
      c.cells,
      c.cells.slice().sort((a, b) => a - b)
    );
  }
  assert.throws(() => generateCards({ items: [1, 2, 3], rows: 3, columns: 3, quantity: 1, seed: 'x' }));
});

test('times table bingo: each result once, with the right question; the draw is a permutation', () => {
  const items = timesTableBingoItems([2, 3, 4, 5]);
  assert.equal(new Set(items.map(x => x.result)).size, items.length);
  for (const it of items) {
    const [a, b] = it.question.split(' × ').map(Number);
    assert.equal(a * b, it.result);
  }
  const order = drawOrder([1, 2, 3, 4, 5, 6], 's');
  assert.deepEqual(order.slice().sort(), [1, 2, 3, 4, 5, 6]);
});

test('literacy word bank: syllables form the word and figures exist', () => {
  const seen = new Set();
  for (const p of wordBank) {
    assert.equal(p.syllables.join(''), p.word.replace(/-/g, ''), p.word);
    assert.ok(!seen.has(p.word), `repeated: ${p.word}`);
    seen.add(p.word);
    if (p.figure) assert.ok(FIGURES[p.figure], `figure does not exist: ${p.figure}`);
    for (const s of p.syllables) assert.ok([...s].some(isVowel), `syllable without a vowel in ${p.word}: ${s}`);
  }
  assert.ok(wordBank.filter(p => p.figure).length >= 40);
});

test('literacy exercises are coherent and deterministic', () => {
  for (const type of Object.keys(TYPES)) {
    for (let s = 0; s < 10; s++) {
      const ex = generateLiteracy({ type, wordBank, seed: `a${s}` });
      assert.deepEqual(ex, generateLiteracy({ type, wordBank, seed: `a${s}` }));
      assert.equal(ex.items.length, TYPES[type].perSheet);
      assert.equal(new Set(ex.items.map(i => i.word)).size, ex.items.length);
      for (const it of ex.items) {
        if (type !== 'separar') assert.ok(it.figure, `${type} needs a figure`);
        if (type === 'vogais') {
          assert.equal(it.letters.map(x => x.letter).join(''), it.word);
          assert.ok(it.letters.some(x => x.hidden) && it.letters.every(x => x.hidden === isVowel(x.letter)));
        }
        if (type === 'silaba') assert.ok(it.missing >= 0 && it.missing < it.syllables.length);
        if (type === 'ordenar') {
          assert.deepEqual(it.shuffled.slice().sort(), it.syllables.slice().sort());
          assert.notEqual(it.shuffled.join(''), it.word);
        }
      }
      if (type === 'ligue')
        assert.deepEqual(
          ex.figureOrder.slice().sort(),
          ex.items.map((_, i) => i)
        );
    }
  }
});

test('bingo with few combinations repeats a card instead of freezing', () => {
  const cards = generateCards({ items: [1, 2, 3], rows: 1, columns: 2, quantity: 5 });
  assert.equal(cards.length, 5);
  assert.equal(new Set(cards.map(c => c.cells.slice().sort().join())).size, 3, 'there are only three possible pairs');
});

test('an unknown figure draws nothing and an unknown type of exercise uses the vowels text', () => {
  assert.equal(figureSvg('dragon'), '');
  assert.match(figureSvg('sun'), /^<svg class="figure"/);
  assert.equal(generateLiteracy({ type: 'outro', wordBank: [], seed: 'a' }).label, TYPES.vogais.label);
});

test('shuffled syllables: a word with equal syllables does not enter a loop', () => {
  const [item] = generateLiteracy({
    type: 'ordenar',
    wordBank: [{ word: 'PAPA', syllables: ['PA', 'PA'], figure: 'sun' }],
    seed: 'a',
  }).items;
  assert.deepEqual(item.shuffled, ['PA', 'PA']);
});
