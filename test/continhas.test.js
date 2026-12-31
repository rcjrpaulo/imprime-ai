import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gerarContinhas,
  gerarTabuada,
  temReagrupamento,
  calcular,
  NIVEIS,
  ANOS,
  sortearFato,
} from '../src/lib/continhas.js';
import { criarRng } from '../src/lib/rng.js';

test('reagrupamento: casos conhecidos', () => {
  assert.equal(temReagrupamento('adicao', 23, 45), false);
  assert.equal(temReagrupamento('adicao', 27, 45), true);
  assert.equal(temReagrupamento('adicao', 190, 20), true);
  assert.equal(temReagrupamento('adicao', 999, 1), true);
  assert.equal(temReagrupamento('subtracao', 58, 23), false);
  assert.equal(temReagrupamento('subtracao', 52, 28), true);
  assert.equal(temReagrupamento('subtracao', 100, 1), true);
  assert.equal(temReagrupamento('subtracao', 345, 123), false);
  assert.equal(temReagrupamento('subtracao', 47, 27), false, 'algarismos iguais: 7 - 7 não pede emprestado');
});

test('resultados corretos e dentro das faixas de cada nível', () => {
  for (const op of Object.keys(NIVEIS)) {
    for (const nivel of [1, 2, 3, 4, 5]) {
      const contas = gerarContinhas({ mistura: [[op, nivel]], quantidade: 30, semente: `n${nivel}` });
      assert.equal(contas.length, 30);
      for (const c of contas) {
        assert.ok(Number.isInteger(c.a) && Number.isInteger(c.b) && c.a >= 0 && c.b > 0);
        if (op === 'adicao') assert.equal(c.resultado, c.a + c.b);
        if (op === 'subtracao') {
          assert.equal(c.resultado, c.a - c.b);
          assert.ok(c.resultado >= 0, 'sem resultado negativo');
        }
        if (op === 'multiplicacao') assert.equal(c.resultado, c.a * c.b);
        if (op === 'divisao') {
          assert.equal(c.resultado * c.b + c.resto, c.a);
          assert.ok(c.resto >= 0 && c.resto < c.b);
        }
      }
      if (op === 'adicao' && nivel === 1) assert.ok(contas.every(c => c.resultado <= 10));
      if (op === 'adicao' && nivel === 2) assert.ok(contas.every(c => c.resultado > 10 && c.resultado <= 20));
      if (op === 'subtracao' && nivel === 2) assert.ok(contas.every(c => c.a <= 20));
      if (op === 'divisao' && nivel <= 3)
        assert.ok(
          contas.every(c => c.resto === 0),
          'divisão exata'
        );
      if (op === 'divisao' && nivel === 4)
        assert.ok(
          contas.every(c => c.resto > 0),
          'divisão com resto'
        );
      if (op === 'multiplicacao' && nivel === 1) assert.ok(contas.every(c => [2, 5, 10].includes(c.a)));
    }
  }
});

test('filtro de reagrupamento funciona para adição e subtração', () => {
  for (const op of ['adicao', 'subtracao'])
    for (const nivel of [3, 4, 5]) {
      const com = gerarContinhas({ mistura: [[op, nivel]], reagrupamento: 'com', quantidade: 24, semente: 'r' });
      const sem = gerarContinhas({ mistura: [[op, nivel]], reagrupamento: 'sem', quantidade: 24, semente: 'r' });
      assert.ok(
        com.every(c => temReagrupamento(op, c.a, c.b)),
        `${op} ${nivel} com`
      );
      assert.ok(
        sem.every(c => !temReagrupamento(op, c.a, c.b)),
        `${op} ${nivel} sem`
      );
    }
});

test('lacuna esconde um termo e a conta continua certa; mistura por ano alterna operações', () => {
  const contas = gerarContinhas({
    mistura: [
      ['adicao', 2],
      ['subtracao', 2],
    ],
    quantidade: 20,
    lacuna: true,
    semente: 'lac',
  });
  assert.ok(contas.every(c => c.lacuna === 'a' || c.lacuna === 'b'));
  for (const ano of Object.values(ANOS)) {
    const cs = gerarContinhas({ mistura: ano.mistura, quantidade: 12, semente: 'ano' });
    cs.forEach((c, i) => assert.equal(c.op, ano.mistura[i % ano.mistura.length][0]));
  }
  assert.deepEqual(calcular('divisao', 17, 5), { resultado: 3, resto: 2 });
});

test('determinístico e sem contas repetidas quando há variedade', () => {
  const o = { mistura: [['adicao', 3]], quantidade: 20, semente: 'det' };
  assert.deepEqual(gerarContinhas(o), gerarContinhas(o));
  const chaves = gerarContinhas(o).map(c => `${Math.min(c.a, c.b)}+${Math.max(c.a, c.b)}`);
  assert.equal(new Set(chaves).size, 20);
});

test('tabuada: em ordem, embaralhada e sorteio do treino', () => {
  const ordem = gerarTabuada({ tabuadas: [7], modo: 'ordem' });
  assert.deepEqual(
    ordem.map(f => f.resultado),
    [7, 14, 21, 28, 35, 42, 49, 56, 63, 70]
  );
  const emb = gerarTabuada({ tabuadas: [7], modo: 'embaralhada', quantidade: 10, semente: 'e' });
  assert.deepEqual(
    emb.map(f => f.resultado).sort((a, b) => a - b),
    ordem.map(f => f.resultado)
  );
  assert.notDeepEqual(emb, ordem);
  const muitos = gerarTabuada({ tabuadas: [2, 3], modo: 'embaralhada', quantidade: 45, semente: 'e' });
  assert.equal(muitos.length, 45);
  assert.ok(muitos.every(f => f.resultado === f.a * f.b && [2, 3].includes(f.a)));
  const rng = criarRng('treino');
  let ant = null;
  for (let i = 0; i < 200; i++) {
    const f = sortearFato([6, 7, 8], rng, ant);
    assert.ok([6, 7, 8].includes(f.a) && f.b >= 1 && f.b <= 10 && f.resultado === f.a * f.b);
    if (ant) assert.ok(!(ant.a === f.a && ant.b === f.b), 'não repete a pergunta anterior');
    ant = f;
  }
});

test('casos de borda: operação sem reagrupamento, filtro impossível e tabuada inteira', () => {
  assert.equal(temReagrupamento('multiplicacao', 19, 9), false);
  const [conta] = gerarContinhas({ mistura: [['subtracao', 3]], quantidade: 1, semente: 'x' });
  assert.equal(conta.a - conta.b, conta.resultado);
  assert.equal(
    gerarTabuada({ tabuadas: [2, 3], modo: 'embaralhada' }).length,
    20,
    'sem quantidade, todos os fatos entram uma vez'
  );
  // Sorteio viciado que repete sempre a mesma conta: desiste e devolve a primeira da tabuada
  const viciado = { escolher: () => 7, entre: () => 5 };
  assert.deepEqual(sortearFato([7], viciado, { a: 7, b: 5 }), { a: 7, b: 1, resultado: 7 });
});
