import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSudoku, countSolutions, validSolution, solvesByLogic, LEVELS } from '../src/lib/sudoku.js';

test('every generated sudoku has a single solution, in all formats and levels', () => {
  for (const size of [4, 6, 9]) {
    for (const level of ['facil', 'medio', 'dificil']) {
      for (let s = 0; s < (size === 9 ? 12 : 25); s++) {
        const j = generateSudoku({ size, level, seed: `s${s}` });
        assert.equal(j.puzzle.length, size * size);
        assert.equal(countSolutions(j.puzzle, j.n, j.bl, j.bc, 3), 1, `${size} ${level} s${s}`);
        assert.ok(validSolution(j.solution, j.n, j.bl, j.bc));
        j.puzzle.forEach((v, i) => {
          if (v) assert.equal(v, j.solution[i]);
        });
        assert.equal(j.givens, j.puzzle.filter(Boolean).length);
        if (LEVELS[size][level].logic)
          assert.ok(solvesByLogic(j.puzzle, j.n, j.bl, j.bc), 'can be solved without guessing');
      }
    }
  }
});

test('harder levels have fewer numbers filled in', () => {
  const average = level => {
    let t = 0;
    for (let s = 0; s < 8; s++) t += generateSudoku({ size: 9, level, seed: `m${s}` }).givens;
    return t / 8;
  };
  const f = average('facil'),
    m = average('medio'),
    d = average('dificil');
  assert.ok(f > m && m > d, `${f} > ${m} > ${d}`);
  assert.ok(d <= 30, `hard with too many clues: ${d}`);
});

test('deterministic by the seed', () => {
  assert.deepEqual(
    generateSudoku({ size: 9, level: 'medio', seed: 'abc' }),
    generateSudoku({ size: 9, level: 'medio', seed: 'abc' })
  );
  assert.notDeepEqual(
    generateSudoku({ size: 9, level: 'medio', seed: 'abc' }).solution,
    generateSudoku({ size: 9, level: 'medio', seed: 'abd' }).solution
  );
});

test('the verifier detects a grid with two solutions and an invalid grid', () => {
  const j = generateSudoku({ size: 4, level: 'facil', seed: 'q' });
  assert.equal(countSolutions(new Array(16).fill(0), 4, 2, 2, 2), 2, 'an empty grid has several solutions');
  const wrong = j.solution.slice();
  [wrong[0], wrong[1]] = [wrong[1], wrong[0]];
  assert.equal(validSolution(wrong, 4, 2, 2), false);
  const impossible = new Array(16).fill(0);
  impossible[0] = 1;
  impossible[1] = 1;
  assert.equal(validSolution(j.solution, 4, 2, 2), true);
  assert.equal(
    countSolutions([1, 2, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0], 4, 2, 2, 2),
    0,
    'no candidate for the 4th cell'
  );
});

test('an unknown format and level become an easy 9 × 9; an incomplete grid is not a solution', () => {
  const j = generateSudoku({ size: 7, level: 'impossivel', seed: 'a' });
  assert.deepEqual([j.n, j.level], [9, 'facil']);
  assert.equal(validSolution(j.solution, 9, 3, 3), true);
  assert.equal(validSolution(j.puzzle, 9, 3, 3), false);
});

test('the sheet code always opens the same sudoku', () => {
  const { puzzle } = generateSudoku({ seed: 'abc234' });
  assert.equal(
    Array.from(puzzle).join(''),
    '005630108170500006206100040700209861040706050621305004060001709500003012907062400'
  );
});
