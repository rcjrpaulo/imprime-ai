import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarCruzadinha } from '../src/lib/cruzadinha.js';

const ITENS = [
  ['CACHORRO', 'Late'],
  ['GATO', 'Mia'],
  ['ELEFANTE', 'Tem tromba'],
  ['GIRAFA', 'Pescoço comprido'],
  ['LEÃO', 'Rei da selva'],
  ['MACACO', 'Gosta de banana'],
  ['ZEBRA', 'Listrada'],
  ['TIGRE', 'Felino listrado'],
  ['CAVALO', 'Relincha'],
  ['COELHO', 'Orelhas compridas'],
  ['TARTARUGA', 'Tem casco'],
  ['JACARÉ', 'Réptil de boca grande'],
  ['ARARA', 'Ave colorida'],
  ['BALEIA', 'Maior animal do mar'],
  ['ABELHA', 'Faz mel'],
].map(([palavra, dica]) => ({ palavra, dica }));

function conferir(cz) {
  const lidas = [];
  const letra = (l, c) => (cz.celulas[l] && cz.celulas[l][c] ? cz.celulas[l][c].letra : null);
  for (let l = 0; l < cz.linhas; l++) {
    let seq = '',
      ini = 0;
    for (let c = 0; c <= cz.colunas; c++) {
      const x = letra(l, c);
      if (x) {
        if (!seq) ini = c;
        seq += x;
      } else {
        if (seq.length > 1) lidas.push(`H:${l}:${ini}:${seq}`);
        seq = '';
      }
    }
  }
  for (let c = 0; c < cz.colunas; c++) {
    let seq = '',
      ini = 0;
    for (let l = 0; l <= cz.linhas; l++) {
      const x = letra(l, c);
      if (x) {
        if (!seq) ini = l;
        seq += x;
      } else {
        if (seq.length > 1) lidas.push(`V:${ini}:${c}:${seq}`);
        seq = '';
      }
    }
  }
  const esperadas = [
    ...cz.horizontais.map(h => `H:${h.l}:${h.c}:${h.chave}`),
    ...cz.verticais.map(v => `V:${v.l}:${v.c}:${v.chave}`),
  ];
  assert.deepEqual(
    lidas.sort(),
    esperadas.sort(),
    'toda sequência de letras do diagrama é uma palavra da lista (e vice-versa)'
  );
}

test('diagrama válido: só existem as palavras listadas, todas cruzadas e conectadas', () => {
  for (let s = 0; s < 40; s++) {
    const cz = gerarCruzadinha({ itens: ITENS, semente: `c${s}`, maxPalavras: 12 });
    conferir(cz);
    const total = cz.horizontais.length + cz.verticais.length;
    assert.ok(total >= 8, `poucas palavras encaixadas: ${total}`);
    assert.ok(cz.colunas <= 15);
    // conectividade
    const casas = [];
    for (let l = 0; l < cz.linhas; l++)
      for (let c = 0; c < cz.colunas; c++) if (cz.celulas[l][c]) casas.push(`${l},${c}`);
    const vistos = new Set([casas[0]]);
    const fila = [casas[0]];
    while (fila.length) {
      const [l, c] = fila.pop().split(',').map(Number);
      for (const [dl, dc] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]) {
        const k = `${l + dl},${c + dc}`;
        if (casas.includes(k) && !vistos.has(k)) {
          vistos.add(k);
          fila.push(k);
        }
      }
    }
    assert.equal(vistos.size, casas.length, 'todas as palavras ficam ligadas');
  }
});

test('numeração cresce na ordem de leitura e bate com as casas', () => {
  const cz = gerarCruzadinha({ itens: ITENS, semente: 'num', maxPalavras: 12 });
  let ultimo = 0;
  for (let l = 0; l < cz.linhas; l++)
    for (let c = 0; c < cz.colunas; c++) {
      const cel = cz.celulas[l][c];
      if (cel && cel.numero) {
        assert.equal(cel.numero, ultimo + 1);
        ultimo = cel.numero;
      }
    }
  for (const item of [...cz.horizontais, ...cz.verticais]) {
    assert.equal(cz.celulas[item.l][item.c].numero, item.numero);
    assert.equal(item.tamanho, item.chave.length);
    assert.ok(item.dica.length > 0);
  }
});

test('determinística pela semente; Ç é letra própria e acentos saem', () => {
  const a = gerarCruzadinha({ itens: ITENS, semente: 'x1' }),
    b = gerarCruzadinha({ itens: ITENS, semente: 'x1' });
  assert.deepEqual(a, b);
  const cz = gerarCruzadinha({
    itens: [
      { palavra: 'maçã', dica: 'Fruta' },
      { palavra: 'açaí', dica: 'Fruta roxa' },
      { palavra: 'café', dica: 'Bebida' },
      { palavra: 'faca', dica: 'Corta' },
    ],
    semente: 'ced',
  });
  const chaves = [...cz.horizontais, ...cz.verticais].map(x => x.chave);
  assert.ok(chaves.every(x => /^[A-ZÇ]+$/.test(x)));
  assert.ok(chaves.includes('MAÇA') || cz.fora.includes('MAÇÃ'));
});

test('lista vazia ou sem dica não quebra', () => {
  const cz = gerarCruzadinha({ itens: [{ palavra: 'GATO', dica: '' }], semente: 'v' });
  assert.equal(cz.linhas, 0);
});
