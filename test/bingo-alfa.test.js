import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gerarCartelas75, gerarCartelas, itensBingoTabuada, ordemDeSorteio } from '../src/lib/bingo.js';
import { gerarAlfabetizacao, TIPOS, ehVogal } from '../src/lib/alfabetizacao.js';
import { FIGURAS, figuraSvg } from '../src/lib/figuras.js';

const banco = JSON.parse(readFileSync(new URL('../conteudo/alfabetizacao.json', import.meta.url), 'utf8')).palavras;

test('bingo de 75: colunas nas faixas certas, centro livre, cartelas diferentes', () => {
  const cartelas = gerarCartelas75({ quantidade: 36, semente: 'b' });
  assert.equal(cartelas.length, 36);
  assert.equal(new Set(cartelas.map(c => c.casas.join(','))).size, 36);
  for (const c of cartelas) {
    assert.equal(c.casas.length, 25);
    assert.equal(c.casas[12], null);
    c.casas.forEach((v, i) => {
      if (v === null) return;
      const col = i % 5;
      assert.ok(v >= col * 15 + 1 && v <= col * 15 + 15, `valor ${v} na coluna ${col}`);
    });
    assert.equal(new Set(c.casas.filter(v => v !== null)).size, 24);
  }
  assert.deepEqual(gerarCartelas75({ quantidade: 4, semente: 'k' }), gerarCartelas75({ quantidade: 4, semente: 'k' }));
});

test('cartelas genéricas: itens únicos por cartela, cartelas distintas, erro se faltar item', () => {
  const itens = Array.from({ length: 30 }, (_, i) => i + 1);
  const cs = gerarCartelas({ itens, linhas: 3, colunas: 3, quantidade: 30, ordenar: true, semente: 'g' });
  assert.equal(new Set(cs.map(c => c.casas.join(','))).size, 30);
  for (const c of cs) {
    assert.equal(new Set(c.casas).size, 9);
    assert.deepEqual(
      c.casas,
      c.casas.slice().sort((a, b) => a - b)
    );
  }
  assert.throws(() => gerarCartelas({ itens: [1, 2, 3], linhas: 3, colunas: 3, quantidade: 1, semente: 'x' }));
});

test('bingo de tabuada: cada resultado uma vez, com pergunta correta; sorteio é permutação', () => {
  const itens = itensBingoTabuada([2, 3, 4, 5]);
  assert.equal(new Set(itens.map(x => x.resultado)).size, itens.length);
  for (const it of itens) {
    const [a, b] = it.pergunta.split(' × ').map(Number);
    assert.equal(a * b, it.resultado);
  }
  const ordem = ordemDeSorteio([1, 2, 3, 4, 5, 6], 's');
  assert.deepEqual(ordem.slice().sort(), [1, 2, 3, 4, 5, 6]);
});

test('banco de alfabetização: sílabas formam a palavra e figuras existem', () => {
  const vistas = new Set();
  for (const p of banco) {
    assert.equal(p.silabas.join(''), p.palavra.replace(/-/g, ''), p.palavra);
    assert.ok(!vistas.has(p.palavra), `repetida: ${p.palavra}`);
    vistas.add(p.palavra);
    if (p.figura) assert.ok(FIGURAS[p.figura], `figura inexistente: ${p.figura}`);
    for (const s of p.silabas) assert.ok([...s].some(ehVogal), `sílaba sem vogal em ${p.palavra}: ${s}`);
  }
  assert.ok(banco.filter(p => p.figura).length >= 40);
});

test('exercícios de alfabetização coerentes e determinísticos', () => {
  for (const tipo of Object.keys(TIPOS)) {
    for (let s = 0; s < 10; s++) {
      const ex = gerarAlfabetizacao({ tipo, banco, semente: `a${s}` });
      assert.deepEqual(ex, gerarAlfabetizacao({ tipo, banco, semente: `a${s}` }));
      assert.equal(ex.itens.length, TIPOS[tipo].porFolha);
      assert.equal(new Set(ex.itens.map(i => i.palavra)).size, ex.itens.length);
      for (const it of ex.itens) {
        if (tipo !== 'separar') assert.ok(it.figura, `${tipo} precisa de figura`);
        if (tipo === 'vogais') {
          assert.equal(it.letras.map(x => x.letra).join(''), it.palavra);
          assert.ok(it.letras.some(x => x.oculta) && it.letras.every(x => x.oculta === ehVogal(x.letra)));
        }
        if (tipo === 'silaba') assert.ok(it.falta >= 0 && it.falta < it.silabas.length);
        if (tipo === 'ordenar') {
          assert.deepEqual(it.embaralhadas.slice().sort(), it.silabas.slice().sort());
          assert.notEqual(it.embaralhadas.join(''), it.palavra);
        }
      }
      if (tipo === 'ligue')
        assert.deepEqual(
          ex.ordemFiguras.slice().sort(),
          ex.itens.map((_, i) => i)
        );
    }
  }
});

test('bingo com poucas combinações repete cartela em vez de travar', () => {
  const cartelas = gerarCartelas({ itens: [1, 2, 3], linhas: 1, colunas: 2, quantidade: 5 });
  assert.equal(cartelas.length, 5);
  assert.equal(new Set(cartelas.map(c => c.casas.slice().sort().join())).size, 3, 'só existem três pares possíveis');
});

test('figura desconhecida não desenha nada e tipo desconhecido de exercício usa o texto das vogais', () => {
  assert.equal(figuraSvg('dragao'), '');
  assert.match(figuraSvg('sol'), /^<svg class="figura"/);
  assert.equal(gerarAlfabetizacao({ tipo: 'outro', banco: [], semente: 'a' }).rotulo, TIPOS.vogais.rotulo);
});

test('sílabas embaralhadas: palavra de sílabas iguais não entra em laço', () => {
  const [item] = gerarAlfabetizacao({
    tipo: 'ordenar',
    banco: [{ palavra: 'PAPA', silabas: ['PA', 'PA'], figura: 'sol' }],
    semente: 'a',
  }).itens;
  assert.deepEqual(item.embaralhadas, ['PA', 'PA']);
});
