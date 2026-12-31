// Página de atividade (oficina.js): mudar opções, gerar outra, imprimir, copiar o link e abrir pelo link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { construir } from './apoio/site.mjs';
import { abrir } from './apoio/navegador.mjs';

const site = construir('oficina');
assert.equal(site.codigo, 0, site.texto);
const oficina = async (caminho, op = {}) => (await abrir(site, caminho, op)).importar('oficina.js');

test('ao abrir sem nada no endereço, a folha do HTML fica como veio', async () => {
  const pg = await oficina('/caca-palavras/animais/');
  assert.equal(pg.$('#folhas').innerHTML, (await abrir(site, '/caca-palavras/animais/')).$('#folhas').innerHTML);
  assert.match(
    pg.$('#btn-jogar').getAttribute('href'),
    /^\/imprime-ai\/jogar\/caca-palavras\/#s=[^&]+&tema=animais&nivel=medio&tam=m$/
  );
});

test('mudar uma opção refaz a folha, o endereço e o link do jogo; voltar ao padrão limpa o endereço', async () => {
  const pg = await oficina('/sudoku/');
  await pg.digitar('#op-tam', '4');
  assert.match(pg.texto('.f-titulo'), /Sudoku 4 × 4/);
  assert.deepEqual(pg.hash(), { tam: '4' });
  assert.match(pg.$('#btn-jogar').href, /tam=4/);
  assert.equal(pg.$('#op-tam').value, '4');
  await pg.digitar('#op-tam', '9');
  assert.equal(pg.window.location.hash, '');
});

test('texto digitado espera uma pausa antes de refazer e aparece como texto', async () => {
  const pg = await oficina('/sudoku/');
  await pg.digitar('#op-titulo', 'Prova');
  await pg.digitar('#op-titulo', '<img src=x onerror=alert(1)>');
  assert.doesNotMatch(pg.texto('.f-titulo'), /img/);
  await pg.passar(350);
  assert.equal(pg.texto('.f-titulo'), '<img src=x onerror=alert(1)>');
  assert.equal(pg.$('#folhas img'), null);
  assert.equal(pg.hash().titulo, '<img src=x onerror=alert(1)>');
});

test('caça-palavras com lista própria: aviso, sem tema no link do jogo; campo estranho é ignorado', async () => {
  const pg = await oficina('/caca-palavras/animais/');
  await pg.digitar('#op-lista', 'bola,casa,dado,vaca');
  await pg.passar(350);
  assert.equal(pg.$$('.folha:not(.gabarito) .cp-lista li').length, 4);
  assert.match(pg.$('#btn-jogar').href, /lista=bola/);
  const antes = pg.$('#folhas').innerHTML;
  pg.$('#opcoes').insertAdjacentHTML('beforeend', '<input id="sem-nome"><input id="intruso" name="constructor">');
  await pg.digitar('#sem-nome', 'x');
  await pg.digitar('#intruso', 'x');
  await pg.passar(350);
  assert.equal(pg.$('#folhas').innerHTML, antes);
});

test('gerar outra troca o código e a folha; imprimir chama a impressão', async () => {
  const pg = await oficina('/labirinto/');
  const antes = pg.$('#folhas').innerHTML,
    codigo = pg.texto('#codigo');
  await pg.clicar('#btn-outra');
  assert.notEqual(pg.texto('#codigo'), codigo);
  assert.equal(pg.hash().s, pg.texto('#codigo'));
  assert.notEqual(pg.$('#folhas').innerHTML, antes);
  await pg.clicar('#btn-imprimir');
  assert.equal(pg.impressoes, 1);
});

test('o link copiado reabre exatamente a mesma folha', async () => {
  const pg = await oficina('/cruzadinha/animais/');
  await pg.clicar('#btn-outra');
  await pg.clicar('#btn-link');
  assert.equal(pg.texto('#btn-link'), 'Link copiado!');
  const folha = pg.$('#folhas').innerHTML;
  const outra = await oficina('/cruzadinha/animais/', { hash: pg.copiados[0].split('#')[1] });
  assert.equal(outra.$('#folhas').innerHTML, folha);
});

test('o botão de copiar volta ao texto que tinha, e avisa quando não consegue copiar', async () => {
  const pg = await oficina('/continhas/', { copiar: 'nao' });
  assert.equal(pg.$('#btn-jogar'), null, 'continhas não têm jogo');
  const rotulo = pg.texto('#btn-link');
  await pg.clicar('#btn-link');
  assert.equal(pg.texto('#btn-link'), 'Copie o endereço do navegador');
  await pg.passar(2500);
  assert.equal(pg.texto('#btn-link'), rotulo);
});

test('mudar o # com a página aberta refaz a folha; valores hostis caem no padrão', async () => {
  const pg = await oficina('/sudoku/');
  await pg.irPara('tam=6&nivel=constructor&s=<script>');
  assert.match(pg.texto('.f-titulo'), /Sudoku 6 × 6: nível fácil/);
  assert.equal(pg.$('#folhas script'), null);
});

test('gabarito: a escolha de não imprimir fica guardada; folha sem gabarito esconde a opção', async () => {
  const pg = await oficina('/tabuada/', { guardado: { 'imprimeai:gabarito': '0' } });
  assert.equal(pg.$('#com-gabarito').checked, false);
  assert.ok(pg.document.body.classList.contains('sem-gabarito'));
  pg.$('#com-gabarito').checked = true;
  pg.evento('#com-gabarito', 'change');
  assert.equal(pg.window.localStorage.getItem('imprimeai:gabarito'), '1');
  assert.equal(pg.document.body.classList.contains('sem-gabarito'), false);
  await pg.digitar('#op-modo', 'tabela');
  assert.equal(pg.$('#com-gabarito').closest('.marcar').hidden, true);
  assert.equal(pg.$('.rotulo-gabarito'), null);
  const bloqueado = await oficina('/tabuada/', { semArmazenamento: true });
  assert.equal(bloqueado.$('#com-gabarito').checked, true);
});

test('erro ao montar aparece no aviso e a folha anterior continua na tela', async () => {
  const pg = await oficina('/cruzadinha/');
  const antes = pg.$('#folhas').innerHTML;
  await pg.digitar('#op-lista', ['a', 'b', 'c', 'd'].map(x => `${x.repeat(16)} = dica`).join('\n'));
  await pg.passar(350);
  assert.match(pg.texto('#aviso-folha'), /Nenhuma palavra coube/);
  assert.equal(pg.$('#folhas').innerHTML, antes);
  await pg.digitar('#op-lista', '');
  await pg.passar(350);
  assert.equal(pg.texto('#aviso-folha'), '');
});

test('formulário não recarrega a página e o botão de opções abre e fecha', async () => {
  const pg = await oficina('/bingo/');
  assert.equal(pg.evento('#opcoes', 'submit').defaultPrevented, true);
  const b = pg.$('#opcoes-toggle');
  await pg.clicar(b);
  assert.equal(b.getAttribute('aria-expanded'), 'true');
  await pg.clicar(b);
  assert.equal(b.getAttribute('aria-expanded'), 'false');
});
