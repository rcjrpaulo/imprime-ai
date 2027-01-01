import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze, solveMaze, canMove, LEVELS, N, E, S, W } from '../src/lib/maze.js';

test('perfect maze: all the cells connected, no cycles, symmetric passages', () => {
  for (const settings of Object.values(LEVELS)) {
    for (let s = 0; s < 6; s++) {
      const maze = generateMaze({ rows: settings.rows, columns: settings.columns, seed: `l${s}` });
      let passages = 0;
      for (let l = 0; l < maze.rows; l++)
        for (let c = 0; c < maze.columns; c++) {
          const v = maze.cells[l][c];
          if (v & E) {
            assert.ok(c + 1 < maze.columns && maze.cells[l][c + 1] & W);
            passages++;
          }
          if (v & S) {
            assert.ok(l + 1 < maze.rows && maze.cells[l + 1][c] & N);
            passages++;
          }
          if (v & N) assert.ok(l > 0);
          if (v & W) assert.ok(c > 0);
          assert.ok(v !== 0, 'no isolated cell');
        }
      assert.equal(passages, maze.rows * maze.columns - 1, 'spanning tree: n − 1 passages');
    }
  }
});

test('the solution goes from the start to the exit only through open passages, without repeating a cell', () => {
  for (let s = 0; s < 20; s++) {
    const maze = generateMaze({ rows: 16, columns: 13, seed: `p${s}` });
    const path = maze.solution;
    assert.deepEqual(path[0], [0, 0]);
    assert.deepEqual(path[path.length - 1], [15, 12]);
    const seen = new Set();
    for (let i = 0; i < path.length; i++) {
      const k = path[i].join(',');
      assert.ok(!seen.has(k));
      seen.add(k);
      if (i) assert.ok(canMove(maze.cells, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]));
    }
  }
});

test('deterministic by the seed', () => {
  assert.deepEqual(
    generateMaze({ rows: 10, columns: 8, seed: 'z' }),
    generateMaze({ rows: 10, columns: 8, seed: 'z' })
  );
  assert.notDeepEqual(
    generateMaze({ rows: 10, columns: 8, seed: 'z' }).cells,
    generateMaze({ rows: 10, columns: 8, seed: 'y' }).cells
  );
});

test('cells without a connection: there is no path to show', () => {
  assert.deepEqual(
    solveMaze(
      [
        [0, 0],
        [0, 0],
      ],
      [0, 0],
      [1, 1]
    ),
    []
  );
});
