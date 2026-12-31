import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gerarCacaPalavras,
  contarOcorrencias,
  celulasDaPalavra,
  NIVEIS,
  TAMANHOS,
  escolherPalavras,
} from '../src/lib/caca-palavras.js';
import { criarRng } from '../src/lib/rng.js';
import { PALAVRAS_PROIBIDAS } from '../src/lib/texto.js';

const ANIMAIS = [
  'CACHORRO',
  'GATO',
  'ELEFANTE',
  'GIRAFA',
  'LEÃO',
  'MACACO',
  'ZEBRA',
  'TIGRE',
  'CAVALO',
  'COELHO',
  'TARTARUGA',
  'JACARÉ',
  'ONÇA-PINTADA',
  'ARARA',
  'TUCANO',
  'BALEIA',
  'GOLFINHO',
  'FORMIGA',
  'ABELHA',
  'BORBOLETA',
  'PINTO',
  'BURRO',
];

test('toda palavra da lista está no diagrama, na posição e direção informadas', () => {
  for (const nivel of Object.keys(NIVEIS)) {
    for (const [k, tam] of Object.entries(TAMANHOS)) {
      for (let s = 0; s < 15; s++) {
        const j = gerarCacaPalavras({
          palavras: ANIMAIS,
          linhas: tam.linhas,
          colunas: tam.colunas,
          nivel,
          maxPalavras: tam.palavras,
          semente: `t${s}`,
        });
        assert.ok(
          j.palavras.length >= Math.min(tam.palavras, 8),
          `poucas palavras em ${nivel}/${k}: ${j.palavras.length}`
        );
        for (const p of j.palavras) {
          const lida = celulasDaPalavra(p)
            .map(([l, c]) => j.grade[l][c])
            .join('');
          assert.equal(lida, p.chave);
          assert.ok(
            NIVEIS[nivel].direcoes.some(([dl, dc]) => dl === p.dl && dc === p.dc),
            `direção fora do nível ${nivel}`
          );
        }
        assert.ok(j.grade.every(linha => linha.length === tam.colunas && linha.every(x => /^[A-ZÇ]$/.test(x))));
        assert.equal(j.grade.length, tam.linhas);
      }
    }
  }
});

test('cada palavra aparece uma única vez e não há palavrão acidental', () => {
  for (let s = 0; s < 60; s++) {
    const j = gerarCacaPalavras({
      palavras: ANIMAIS,
      linhas: 15,
      colunas: 15,
      nivel: 'dificil',
      maxPalavras: 16,
      semente: `u${s}`,
    });
    assert.equal(j.limpa, true);
    const chaves = new Set(j.palavras.map(p => p.chave));
    for (const p of j.palavras) assert.equal(contarOcorrencias(j.grade, p.chave), 1, `${p.chave} repetida`);
    for (const ruim of PALAVRAS_PROIBIDAS)
      if (!chaves.has(ruim)) assert.equal(contarOcorrencias(j.grade, ruim), 0, `apareceu ${ruim}`);
  }
});

test('é determinístico pela semente', () => {
  const o = { palavras: ANIMAIS, linhas: 13, colunas: 13, nivel: 'medio', maxPalavras: 12 };
  assert.deepEqual(gerarCacaPalavras({ ...o, semente: 'k3f9az' }), gerarCacaPalavras({ ...o, semente: 'k3f9az' }));
  assert.notDeepEqual(
    gerarCacaPalavras({ ...o, semente: 'k3f9az' }).grade,
    gerarCacaPalavras({ ...o, semente: 'k3f9ay' }).grade
  );
});

test('nível fácil só usa horizontal e vertical, da esquerda para a direita e de cima para baixo', () => {
  for (let s = 0; s < 30; s++) {
    const j = gerarCacaPalavras({
      palavras: ANIMAIS,
      linhas: 10,
      colunas: 10,
      nivel: 'facil',
      maxPalavras: 8,
      semente: `f${s}`,
    });
    for (const p of j.palavras) assert.ok((p.dl === 0 && p.dc === 1) || (p.dl === 1 && p.dc === 0));
  }
});

test('escolha de palavras: sem repetidas, sem uma dentro da outra, respeita o tamanho', () => {
  const { escolhidas } = escolherPalavras(['SOL', 'GIRASSOL', 'sol', 'LUA', 'AUL', 'PARALELEPÍPEDO', 'A'], {
    maximo: 10,
    tamanhoMax: 10,
    rng: criarRng('z'),
  });
  const chaves = escolhidas.map(x => x.chave);
  assert.ok(!chaves.includes('PARALELEPIPEDO') && !chaves.includes('A'));
  assert.equal(new Set(chaves).size, chaves.length);
  assert.ok(!(chaves.includes('SOL') && chaves.includes('GIRASSOL')));
  assert.ok(!(chaves.includes('LUA') && chaves.includes('AUL')), 'palavra e seu inverso não entram juntas');
});

test('conta ocorrências em todas as direções e trata palíndromos', () => {
  const grade = ['OVO', 'XAX', 'OVO'].map(l => l.split(''));
  assert.equal(contarOcorrencias(grade, 'OVO'), 2);
  assert.equal(contarOcorrencias(grade, 'OAO'), 2);
  assert.equal(contarOcorrencias(grade, 'XA'), 2);
  assert.equal(contarOcorrencias(grade, 'VX'), 4);
  assert.equal(contarOcorrencias(grade, 'OO'), 0);
});

test('palavras que não cabem são informadas em "fora"', () => {
  const j = gerarCacaPalavras({
    palavras: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVXZABCDEF', 'GHIJKLMNOP', 'QRSTUVXZAB', 'CDEFGHIJKL', 'MNOPQRSTUV'],
    linhas: 10,
    colunas: 10,
    nivel: 'facil',
    maxPalavras: 7,
    semente: 'cheio',
  });
  assert.equal(j.palavras.length + j.fora.length, 7);
});

test('diagrama cheio: a palavra que não coube dá lugar a uma da reserva', () => {
  const cinco = ['BANCO', 'CESTO', 'DEDAL', 'FILME', 'GRUPO', 'HOTEL', 'JUNHO', 'LIMPO', 'MUNDO'];
  let trocou = 0;
  for (let s = 0; s < 30; s++) {
    const j = gerarCacaPalavras({
      palavras: [...cinco, 'SOL', 'LUA', 'PE'],
      linhas: 5,
      colunas: 5,
      nivel: 'facil',
      maxPalavras: 7,
      semente: `r${s}`,
    });
    for (const p of j.palavras)
      assert.equal(
        celulasDaPalavra(p)
          .map(([l, c]) => j.grade[l][c])
          .join(''),
        p.chave
      );
    for (const f of j.fora) assert.ok(!j.palavras.some(p => p.texto === f));
    if (j.fora.length && j.palavras.length + j.fora.length > 7) trocou++;
  }
  assert.ok(trocou > 0, 'em algum sorteio a reserva entrou no lugar');
});

test('nível desconhecido usa as direções do médio', () => {
  const j = gerarCacaPalavras({ palavras: ['GATO', 'PATO', 'RATO', 'BOLA'], nivel: 'outro', semente: 'a' });
  for (const p of j.palavras) assert.ok(NIVEIS.medio.direcoes.some(([l, c]) => l === p.dl && c === p.dc));
});
