// Data stored by the first version of the site (keys and fields in Portuguese) keeps working. The fixture was
// captured in Chrome from a profile used with that version: do not translate it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, ON } from './support/site.mjs';
import { open } from './support/browser.mjs';

const FIRST_VERSION = {
  'imprimeai:consentimento': '{"v":1,"anuncios":false,"estatisticas":true}',
  'imprimeai:gabarito': '0',
  'imprimeai:sequencia:labirinto': '{"ultimo":"2026-12-30","dias":4,"melhor":9}',
  'imprimeai:sequencia:sudoku': '{"ultimo":"2026-12-31","dias":1,"melhor":1}',
  'imprimeai:sudoku:abc:9:facil':
    '[2,8,1,4,9,6,3,7,5,5,6,7,1,2,3,8,4,9,9,4,3,7,8,5,0,1,2,0,3,8,0,0,2,4,0,7,0,0,5,0,3,0,1,0,0,1,0,4,5,0,0,2,3,8,4,5,0,0,7,0,9,8,0,8,7,0,0,0,9,0,0,0,0,1,9,2,0,0,7,6,4]',
  'imprimeai:tabuada:recorde:7': '7.9',
};
const NOW = '2026-12-31T10:00:00';
const GTAG = 'https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345';

const site = buildSite('legacy', { config: ON });
assert.equal(site.code, 0, site.text);
const visit = async (path, script, op = {}) =>
  (await open(site, path, { stored: FIRST_VERSION, now: NOW, ...op })).importModule(script);
const raw = (pg, key) => pg.window.localStorage.getItem(key);

test('privacy choice: it is respected without asking again and goes to the new key', async () => {
  const pg = await visit('/', 'site.js');
  assert.equal(pg.$('#cookies').hidden, true);
  assert.deepEqual(pg.externalScripts(), [GTAG], 'only what had been accepted');
  assert.equal(raw(pg, 'imprimeai:consent'), '{"v":1,"ads":false,"statistics":true}');
  assert.equal(raw(pg, 'imprimeai:consentimento'), null);
  const refused = await visit('/', 'site.js', {
    stored: { 'imprimeai:consentimento': '{"v":1,"anuncios":false,"estatisticas":false}' },
  });
  assert.equal(refused.$('#cookies').hidden, true);
  assert.deepEqual(refused.externalScripts(), []);
});

test('streaks: the pages show them and completing the daily challenge continues them', async () => {
  const pg = await visit('/jogar/', 'site.js');
  assert.equal(pg.text('[data-streak-game="sudoku"]'), 'Feito hoje ✓ · 1 dia seguido');
  assert.equal(pg.text('[data-streak-game="labirinto"]'), 'Sequência de 4 dias: jogue hoje para manter');
  assert.deepEqual(pg.stored('imprimeai:streak:labirinto'), { last: '2026-12-30', days: 4, best: 9 });
  assert.equal(raw(pg, 'imprimeai:sequencia:labirinto'), null);
  const game = await visit('/jogar/labirinto/', 'game-maze.js');
  assert.equal(game.text('#g-streak'), 'Sequência: 4 dias');
});

test('sheet without the answer key, sudoku in progress and record of the times tables', async () => {
  const sheet = await visit('/sudoku/', 'workshop.js');
  assert.equal(sheet.$('#with-answer-key').checked, false);
  assert.equal(raw(sheet, 'imprimeai:answer-key'), '0');
  assert.equal(raw(sheet, 'imprimeai:gabarito'), null);

  const sudoku = await visit('/jogar/sudoku/', 'game-sudoku.js', { hash: 's=abc&tam=9&nivel=facil' });
  assert.equal(
    sudoku
      .$$('.sdg-grid button')
      .map(b => b.textContent || 0)
      .join(),
    JSON.parse(FIRST_VERSION['imprimeai:sudoku:abc:9:facil']).join()
  );

  const drill = await visit('/jogar/tabuada/', 'game-times-tables.js', { hash: 'tab=7&s=abc' });
  for (let i = 0; i < 20; i++) {
    const [a, b] = drill.text('#ttg-sum').split(' × ').map(Number);
    for (const digit of String(a * b)) drill.key(drill.document.body, digit);
    await drill.advance(600);
  }
  assert.match(drill.text('#end-text'), /Seu recorde: 00:07\./);
  assert.equal(raw(drill, 'imprimeai:tabuada:record:7'), '7.9');
  assert.equal(raw(drill, 'imprimeai:tabuada:recorde:7'), null);
});

test('"delete my data" also removes what is still in the old keys', async () => {
  const pg = await visit('/privacidade/', 'site.js', { stored: { ...FIRST_VERSION, 'cdz:x': '1' } });
  await pg.click('[data-delete-data]');
  assert.equal(pg.text('#delete-result'), 'Pronto: 6 itens apagados deste aparelho.');
  assert.deepEqual(Object.keys(pg.window.localStorage), ['cdz:x']);
});

// ---------------------------------------------------------------- the rules, key by key
const module = async stored => {
  const pg = await open(site, '/termos/', { stored, now: NOW });
  return { pg, ...(await import(`../src/client/legacy-data.js?case=${Math.random()}`)) };
};

test('both keys: joins the streaks, keeps the best record and the latest choice; running again changes nothing', async () => {
  const { pg, readStored } = await module({
    ...FIRST_VERSION,
    'imprimeai:consent': '{"v":1,"ads":true,"statistics":true}',
    'imprimeai:answer-key': '1',
    'imprimeai:streak:labirinto': '{"last":"2026-12-31","days":1,"best":2}',
    'imprimeai:streak:sudoku': '{"last":"2026-12-31","days":6,"best":6}',
    'imprimeai:tabuada:record:7': '6.1',
  });
  const expected = {
    'imprimeai:consent': '{"v":1,"ads":false,"statistics":true}',
    'imprimeai:answer-key': '0',
    'imprimeai:streak:labirinto': '{"last":"2026-12-31","days":1,"best":9}',
    'imprimeai:streak:sudoku': '{"last":"2026-12-31","days":6,"best":6}',
    'imprimeai:tabuada:record:7': '6.1',
  };
  for (const round of [1, 2])
    for (const [key, text] of Object.entries(expected)) assert.equal(readStored(key), text, `${key}, round ${round}`);
  assert.deepEqual(
    Object.keys(pg.window.localStorage).sort(),
    [...Object.keys(expected), 'imprimeai:sudoku:abc:9:facil'].sort()
  );
});

test('garbage in the old keys is ignored and garbage in the new one gives way to the old one', async () => {
  const { readStored } = await module({
    'imprimeai:consentimento': '{"v":1,"anuncios":"sim","estatisticas":true}',
    'imprimeai:sequencia:sudoku': '{"ultimo":"<b>","dias":3}',
    'imprimeai:sequencia:labirinto': 'null',
    'imprimeai:gabarito': '{{{',
    'imprimeai:tabuada:recorde:7': '-5',
    'imprimeai:tabuada:recorde:8': '"<b>"',
    'imprimeai:tabuada:recorde:9': '12',
    'imprimeai:tabuada:record:9': '<img>',
  });
  for (const key of [
    'consent',
    'streak:sudoku',
    'streak:labirinto',
    'answer-key',
    'tabuada:record:7',
    'tabuada:record:8',
  ])
    assert.equal(readStored(`imprimeai:${key}`), null, key);
  assert.equal(readStored('imprimeai:tabuada:record:9'), '12');
});

test('device without space: the value is used and the old key stays; blocked storage is the same as empty', async () => {
  const { pg, readStored } = await module(FIRST_VERSION);
  pg.window.Storage.prototype.setItem = () => {
    throw new Error('quota exceeded');
  };
  assert.equal(readStored('imprimeai:streak:labirinto'), '{"last":"2026-12-30","days":4,"best":9}');
  assert.equal(raw(pg, 'imprimeai:sequencia:labirinto'), FIRST_VERSION['imprimeai:sequencia:labirinto']);
  const blocked = await open(site, '/termos/', { noStorage: true });
  assert.ok(blocked);
  assert.equal(readStored('imprimeai:streak:labirinto'), null);
});

test('refusing without space to write the choice does not bring the old acceptance back', async () => {
  const accepted = '{"v":1,"anuncios":true,"estatisticas":true}';
  const pg = await visit('/', 'site.js', { stored: {} });
  pg.window.localStorage.setItem('imprimeai:consentimento', accepted);
  pg.window.Storage.prototype.setItem = () => {
    throw new Error('quota exceeded');
  };
  await pg.click('footer [data-preferences]');
  assert.equal(raw(pg, 'imprimeai:consentimento'), accepted, 'opening the notice loses nothing');
  await pg.click('[data-decline]');
  assert.equal(raw(pg, 'imprimeai:consentimento'), null);
});
