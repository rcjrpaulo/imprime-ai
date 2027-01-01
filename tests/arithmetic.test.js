import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSums,
  generateTimesTable,
  hasRegrouping,
  calculate,
  LEVELS,
  GRADES,
  drawFact,
} from '../src/lib/arithmetic.js';
import { createRng } from '../src/lib/rng.js';

test('regrouping: known cases', () => {
  assert.equal(hasRegrouping('adicao', 23, 45), false);
  assert.equal(hasRegrouping('adicao', 27, 45), true);
  assert.equal(hasRegrouping('adicao', 190, 20), true);
  assert.equal(hasRegrouping('adicao', 999, 1), true);
  assert.equal(hasRegrouping('subtracao', 58, 23), false);
  assert.equal(hasRegrouping('subtracao', 52, 28), true);
  assert.equal(hasRegrouping('subtracao', 100, 1), true);
  assert.equal(hasRegrouping('subtracao', 345, 123), false);
  assert.equal(hasRegrouping('subtracao', 47, 27), false, 'equal digits: 7 - 7 does not borrow');
});

test('right results, within the ranges of each level', () => {
  for (const op of Object.keys(LEVELS)) {
    for (const level of [1, 2, 3, 4, 5]) {
      const sums = generateSums({ mix: [[op, level]], quantity: 30, seed: `n${level}` });
      assert.equal(sums.length, 30);
      for (const c of sums) {
        assert.ok(Number.isInteger(c.a) && Number.isInteger(c.b) && c.a >= 0 && c.b > 0);
        if (op === 'adicao') assert.equal(c.result, c.a + c.b);
        if (op === 'subtracao') {
          assert.equal(c.result, c.a - c.b);
          assert.ok(c.result >= 0, 'no negative result');
        }
        if (op === 'multiplicacao') assert.equal(c.result, c.a * c.b);
        if (op === 'divisao') {
          assert.equal(c.result * c.b + c.remainder, c.a);
          assert.ok(c.remainder >= 0 && c.remainder < c.b);
        }
      }
      if (op === 'adicao' && level === 1) assert.ok(sums.every(c => c.result <= 10));
      if (op === 'adicao' && level === 2) assert.ok(sums.every(c => c.result > 10 && c.result <= 20));
      if (op === 'subtracao' && level === 2) assert.ok(sums.every(c => c.a <= 20));
      if (op === 'divisao' && level <= 3)
        assert.ok(
          sums.every(c => c.remainder === 0),
          'exact division'
        );
      if (op === 'divisao' && level === 4)
        assert.ok(
          sums.every(c => c.remainder > 0),
          'division with remainder'
        );
      if (op === 'multiplicacao' && level === 1) assert.ok(sums.every(c => [2, 5, 10].includes(c.a)));
    }
  }
});

test('the regrouping filter works for addition and subtraction', () => {
  for (const op of ['adicao', 'subtracao'])
    for (const level of [3, 4, 5]) {
      const withCarry = generateSums({ mix: [[op, level]], regrouping: 'com', quantity: 24, seed: 'r' });
      const without = generateSums({ mix: [[op, level]], regrouping: 'sem', quantity: 24, seed: 'r' });
      assert.ok(
        withCarry.every(c => hasRegrouping(op, c.a, c.b)),
        `${op} ${level} with regrouping`
      );
      assert.ok(
        without.every(c => !hasRegrouping(op, c.a, c.b)),
        `${op} ${level} without regrouping`
      );
    }
});

test('the blank hides a term and the sum is still right; the mix by grade alternates operations', () => {
  const sums = generateSums({
    mix: [
      ['adicao', 2],
      ['subtracao', 2],
    ],
    quantity: 20,
    blank: true,
    seed: 'lac',
  });
  assert.ok(sums.every(c => c.blank === 'a' || c.blank === 'b'));
  for (const year of Object.values(GRADES)) {
    const cs = generateSums({ mix: year.mix, quantity: 12, seed: 'ano' });
    cs.forEach((c, i) => assert.equal(c.op, year.mix[i % year.mix.length][0]));
  }
  assert.deepEqual(calculate('divisao', 17, 5), { result: 3, remainder: 2 });
});

test('deterministic and without repeated sums when there is variety', () => {
  const o = { mix: [['adicao', 3]], quantity: 20, seed: 'det' };
  assert.deepEqual(generateSums(o), generateSums(o));
  const keys = generateSums(o).map(c => `${Math.min(c.a, c.b)}+${Math.max(c.a, c.b)}`);
  assert.equal(new Set(keys).size, 20);
});

test('times tables: in order, shuffled and the draw of the drill', () => {
  const order = generateTimesTable({ tables: [7], mode: 'ordered' });
  assert.deepEqual(
    order.map(f => f.result),
    [7, 14, 21, 28, 35, 42, 49, 56, 63, 70]
  );
  const shuffled = generateTimesTable({ tables: [7], mode: 'shuffled', quantity: 10, seed: 'e' });
  assert.deepEqual(
    shuffled.map(f => f.result).sort((a, b) => a - b),
    order.map(f => f.result)
  );
  assert.notDeepEqual(shuffled, order);
  const many = generateTimesTable({ tables: [2, 3], mode: 'shuffled', quantity: 45, seed: 'e' });
  assert.equal(many.length, 45);
  assert.ok(many.every(f => f.result === f.a * f.b && [2, 3].includes(f.a)));
  const rng = createRng('treino');
  let previous = null;
  for (let i = 0; i < 200; i++) {
    const f = drawFact([6, 7, 8], rng, previous);
    assert.ok([6, 7, 8].includes(f.a) && f.b >= 1 && f.b <= 10 && f.result === f.a * f.b);
    if (previous) assert.ok(!(previous.a === f.a && previous.b === f.b), 'does not repeat the previous question');
    previous = f;
  }
});

test('edge cases: operation without regrouping, impossible filter and whole times table', () => {
  assert.equal(hasRegrouping('multiplicacao', 19, 9), false);
  const [sum] = generateSums({ mix: [['subtracao', 3]], quantity: 1, seed: 'x' });
  assert.equal(sum.a - sum.b, sum.result);
  assert.equal(
    generateTimesTable({ tables: [2, 3], mode: 'shuffled' }).length,
    20,
    'without a quantity, every fact goes in once'
  );
  // Rigged draw that always repeats the same sum: it gives up and returns the first of the table
  const biased = { pick: () => 7, between: () => 5 };
  assert.deepEqual(drawFact([7], biased, { a: 7, b: 5 }), { a: 7, b: 1, result: 7 });
});
