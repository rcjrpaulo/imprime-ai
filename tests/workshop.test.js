// Activity page (workshop.js): changing options, generating another, printing, copying the link and opening
// through the link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSite } from './support/site.mjs';
import { open } from './support/browser.mjs';

const site = buildSite('oficina');
assert.equal(site.code, 0, site.text);
const workshop = async (path, op = {}) => (await open(site, path, op)).importModule('workshop.js');

test('when opening with nothing in the address, the sheet of the HTML stays as it came', async () => {
  const pg = await workshop('/caca-palavras/animais/');
  assert.equal(pg.$('#sheets').innerHTML, (await open(site, '/caca-palavras/animais/')).$('#sheets').innerHTML);
  assert.match(
    pg.$('#btn-play').getAttribute('href'),
    /^\/imprime-ai\/jogar\/caca-palavras\/#s=[^&]+&tema=animais&nivel=medio&tam=m$/
  );
});

test('changing an option redraws the sheet, the address and the game link; going back to the default clears the address', async () => {
  const pg = await workshop('/sudoku/');
  await pg.type('#op-tam', '4');
  assert.match(pg.text('.sh-title'), /Sudoku 4 × 4/);
  assert.deepEqual(pg.hash(), { tam: '4' });
  assert.match(pg.$('#btn-play').href, /tam=4/);
  assert.equal(pg.$('#op-tam').value, '4');
  await pg.type('#op-tam', '9');
  assert.equal(pg.window.location.hash, '');
});

test('typed text waits for a pause before redrawing and appears as text', async () => {
  const pg = await workshop('/sudoku/');
  await pg.type('#op-titulo', 'Prova');
  await pg.type('#op-titulo', '<img src=x onerror=alert(1)>');
  assert.doesNotMatch(pg.text('.sh-title'), /img/);
  await pg.advance(350);
  assert.equal(pg.text('.sh-title'), '<img src=x onerror=alert(1)>');
  assert.equal(pg.$('#sheets img'), null);
  assert.equal(pg.hash().titulo, '<img src=x onerror=alert(1)>');
});

test('word search with own list: notice, no theme in the game link; a strange field is ignored', async () => {
  const pg = await workshop('/caca-palavras/animais/');
  await pg.type('#op-lista', 'bola,casa,dado,vaca');
  await pg.advance(350);
  assert.equal(pg.$$('.sheet:not(.answer-key) .ws-list li').length, 4);
  assert.match(pg.$('#btn-play').href, /lista=bola/);
  const before = pg.$('#sheets').innerHTML;
  pg.$('#options').insertAdjacentHTML('beforeend', '<input id="no-name"><input id="intruder" name="constructor">');
  await pg.type('#no-name', 'x');
  await pg.type('#intruder', 'x');
  await pg.advance(350);
  assert.equal(pg.$('#sheets').innerHTML, before);
});

test('generate another changes the code and the sheet; print calls the printing', async () => {
  const pg = await workshop('/labirinto/');
  const before = pg.$('#sheets').innerHTML,
    code = pg.text('#sheet-code');
  await pg.click('#btn-another');
  assert.notEqual(pg.text('#sheet-code'), code);
  assert.equal(pg.hash().s, pg.text('#sheet-code'));
  assert.notEqual(pg.$('#sheets').innerHTML, before);
  await pg.click('#btn-print');
  assert.equal(pg.prints, 1);
});

test('the copied link reopens exactly the same sheet', async () => {
  const pg = await workshop('/cruzadinha/animais/');
  await pg.click('#btn-another');
  await pg.click('#btn-link');
  assert.equal(pg.text('#btn-link'), 'Link copiado!');
  const sheet = pg.$('#sheets').innerHTML;
  const other = await workshop('/cruzadinha/animais/', { hash: pg.copied[0].split('#')[1] });
  assert.equal(other.$('#sheets').innerHTML, sheet);
});

test('the copy button goes back to the text it had, and warns when it cannot copy', async () => {
  const pg = await workshop('/continhas/', { copy: 'no' });
  assert.equal(pg.$('#btn-play'), null, 'arithmetic has no game');
  const label = pg.text('#btn-link');
  await pg.click('#btn-link');
  assert.equal(pg.text('#btn-link'), 'Copie o endereço do navegador');
  await pg.advance(2500);
  assert.equal(pg.text('#btn-link'), label);
});

test('changing the # with the page open redraws the sheet; hostile values fall back to the default', async () => {
  const pg = await workshop('/sudoku/');
  await pg.goTo('tam=6&nivel=constructor&s=<script>');
  assert.match(pg.text('.sh-title'), /Sudoku 6 × 6: nível fácil/);
  assert.equal(pg.$('#sheets script'), null);
});

test('answer key: the choice of not printing it is stored; a sheet without an answer key hides the option', async () => {
  const pg = await workshop('/tabuada/', { stored: { 'imprimeai:answer-key': '0' } });
  assert.equal(pg.$('#with-answer-key').checked, false);
  assert.ok(pg.document.body.classList.contains('no-answer-key'));
  pg.$('#with-answer-key').checked = true;
  pg.event('#with-answer-key', 'change');
  assert.equal(pg.window.localStorage.getItem('imprimeai:answer-key'), '1');
  assert.equal(pg.document.body.classList.contains('no-answer-key'), false);
  await pg.type('#op-modo', 'tabela');
  assert.equal(pg.$('#with-answer-key').closest('.check').hidden, true);
  assert.equal(pg.$('.answer-key-label'), null);
  const blocked = await workshop('/tabuada/', { noStorage: true });
  assert.equal(blocked.$('#with-answer-key').checked, true);
});

test('an error while rendering appears in the notice and the previous sheet stays on the screen', async () => {
  const pg = await workshop('/cruzadinha/');
  const before = pg.$('#sheets').innerHTML;
  await pg.type('#op-lista', ['a', 'b', 'c', 'd'].map(x => `${x.repeat(16)} = dica`).join('\n'));
  await pg.advance(350);
  assert.match(pg.text('#sheet-notice'), /Nenhuma palavra coube/);
  assert.equal(pg.$('#sheets').innerHTML, before);
  await pg.type('#op-lista', '');
  await pg.advance(350);
  assert.equal(pg.text('#sheet-notice'), '');
});

test('the form does not reload the page and the options button opens and closes', async () => {
  const pg = await workshop('/bingo/');
  assert.equal(pg.event('#options', 'submit').defaultPrevented, true);
  const b = pg.$('#options-toggle');
  await pg.click(b);
  assert.equal(b.getAttribute('aria-expanded'), 'true');
  await pg.click(b);
  assert.equal(b.getAttribute('aria-expanded'), 'false');
});
