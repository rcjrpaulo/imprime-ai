// Online games: really plays them (click, keyboard and drag) to the end, with the clock controlled by the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSite } from './support/site.mjs';
import { open } from './support/browser.mjs';
import { ACTIVITIES } from '../src/lib/activities.js';
import { generateSudoku } from '../src/lib/sudoku.js';
import { wordCells } from '../src/lib/word-search.js';

const site = buildSite('jogos');
assert.equal(site.code, 0, site.text);
const SCRIPTS = {
  'caca-palavras': 'game-word-search',
  cruzadinha: 'game-crossword',
  labirinto: 'game-maze',
  sudoku: 'game-sudoku',
  tabuada: 'game-times-tables',
};
const play = async (game, hash = '', op = {}) =>
  (await open(site, `/jogar/${game}/`, { hash, ...op })).importModule(`${SCRIPTS[game]}.js`);
const theme = slug => JSON.parse(site.read(`data/theme/${slug}.json`));
const isOver = pg => !pg.$('#end').hidden;
const streak = (last, days, best = days) => JSON.stringify({ last, days, best });

// ---------------------------------------------------------------- sudoku
const S4 = 'tam=4&nivel=facil&s=abc';
const sudoku4 = generateSudoku({ size: 4, level: 'facil', seed: 'abc' });
const empty = sudoku4.puzzle.flatMap((v, i) => (v ? [] : [i]));
const cell = (pg, i) => pg.$(`.sdg-grid [data-i="${i}"]`);
const number = (pg, v) => pg.click(`.keypad [data-v="${v}"]`);
const fill = async (pg, cells) => {
  for (const i of cells) {
    await pg.click(cell(pg, i));
    await number(pg, sudoku4.solution[i]);
  }
};

test('sudoku: solving to the end stops the clock and shows the time', async () => {
  const pg = await play('sudoku', S4);
  assert.equal(pg.text('.game-title'), 'Sudoku 4 × 4, nível fácil');
  assert.equal(pg.$('#game-options').hidden, false);
  assert.equal(pg.$('#game-options [name=tam]').value, '4');
  assert.match(pg.$('#g-print').href, /\/imprime-ai\/sudoku\/#s=abc&tam=4&nivel=facil&q=1$/);
  await fill(pg, empty.slice(1));
  assert.equal(pg.text('#g-info'), 'Faltam 1 casa');
  await pg.advance(65000);
  assert.match(pg.text('#g-time'), /^01:0\d$/);
  await fill(pg, empty.slice(0, 1));
  assert.equal(pg.text('#g-info'), 'Completo!');
  assert.ok(isOver(pg));
  assert.match(pg.text('#end-text'), /^Tempo: 01:0\d\. Sudoku 4 × 4 resolvido\.$/);
  const stopped = pg.text('#g-time');
  await pg.advance(60000);
  assert.equal(pg.text('#g-time'), stopped);
  await number(pg, sudoku4.solution[empty[0]]);
  assert.equal(
    pg.window.localStorage.getItem('imprimeai:streak:sudoku'),
    null,
    'the free game does not count for the streak'
  );
});

test('sudoku: a given cell does not change, a repeated number is marked and erasing undoes it', async () => {
  const pg = await play('sudoku', S4);
  const fixedCell = sudoku4.puzzle.findIndex(Boolean);
  await pg.click(cell(pg, fixedCell));
  await number(pg, (sudoku4.puzzle[fixedCell] % 4) + 1);
  assert.equal(cell(pg, fixedCell).textContent, String(sudoku4.puzzle[fixedCell]));
  assert.match(cell(pg, fixedCell).getAttribute('aria-label'), /\(fixa\)$/);
  const i = empty.find(v => sudoku4.puzzle.some((o, j) => o && Math.floor(j / 4) === Math.floor(v / 4)));
  const repeated = sudoku4.puzzle.find((o, j) => o && Math.floor(j / 4) === Math.floor(i / 4));
  await pg.click(cell(pg, i));
  await number(pg, repeated);
  assert.ok(cell(pg, i).classList.contains('conflict'));
  await number(pg, 0);
  assert.equal(cell(pg, i).textContent, '');
  assert.equal(pg.$('.sdg-grid .conflict'), null);
  // complete, but with repeated numbers
  await fill(pg, empty);
  await pg.click(cell(pg, i));
  await number(pg, repeated);
  assert.equal(pg.text('#g-info'), 'Há números repetidos: confira as casas em vermelho');
  pg.event('.sdg-grid', 'click');
  pg.event('.keypad', 'click');
  assert.equal(cell(pg, i).textContent, String(repeated), 'a click outside the buttons does nothing');
});

test('sudoku: the keyboard moves without leaving the grid, types and erases', async () => {
  const pg = await play('sudoku', S4);
  const sel = () => Number(pg.$('.sdg-grid .selected').dataset.i);
  await pg.click(cell(pg, 0));
  const key = k => pg.key(cell(pg, sel()), k);
  key('ArrowUp');
  key('ArrowLeft');
  assert.equal(sel(), 0);
  key('ArrowRight');
  key('ArrowDown');
  assert.equal(sel(), 5);
  key('ArrowLeft');
  key('ArrowLeft');
  assert.equal(sel(), 4, 'does not jump to the row above');
  key('ArrowDown');
  key('ArrowDown');
  key('ArrowDown');
  assert.equal(sel(), 12);
  assert.equal(key('Tab').defaultPrevented, false);
  await pg.click(cell(pg, empty[0]));
  key('9');
  assert.equal(cell(pg, empty[0]).textContent, '', '9 does not exist in the 4 × 4');
  key('3');
  assert.equal(cell(pg, empty[0]).textContent, '3');
  for (const k of ['Backspace', 'Delete', '0']) {
    key('2');
    key(k);
    assert.equal(cell(pg, empty[0]).textContent, '');
  }
});

test('sudoku: saved progress comes back checked; garbage in the storage becomes an empty cell', async () => {
  const key = 'imprimeai:sudoku:abc:4:facil';
  const saved = sudoku4.solution.slice();
  saved[empty[0]] = '<b>';
  saved[empty[1]] = 99;
  saved[empty[2]] = -1;
  const pg = await play('sudoku', S4, { stored: { [key]: JSON.stringify(saved) } });
  assert.deepEqual(
    [0, 1, 2].map(k => cell(pg, empty[k]).textContent),
    ['', '', '']
  );
  assert.equal(cell(pg, empty[3]).textContent, String(sudoku4.solution[empty[3]]));
  await fill(pg, empty.slice(0, 1));
  assert.equal(pg.stored(key)[empty[0]], sudoku4.solution[empty[0]]);
  const short = await play('sudoku', S4, { stored: { [key]: '[1]' } });
  assert.equal(cell(short, empty[3]).textContent, '');
  const finished = await play('sudoku', S4, { stored: { [key]: JSON.stringify(sudoku4.solution) } });
  assert.ok(isOver(finished));
  assert.equal(finished.$('.sdg-grid .selected'), null);
  finished.key('.sdg', '1');
  await number(finished, 1);
  assert.equal(finished.stored(key).join(), sudoku4.solution.join());
});

test('sudoku: typing after "Novo jogo" does not touch the previous game nor finish the new one', async () => {
  const pg = await play('sudoku', S4);
  await fill(pg, empty.slice(1));
  await pg.click(cell(pg, empty[0]));
  await pg.goTo('tam=4&nivel=facil&s=outro');
  const previous = pg.window.localStorage.getItem('imprimeai:sudoku:abc:4:facil');
  pg.key(pg.$('.sdg-grid .selected'), String(sudoku4.solution[empty[0]]));
  assert.equal(pg.window.localStorage.getItem('imprimeai:sudoku:abc:4:facil'), previous);
  assert.equal(isOver(pg), false);
});

test('sudoku of the day: the difficulty changes with the weekday and the 6 × 6 format has its own keypad', async () => {
  for (const [day, level] of [
    ['2026-12-28', 'fácil'],
    ['2026-12-30', 'médio'],
    ['2026-12-27', 'difícil'],
    ['2026-12-26', 'difícil'],
  ]) {
    const pg = await play('sudoku', '', { now: `${day}T09:00:00` });
    assert.equal(pg.text('.game-title'), `Sudoku 9 × 9, nível ${level}`, day);
  }
  const six = await play('sudoku', 'tam=6&nivel=constructor&s=a');
  assert.equal(six.text('.game-title'), 'Sudoku 6 × 6, nível fácil');
  assert.equal(six.$$('.keypad button').length, 7);
});

// ---------------------------------------------------------------- common
const runToTheEnd = async (pg, op) => {
  const { maze } = ACTIVITIES.labirinto.generate(op);
  for (let i = 1; i < maze.solution.length && !isOver(pg); i++) {
    const [l, c] = position(pg);
    const here = maze.solution.findIndex(([a, b]) => a === l && b === c);
    const [nl, nc] = maze.solution[here + 1];
    await pg.click(`.dpad [data-d="${nl - l},${nc - c}"]`);
  }
  return maze;
};
const position = pg => ['cy', 'cx'].map(a => (Number(pg.$('#mzg-ball').getAttribute(a)) - 5) / 10);

test('daily challenge: completing it increases the streak, only once a day', async () => {
  const op = { now: '2026-12-30T09:00:00', stored: { 'imprimeai:streak:labirinto': streak('2026-12-29', 4, 9) } };
  const pg = await play('labirinto', '', op);
  assert.equal(pg.text('#g-streak'), 'Sequência: 4 dias');
  assert.equal(pg.$('[data-mode=daily]').getAttribute('aria-pressed'), 'true');
  assert.equal(pg.$('#game-options').hidden, true);
  const s = new URLSearchParams(pg.$('#g-print').href.split('#')[1]).get('s');
  await runToTheEnd(pg, { s, nivel: 'medio' });
  assert.match(pg.text('#end-text'), /Desafio de hoje concluído: 5 dias seguidos \(recorde: 9\)\. Volte amanhã!/);
  assert.deepEqual(pg.stored('imprimeai:streak:labirinto'), { last: '2026-12-30', days: 5, best: 9 });
  await pg.click('#g-restart');
  assert.equal(isOver(pg), false);
  await runToTheEnd(pg, { s, nivel: 'medio' });
  assert.equal(pg.stored('imprimeai:streak:labirinto').days, 5);
});

test('first day of the streak, with blocked storage: plays normally', async () => {
  const pg = await play('labirinto', '', { noStorage: true });
  assert.equal(pg.text('#g-streak'), '');
  const s = new URLSearchParams(pg.$('#g-print').href.split('#')[1]).get('s');
  await runToTheEnd(pg, { s, nivel: 'medio' });
  assert.match(pg.text('#end-text'), /concluído: 1 dia seguido \(recorde: 1\)/);
  const one = await play('labirinto', '', { stored: { 'imprimeai:streak:labirinto': streak('2026-12-30', 1) } });
  assert.equal(one.text('#g-streak'), 'Sequência: 1 dia');
});

test('modes: the free game keeps the options in the address, changing an option draws another and the challenge clears the address', async () => {
  const pg = await play('labirinto');
  await pg.click('[data-mode=free]');
  assert.equal(pg.hash().nivel, 'medio');
  assert.match(pg.hash().s, /^[A-Za-z0-9-]+$/);
  assert.equal(pg.$('#game-options').hidden, false);
  const before = pg.hash().s;
  await pg.type('#game-options [name=nivel]', 'facil', 'change');
  assert.equal(pg.hash().nivel, 'facil');
  assert.notEqual(pg.hash().s, before);
  assert.match(pg.text('.game-title'), /Labirinto fácil/);
  assert.equal(pg.event('#game-options', 'submit').defaultPrevented, true);
  await pg.click('#g-new');
  assert.equal(pg.hash().nivel, 'facil', 'a new game keeps the options');
  await pg.click('[data-mode=daily]');
  assert.equal(pg.window.location.hash, '');
  assert.equal(pg.$('#game-options').hidden, true);
});

test('copying the link: the daily one is clean, the free game one carries the game; without permission, gives guidance', async () => {
  const day = await play('labirinto');
  await day.click('#end-copy');
  assert.deepEqual(day.copied, ['https://rcjrpaulo.github.io/imprime-ai/jogar/labirinto/']);
  assert.equal(day.text('#end-copy'), 'Link copiado!');
  const free = await play('labirinto', 'nivel=facil&s=abc', { copy: 'no' });
  await free.click('#end-copy');
  assert.equal(free.text('#end-copy'), 'Copie o endereço do navegador');
  assert.deepEqual(free.copied, []);
});

test('a theme that does not exist or a malicious theme name: clear message, without requesting anything outside the site', async () => {
  const pg = await play('caca-palavras', 'tema=nao-existe&s=a');
  assert.equal(pg.text('#stage'), 'Não deu para montar o jogo: Não foi possível carregar /data/theme/nao-existe.json');
  const bad = await play('caca-palavras', 'tema=../../x&s=a');
  assert.deepEqual(bad.requests, ['/imprime-ai/data/theme/animais.json']);
  const { fetchJson } = await import('../src/client/game-common.js');
  await assert.rejects(fetchJson('//mau.example/x.json'), /Tema desconhecido/);
  const withoutClues = await play('cruzadinha', 'tema=praia&s=a');
  assert.equal(
    withoutClues.text('#stage'),
    'Não deu para montar o jogo: Este tema não tem dicas para cruzadinha. Escolha outro tema.'
  );
});

test('slow network: the last game requested is the one that stays on the screen', async () => {
  for (const game of ['caca-palavras', 'cruzadinha']) {
    const pg = await play(game, 'tema=animais&s=a');
    const fast = globalThis.fetch;
    const release = [];
    globalThis.fetch = async (url, op) => {
      if (/frutas|nao-existe/.test(url))
        await new Promise(r => {
          release.push(r);
        });
      return fast(url, op);
    };
    await pg.goTo('tema=frutas&s=b');
    await pg.goTo('tema=nao-existe&s=b');
    await pg.goTo('tema=animais&s=c');
    for (const r of release) r();
    await pg.settle();
    assert.equal(pg.text('.game-title'), 'Tema: Animais', game);
  }
  // The same for the daily challenge, replaced by a free game before it loads
  const pg = await play('caca-palavras', 'tema=animais&s=a');
  const fast = globalThis.fetch;
  let release;
  globalThis.fetch = async (url, op) => {
    if (/themes\.json/.test(url))
      await new Promise(r => {
        release = r;
      });
    return fast(url, op);
  };
  await pg.click('[data-mode=daily]');
  await pg.goTo('tema=frutas&s=z');
  release();
  await pg.settle();
  assert.equal(pg.text('.game-title'), 'Tema: Frutas');
  assert.equal(pg.$('[data-mode=free]').getAttribute('aria-pressed'), 'true');
});

// ---------------------------------------------------------------- maze
test('maze: walls hold, the arrow runs down the corridor, going back erases the trail', async () => {
  const pg = await play('labirinto', 'nivel=facil&s=abc');
  const trail = () => pg.$('#mzg-trail').getAttribute('points').split(' ').length;
  assert.equal(pg.text('#g-info'), '0 passos');
  pg.key(pg.document.body, 'ArrowUp');
  assert.deepEqual(position(pg), [0, 0]);
  const { maze } = ACTIVITIES.labirinto.generate({ s: 'abc', nivel: 'facil' });
  const [l, c] = maze.solution[1];
  const [forth, back] = l ? ['s', 'w'] : ['d', 'a'];
  const ev = pg.key(pg.document.body, forth);
  assert.equal(ev.defaultPrevented, true);
  assert.notDeepEqual(position(pg), [0, 0]);
  const far = trail();
  pg.key(pg.document.body, back);
  assert.ok(trail() < far);
  assert.ok(c || l);
  assert.equal(pg.key(pg.document.body, 'x').defaultPrevented, false);
  const where = position(pg);
  pg.key('#game-options select', forth);
  assert.deepEqual(position(pg), where, 'an arrow inside the form does not move the ball');
  pg.event('.dpad', 'click');
  assert.deepEqual(position(pg), where);
});

test('maze: dragging the finger along the path leads to the star', async () => {
  const pg = await play('labirinto', 'nivel=facil&s=arr');
  const { maze } = ACTIVITIES.labirinto.generate({ s: 'arr', nivel: 'facil' });
  const W = maze.columns * 10 + 6,
    H = maze.rows * 10 + 6;
  const svg = pg.$('#stage svg');
  pg.setSize(svg, W, H);
  const at = (type, [l, c]) => pg.pointer(svg, type, c * 10 + 8, l * 10 + 8);
  at('pointermove', maze.solution[1]);
  assert.deepEqual(position(pg), [0, 0], 'without touching the finger down, nothing moves');
  at('pointerdown', [0, 0]);
  at('pointermove', [maze.rows - 1, maze.columns - 1]);
  assert.equal(isOver(pg), false, 'does not go through a wall by jumping to the end');
  at('pointercancel', [0, 0]);
  await pg.click('#g-restart');
  const svg2 = pg.$('#stage svg');
  pg.setSize(svg2, W, H);
  const at2 = (type, [l, c]) => pg.pointer(svg2, type, c * 10 + 8, l * 10 + 8);
  at2('pointerdown', [0, 0]);
  at2('pointermove', maze.solution[1]);
  assert.equal(pg.text('#g-info'), '1 passo');
  for (const p of maze.solution.slice(2)) at2('pointermove', p);
  at2('pointerup', maze.solution.at(-1));
  assert.match(
    pg.text('#end-text'),
    new RegExp(`em ${maze.solution.length - 1} passos \\(o caminho mais curto tem ${maze.solution.length - 1}\\)`)
  );
  const steps = pg.text('#g-info');
  pg.key(pg.document.body, 'ArrowUp');
  assert.notEqual(steps, '0 passos');
});

test('maze: a diagonal drag goes around the wall through the open side', async () => {
  // Maze in which the only way out of the first cell is down
  let s = 0;
  while (ACTIVITIES.labirinto.generate({ s: `d${s}`, nivel: 'facil' }).maze.cells[0][0] !== 4) s++;
  const { maze } = ACTIVITIES.labirinto.generate({ s: `d${s}`, nivel: 'facil' });
  const pg = await play('labirinto', `nivel=facil&s=d${s}`);
  const svg = pg.$('#stage svg');
  pg.setSize(svg, maze.columns * 10 + 6, maze.rows * 10 + 6);
  pg.pointer(svg, 'pointerdown', 8, 8);
  pg.pointer(svg, 'pointermove', 38, 18);
  assert.ok(position(pg)[0] >= 1, 'went down, because there is a wall to the right');
});

// ---------------------------------------------------------------- word search
const wordSearchOf = (op, data) =>
  ACTIVITIES['caca-palavras'].generate({ ...ACTIVITIES['caca-palavras'].defaults, ...op }, { theme: data }).game;
const tap = (pg, [l, c]) => {
  const x = c * 10 + 5,
    y = l * 10 + 5;
  pg.pointer('#wsg-board', 'pointerdown', x, y);
  pg.pointer('#wsg-board', 'pointerup', x, y);
};
const drag = (pg, [l0, c0], [l1, c1]) => {
  pg.pointer('#wsg-board', 'pointerdown', c0 * 10 + 5, l0 * 10 + 5);
  pg.pointer('#wsg-board', 'pointermove', c1 * 10 + 5, l1 * 10 + 5);
  pg.pointer('#wsg-board', 'pointerup', c1 * 10 + 5, l1 * 10 + 5);
};
const ends = p => {
  const cell = wordCells(p);
  return [cell[0], cell.at(-1)];
};

test('word search: finding them all by dragging, tapping and backwards ends the game', async () => {
  const pg = await play('caca-palavras', 'tema=animais&nivel=dificil&tam=p&s=abc');
  const game = wordSearchOf({ s: 'abc', nivel: 'dificil', tam: 'p' }, theme('animais'));
  pg.setSize('.wsg-grid', game.columns * 10, game.rows * 10);
  assert.equal(pg.text('#g-info'), `0 de ${game.words.length} palavras`);
  assert.equal(
    pg
      .$$('.wsg-grid button')
      .map(b => b.textContent)
      .join(''),
    game.grid.flat().join('')
  );
  game.words.forEach((p, i) => {
    const [a, b] = ends(p);
    if (i % 3 === 0) drag(pg, a, b);
    else if (i % 3 === 1) {
      tap(pg, b);
      tap(pg, a);
    } else drag(pg, b, a);
    assert.equal(pg.$$('.wsg-list .found').length, i + 1, p.text);
  });
  assert.equal(pg.$$('#wsg-found line').length, game.words.length);
  assert.match(pg.text('#end-text'), new RegExp(`Você encontrou as ${game.words.length} palavras`));
});

test('word search: wrong selection, repeated tap, right button and cancelling mark nothing', async () => {
  const pg = await play('caca-palavras', 'tema=animais&nivel=facil&tam=p&s=abc');
  const game = wordSearchOf({ s: 'abc', nivel: 'facil', tam: 'p' }, theme('animais'));
  pg.setSize('.wsg-grid', game.columns * 10, game.rows * 10);
  const [a, b] = ends(game.words[0]);
  const Q = '#wsg-board';
  drag(pg, [0, 0], [1, 0]);
  tap(pg, a);
  assert.ok(pg.$('.anchor'));
  tap(pg, a);
  assert.equal(pg.$('.anchor'), null);
  pg.pointer(Q, 'pointerdown', a[1] * 10 + 5, a[0] * 10 + 5, { button: 2 });
  pg.pointer(Q, 'pointermove', b[1] * 10 + 5, b[0] * 10 + 5);
  pg.pointer(Q, 'pointerup', b[1] * 10 + 5, b[0] * 10 + 5);
  pg.pointer(Q, 'pointerdown', a[1] * 10 + 5, a[0] * 10 + 5);
  pg.pointer(Q, 'pointermove', b[1] * 10 + 5, b[0] * 10 + 5);
  assert.equal(pg.$('#wsg-preview').getAttribute('visibility'), 'visible');
  pg.pointer(Q, 'pointermove', a[1] * 10 + 5, a[0] * 10 + 5);
  pg.pointer(Q, 'pointercancel', 0, 0);
  assert.equal(pg.$('#wsg-preview').getAttribute('visibility'), 'hidden');
  assert.equal(pg.$$('.found').length, 0);
  // Crooked drag: the preview adjusts to the nearest valid direction and does not leave the board
  pg.pointer(Q, 'pointerdown', 5, 25);
  pg.pointer(Q, 'pointermove', 95, 1000);
  const v = n => Number(pg.$('#wsg-preview').getAttribute(n));
  assert.ok(v('x2') === v('x1') || Math.abs(v('x2') - v('x1')) === Math.abs(v('y2') - v('y1')));
  assert.ok(v('y2') <= game.rows && v('x2') <= game.columns);
  pg.pointer(Q, 'pointercancel', 0, 0);
  pg.pointer(Q, 'pointerdown', 5, 25);
  pg.pointer(Q, 'pointermove', 95, -40);
  assert.ok(v('y2') >= 0);
  pg.pointer(Q, 'pointerup', 5, 25);
  assert.ok(pg.$('.anchor'), 'going back to the start counts as a tap');
});

test('word search: it can be played with the keyboard alone', async () => {
  const pg = await play('caca-palavras', 'nivel=facil&tam=p&s=abc&lista=bola,casa,dado,vaca');
  assert.equal(pg.text('.game-title'), 'Lista personalizada');
  assert.deepEqual(pg.requests, []);
  assert.match(pg.$('#g-print').href, /\/caca-palavras\/#s=abc&nivel=facil&tam=p&lista=bola/);
  const game = wordSearchOf({ s: 'abc', nivel: 'facil', tam: 'p', lista: 'bola,casa,dado,vaca' }, null);
  const focused = () => {
    const b = pg.$('.wsg-grid [tabindex="0"]');
    return [Number(b.dataset.l), Number(b.dataset.c)];
  };
  const key = k => pg.key('.wsg-grid [tabindex="0"]', k);
  const goTo = ([l, c]) => {
    while (focused()[0] !== l) key(focused()[0] < l ? 'ArrowDown' : 'ArrowUp');
    while (focused()[1] !== c) key(focused()[1] < c ? 'ArrowRight' : 'ArrowLeft');
  };
  key('ArrowUp');
  key('ArrowLeft');
  assert.deepEqual(focused(), [0, 0]);
  assert.equal(key('a').defaultPrevented, false);
  pg.key('.wsg-grid', 'Enter');
  for (const p of game.words) {
    const [a, b] = ends(p);
    goTo(a);
    key('Enter');
    goTo(b);
    key(' ');
  }
  assert.ok(isOver(pg));
});

test('daily challenge of the word search and the crossword: same theme for everyone on the same day', async () => {
  const title = async (game, now) => (await play(game, '', { now })).text('.game-title');
  for (const game of ['caca-palavras', 'cruzadinha']) {
    const days = [];
    for (const d of ['2026-12-28', '2026-12-29', '2026-12-30']) days.push(await title(game, `${d}T08:00:00`));
    assert.equal(await title(game, '2026-12-28T22:00:00'), days[0]);
    assert.ok(new Set(days).size > 1);
  }
});

// ---------------------------------------------------------------- crossword
const crosswordOf = (op, data) =>
  ACTIVITIES.cruzadinha.generate({ ...ACTIVITIES.cruzadinha.defaults, ...op }, { theme: data }).crossword;
const CZ = 'tema=animais&q=6&s=abc';
const crossword = crosswordOf({ s: 'abc', q: '6' }, theme('animais'));
const entry = (pg, l, c) => pg.$(`[data-k="${l},${c}"] input`);
const cellsOf = (p, h) => Array.from({ length: p.size }, (_, i) => [p.l + (h ? 0 : i), p.c + (h ? i : 0)]);
const words = [
  ...crossword.across.map(p => ({ ...p, h: true, cells: cellsOf(p, true) })),
  ...crossword.down.map(p => ({ ...p, h: false, cells: cellsOf(p, false) })),
];
const clueButton = p => `.cwg-lists [data-id="${p.h ? 'h' : 'v'}${p.number}"]`;

test('crossword: tap the clue and type; the cursor moves by itself until complete', async () => {
  const pg = await play('cruzadinha', CZ);
  assert.equal(pg.text('#g-info'), `0 de ${words.length} palavras`);
  for (const p of words) {
    await pg.click(clueButton(p));
    if (isOver(pg)) break;
    assert.equal(pg.text('#cwg-clue'), `${p.number} ${p.h ? 'horizontal' : 'vertical'}: ${p.clue} (${p.size} letras)`);
    for (const [i, [l, c]] of p.cells.entries()) {
      entry(pg, l, c).focus();
      await pg.type(entry(pg, l, c), p.key[i].toLowerCase());
      if (i < p.size - 1) assert.equal(pg.document.activeElement, entry(pg, ...p.cells[i + 1]));
    }
    assert.ok(pg.$(clueButton(p)).classList.contains('done'));
  }
  assert.match(pg.text('#end-text'), new RegExp(`Cruzadinha completa, com ${words.length} palavras`));
  await pg.click(clueButton(words[0]));
  assert.equal(
    pg.document.activeElement,
    entry(pg, ...words[0].cells[0]),
    'complete word: goes back to the first letter'
  );
  await pg.click('#cwg-letter');
  assert.ok(isOver(pg));
});

test('crossword: check colors right and wrong, reveal corrects, accent and number are handled', async () => {
  const pg = await play('cruzadinha', CZ);
  const p = words[0];
  const [a, b] = p.cells.map(x => entry(pg, ...x));
  await pg.click(clueButton(p));
  await pg.type(a, 'á');
  assert.equal(a.value, 'A');
  await pg.type(a, '7');
  assert.equal(a.value, '');
  await pg.type(a, p.key[0]);
  await pg.type(b, p.key[1] === 'Z' ? 'X' : 'Z');
  await pg.click('#cwg-check');
  assert.ok(a.parentElement.classList.contains('correct') && b.parentElement.classList.contains('wrong'));
  await pg.click('#cwg-letter');
  assert.equal(b.value, p.key[1]);
  assert.equal(b.parentElement.classList.contains('wrong'), false);
  const without = await play('cruzadinha', CZ);
  await without.click('#cwg-letter');
  assert.equal(
    without.$$('.cwg-cell input').filter(i => i.value).length,
    1,
    'with no word chosen, reveals the first cell'
  );
});

test('crossword: a second tap on the crossing changes the direction; keys move and erase', async () => {
  const pg = await play('cruzadinha', CZ);
  const h = words.find(p => p.h),
    key = x => x.join();
  const v = words.find(p => !p.h && p.cells.some(x => h.cells.map(key).includes(key(x))));
  const crossing = h.cells.find(x => v.cells.map(key).includes(key(x)));
  const el = entry(pg, ...crossing);
  const first = entry(pg, ...h.cells[0]);
  assert.equal(pg.key(first, 'ArrowRight').defaultPrevented, false, 'with no word chosen, the arrows do nothing');
  el.focus();
  await pg.click(el);
  assert.match(pg.text('#cwg-clue'), / horizontal: /);
  await pg.click(el);
  assert.match(pg.text('#cwg-clue'), / vertical: /);
  const onlyOne = h.cells.find(x => !words.some(p => !p.h && p.cells.map(key).includes(key(x))));
  entry(pg, ...onlyOne).focus();
  await pg.click(entry(pg, ...onlyOne));
  await pg.click(entry(pg, ...onlyOne));
  assert.match(pg.text('#cwg-clue'), / horizontal: /);
  const onlyVertical = v.cells.find(x => !words.some(p => p.h && p.cells.map(key).includes(key(x))));
  entry(pg, ...onlyVertical).focus();
  assert.match(pg.text('#cwg-clue'), / vertical: /);

  await pg.click(clueButton(h));
  first.focus();
  assert.equal(pg.key(first, 'ArrowRight').defaultPrevented, true);
  const second = entry(pg, ...h.cells[1]);
  assert.equal(pg.document.activeElement, second);
  pg.key(second, 'ArrowLeft');
  assert.equal(pg.document.activeElement, first);
  pg.key(first, 'ArrowLeft');
  assert.equal(pg.document.activeElement, first, 'outside the diagram it does not move');
  assert.equal(pg.key(first, 'q').defaultPrevented, false);
  pg.key(first, 'Backspace');
  assert.equal(pg.document.activeElement, first);
  await pg.type(first, 'A');
  assert.equal(pg.document.activeElement, second);
  pg.key(second, 'Backspace');
  assert.equal(first.value, '', 'erasing in an empty cell clears the previous one');
  assert.equal(pg.document.activeElement, first);
  el.focus();
  const [l, c] = crossing;
  const below = v.cells.find(x => x[0] === l + 1);
  const move = below ? ['ArrowDown', below] : ['ArrowUp', [l - 1, c]];
  pg.key(el, move[0]);
  assert.equal(pg.document.activeElement, entry(pg, ...move[1]));
  pg.event('.cwg-lists', 'click');
});

test('crossword with own list: a malicious clue appears as text and there is no network request', async () => {
  const list = 'gato = <img src=x onerror=alert(1)>\npato = nada\nrato = roe\ntatu = cava';
  const pg = await play('cruzadinha', new URLSearchParams({ s: 'abc', q: '6', lista: list }).toString());
  assert.equal(pg.text('.game-title'), 'Lista personalizada');
  assert.equal(pg.$('#stage img'), null);
  assert.match(pg.text('.cwg-lists'), /<img src=x/);
  assert.deepEqual(pg.requests, []);
  assert.match(pg.$('#g-print').href, /\/cruzadinha\/#s=abc&q=6&lista=/);
});

// ---------------------------------------------------------------- times tables
const sum = pg => pg.text('#ttg-sum').split(' × ').map(Number);
const answer = async (pg, value, withKeyboard) => {
  for (const d of String(value))
    if (withKeyboard) pg.key(pg.document.body, d);
    else await pg.click(`.keypad [data-v="${d}"]`);
};
const answerAll = async (pg, beforeLast = async () => {}) => {
  for (let i = 0; i < 20; i++) {
    if (i === 19) await beforeLast();
    const [a, b] = sum(pg);
    await answer(pg, a * b, i % 2);
    await pg.advance(280);
  }
};

test('times tables: twenty right answers end the drill and set the record; a slower one does not beat it', async () => {
  const key = 'imprimeai:tabuada:record:7';
  const pg = await play('tabuada', 'tab=7&s=abc');
  assert.equal(pg.text('.game-title'), 'Tabuada do 7: 20 perguntas');
  assert.equal(pg.text('#g-info'), 'Pergunta 1 de 20');
  await answerAll(pg);
  assert.match(pg.text('#end-text'), /20 de 20 certas\. Novo recorde neste aparelho!/);
  assert.ok(pg.stored(key) > 0);
  await pg.click('.keypad [data-v="1"]');
  assert.equal(pg.text('#ttg-answer'), '', 'after the end the keyboard does nothing');
  const slow = await play('tabuada', 'tab=7&s=abc', { stored: { [key]: '2' } });
  await answerAll(slow, () => slow.advance(90000));
  assert.match(slow.text('#end-text'), /Seu recorde: 00:02\./);
  assert.equal(slow.stored(key), 2);
  for (const garbage of ['"<b>"', '-5', '1e999', '99999999']) {
    const other = await play('tabuada', 'tab=7&s=abc', { stored: { [key]: garbage } });
    await answerAll(other);
    assert.match(other.text('#end-text'), /Novo recorde/, garbage);
  }
});

test('times tables: a mistake shows the right sum and goes into the review at the end', async () => {
  const pg = await play('tabuada', 'tab=2,3&s=abc');
  assert.equal(pg.text('.game-title'), 'Tabuadas do 2, 3: 20 perguntas');
  const [a, b] = sum(pg);
  const wrong = String(a * b).replace(/\d/g, d => (d === '9' ? '8' : '9'));
  await answer(pg, wrong);
  assert.equal(pg.text('#ttg-feedback'), `${a} × ${b} = ${a * b}`);
  await answer(pg, 1);
  assert.equal(pg.text('#ttg-answer'), wrong, 'while it shows the correction, it does not accept another answer');
  await pg.advance(1500);
  for (let i = 1; i < 20; i++) {
    const [x, y] = sum(pg);
    await answer(pg, x * y);
    await pg.advance(280);
  }
  assert.match(pg.text('#end-text'), /19 de 20 certas\. Revise as contas/);
  assert.deepEqual(
    pg.$$('#ttg-errors li').map(li => li.textContent),
    [`${a} × ${b} = ${a * b}`]
  );
  assert.equal(pg.window.localStorage.getItem('imprimeai:tabuada:record:2,3'), null);
});

test('times tables: erase, OK, Enter and keys in form fields', async () => {
  const pg = await play('tabuada', 'tab=10&s=abc');
  const body = pg.document.body;
  while (sum(pg)[1] === 1) await pg.goTo(`tab=10&s=x${Math.random().toString(36).slice(2, 6)}`);
  pg.key(body, 'Enter');
  assert.equal(pg.text('#ttg-feedback'), '', 'without a number, OK does nothing');
  pg.key(body, '5');
  assert.equal(pg.text('#ttg-answer'), '5');
  pg.key(body, 'Backspace');
  assert.equal(pg.text('#ttg-answer'), '');
  pg.key(body, 'x');
  assert.equal(pg.text('#ttg-answer'), '');
  const check = pg.$('.ttg-tables input');
  pg.key(check, '5');
  assert.equal(pg.text('#ttg-answer'), '5', 'with the focus on the checkbox it is still possible to type');
  await pg.click('.keypad [data-v=erase]');
  check.type = 'text';
  pg.key(check, '5');
  assert.equal(pg.text('#ttg-answer'), '');
  pg.event('.keypad', 'click');
  await pg.click('.keypad [data-v="5"]');
  await pg.click('.keypad [data-v=ok]');
  assert.match(pg.$('#ttg-feedback').className, /wrong-answer/);
});

test('times tables: choosing the tables of the drill; unchecking all keeps the game; an invalid list uses 2 to 9', async () => {
  const pg = await play('tabuada', 'tab=5&s=abc');
  const boxes = () => pg.$$('.ttg-tables input');
  boxes()[4].checked = false;
  pg.event(boxes()[4], 'change');
  await pg.settle();
  assert.equal(pg.hash().tab, '5');
  boxes()[4].checked = true;
  boxes()[6].checked = true;
  pg.event(boxes()[6], 'change');
  await pg.settle();
  assert.equal(pg.hash().tab, '5,7');
  assert.equal(pg.text('.game-title'), 'Tabuadas do 5, 7: 20 perguntas');
  await pg.goTo('tab=99,0&s=abc');
  assert.equal(pg.text('.game-title'), 'Tabuadas do 2 ao 9: 20 perguntas');
  await pg.goTo('tab=2,3,4,5,6,7,8,10&s=abc');
  assert.equal(pg.text('.game-title'), 'Tabuadas do 2, 3, 4, 5, 6, 7, 8, 10: 20 perguntas');
  await pg.click('#g-new');
  assert.equal(pg.hash().tab, '2,3,4,5,6,7,8,10', 'a new game keeps the tables');
  await pg.click('[data-mode=daily]');
  assert.equal(pg.$('.ttg-tables'), null, 'in the daily challenge there is no choice');
});

test('site without basePath: "Novo jogo" in the daily challenge opens the free game with the default tables', async () => {
  const root = buildSite('jogos-raiz', { config: { baseUrl: 'https://exemplo.test', basePath: '' } });
  const pg = await (await open(root, '/jogar/tabuada/')).importModule('game-times-tables.js');
  await pg.click('#g-new');
  assert.equal(pg.hash().tab, '2,3,4,5,6,7,8,9');
  assert.equal(pg.$('[data-mode=free]').getAttribute('aria-pressed'), 'true');
  const maze = await (await open(root, '/jogar/labirinto/')).importModule('game-maze.js');
  assert.match(maze.$('#g-print').getAttribute('href'), /^\/labirinto\/#s=/);
  const sheet = await (await open(root, '/sudoku/')).importModule('workshop.js');
  assert.match(sheet.$('#btn-play').getAttribute('href'), /^\/jogar\/sudoku\/#s=/);
});

test('times tables: restarting right after the last answer does not end the new drill', async () => {
  const pg = await play('tabuada', 'tab=7&s=abc');
  for (let i = 0; i < 20; i++) {
    const [a, b] = sum(pg);
    await answer(pg, a * b);
    if (i < 19) await pg.advance(280);
  }
  await pg.click('#g-restart');
  await pg.advance(2000);
  assert.equal(isOver(pg), false);
  assert.equal(pg.text('#g-info'), 'Pergunta 1 de 20');
  pg.key(pg.document.body, '1');
  assert.equal(pg.text('#ttg-answer'), '1', 'the keyboard of the previous drill was turned off');
});
