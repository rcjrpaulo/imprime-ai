import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWordSearch, countOccurrences, wordCells, LEVELS, SIZES, pickWords } from '../src/lib/word-search.js';
import { createRng } from '../src/lib/rng.js';
import { FORBIDDEN_WORDS } from '../src/lib/text.js';

const ANIMALS = [
  'CACHORRO',
  'GATO',
  'ELEFANTE',
  'GIRAFA',
  'LEÃO',
  'MACACO',
  'ZEBRA',
  'TIGRE',
  'CAVALO',
  'COELHO',
  'TARTARUGA',
  'JACARÉ',
  'ONÇA-PINTADA',
  'ARARA',
  'TUCANO',
  'BALEIA',
  'GOLFINHO',
  'FORMIGA',
  'ABELHA',
  'BORBOLETA',
  'PINTO',
  'BURRO',
];

test('every word of the list is in the diagram, at the informed position and direction', () => {
  for (const level of Object.keys(LEVELS)) {
    for (const [k, size] of Object.entries(SIZES)) {
      for (let s = 0; s < 15; s++) {
        const j = generateWordSearch({
          words: ANIMALS,
          rows: size.rows,
          columns: size.columns,
          level,
          maxWords: size.words,
          seed: `t${s}`,
        });
        assert.ok(j.words.length >= Math.min(size.words, 8), `few words in ${level}/${k}: ${j.words.length}`);
        for (const p of j.words) {
          const readBack = wordCells(p)
            .map(([l, c]) => j.grid[l][c])
            .join('');
          assert.equal(readBack, p.key);
          assert.ok(
            LEVELS[level].directions.some(([dl, dc]) => dl === p.dl && dc === p.dc),
            `direction outside the level ${level}`
          );
        }
        assert.ok(j.grid.every(row => row.length === size.columns && row.every(x => /^[A-ZÇ]$/.test(x))));
        assert.equal(j.grid.length, size.rows);
      }
    }
  }
});

test('each word appears only once and there is no accidental swear word', () => {
  for (let s = 0; s < 60; s++) {
    const j = generateWordSearch({
      words: ANIMALS,
      rows: 15,
      columns: 15,
      level: 'dificil',
      maxWords: 16,
      seed: `u${s}`,
    });
    assert.equal(j.clean, true);
    const keys = new Set(j.words.map(p => p.key));
    for (const p of j.words) assert.equal(countOccurrences(j.grid, p.key), 1, `${p.key} is repeated`);
    for (const bad of FORBIDDEN_WORDS)
      if (!keys.has(bad)) assert.equal(countOccurrences(j.grid, bad), 0, `found ${bad}`);
  }
});

test('is deterministic by the seed', () => {
  const o = { words: ANIMALS, rows: 13, columns: 13, level: 'medio', maxWords: 12 };
  assert.deepEqual(generateWordSearch({ ...o, seed: 'k3f9az' }), generateWordSearch({ ...o, seed: 'k3f9az' }));
  assert.notDeepEqual(
    generateWordSearch({ ...o, seed: 'k3f9az' }).grid,
    generateWordSearch({ ...o, seed: 'k3f9ay' }).grid
  );
});

test('the easy level only uses across and down, left to right and top to bottom', () => {
  for (let s = 0; s < 30; s++) {
    const j = generateWordSearch({
      words: ANIMALS,
      rows: 10,
      columns: 10,
      level: 'facil',
      maxWords: 8,
      seed: `f${s}`,
    });
    for (const p of j.words) assert.ok((p.dl === 0 && p.dc === 1) || (p.dl === 1 && p.dc === 0));
  }
});

test('choice of words: no repeats, none inside another, respects the size', () => {
  const { chosen } = pickWords(['SOL', 'GIRASSOL', 'sol', 'LUA', 'AUL', 'PARALELEPÍPEDO', 'A'], {
    max: 10,
    maxSize: 10,
    rng: createRng('z'),
  });
  const keys = chosen.map(x => x.key);
  assert.ok(!keys.includes('PARALELEPIPEDO') && !keys.includes('A'));
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(!(keys.includes('SOL') && keys.includes('GIRASSOL')));
  assert.ok(!(keys.includes('LUA') && keys.includes('AUL')), 'a word and its reverse do not go in together');
});

test('counts occurrences in all directions and handles palindromes', () => {
  const grid = ['OVO', 'XAX', 'OVO'].map(l => l.split(''));
  assert.equal(countOccurrences(grid, 'OVO'), 2);
  assert.equal(countOccurrences(grid, 'OAO'), 2);
  assert.equal(countOccurrences(grid, 'XA'), 2);
  assert.equal(countOccurrences(grid, 'VX'), 4);
  assert.equal(countOccurrences(grid, 'OO'), 0);
});

test('words that do not fit are reported in "left out"', () => {
  const j = generateWordSearch({
    words: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVXZABCDEF', 'GHIJKLMNOP', 'QRSTUVXZAB', 'CDEFGHIJKL', 'MNOPQRSTUV'],
    rows: 10,
    columns: 10,
    level: 'facil',
    maxWords: 7,
    seed: 'cheio',
  });
  assert.equal(j.words.length + j.leftOut.length, 7);
});

test('full diagram: the word that did not fit gives way to a spare one', () => {
  const five = ['BANCO', 'CESTO', 'DEDAL', 'FILME', 'GRUPO', 'HOTEL', 'JUNHO', 'LIMPO', 'MUNDO'];
  let replaced = 0;
  for (let s = 0; s < 30; s++) {
    const j = generateWordSearch({
      words: [...five, 'SOL', 'LUA', 'PE'],
      rows: 5,
      columns: 5,
      level: 'facil',
      maxWords: 7,
      seed: `r${s}`,
    });
    for (const p of j.words)
      assert.equal(
        wordCells(p)
          .map(([l, c]) => j.grid[l][c])
          .join(''),
        p.key
      );
    for (const f of j.leftOut) assert.ok(!j.words.some(p => p.text === f));
    if (j.leftOut.length && j.words.length + j.leftOut.length > 7) replaced++;
  }
  assert.ok(replaced > 0, 'in some draw the spare word took the place');
});

test('an unknown level uses the directions of the medium one', () => {
  const j = generateWordSearch({ words: ['GATO', 'PATO', 'RATO', 'BOLA'], level: 'outro', seed: 'a' });
  for (const p of j.words) assert.ok(LEVELS.medio.directions.some(([l, c]) => l === p.dl && c === p.dc));
});
