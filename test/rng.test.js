import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng, novaSemente, sementeDaPagina, sementeDoDia, dataLocal, hashTexto } from '../src/lib/rng.js';
import { semAcento, chavePalavra, separarLista, separarDicas, escapar } from '../src/lib/texto.js';

test('mesma semente gera a mesma sequência', () => {
  const a = criarRng('abc'),
    b = criarRng('abc'),
    c = criarRng('abd');
  const sa = Array.from({ length: 20 }, () => a.prox());
  assert.deepEqual(
    sa,
    Array.from({ length: 20 }, () => b.prox())
  );
  assert.notDeepEqual(
    sa,
    Array.from({ length: 20 }, () => c.prox())
  );
  assert.ok(sa.every(v => v >= 0 && v < 1));
});

// O código impresso no rodapé precisa reabrir a mesma folha para sempre: estes números não podem mudar.
test('a sequência de cada semente é fixa: folhas e links antigos continuam valendo', () => {
  const r = criarRng('teste01');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(() => r.int(1000)),
    [93, 783, 72, 253, 464]
  );
  assert.equal(criarRng('teste01').embaralhar([1, 2, 3, 4, 5, 6, 7, 8]).join(''), '43752861');
  assert.equal(sementeDaPagina('/sudoku/facil/'), 'rbvadt');
});

test('entre() respeita os limites e embaralhar() preserva os itens', () => {
  const r = criarRng('x');
  for (let i = 0; i < 500; i++) {
    const v = r.entre(3, 7);
    assert.ok(v >= 3 && v <= 7);
  }
  const lista = [1, 2, 3, 4, 5, 6, 7, 8];
  const emb = r.embaralhar(lista);
  assert.deepEqual(emb.slice().sort(), lista);
  assert.deepEqual(lista, [1, 2, 3, 4, 5, 6, 7, 8], 'não altera a lista original');
});

test('distribuição do gerador é razoavelmente uniforme', () => {
  const r = criarRng('uniforme');
  const conta = new Array(10).fill(0);
  for (let i = 0; i < 20000; i++) conta[r.int(10)]++;
  for (const c of conta) assert.ok(c > 1800 && c < 2200, `faixa fora do esperado: ${c}`);
});

test('sementes: formato, página e desafio do dia', () => {
  assert.match(novaSemente(), /^[a-z2-9]{6}$/);
  assert.equal(sementeDaPagina('/sudoku/facil/'), sementeDaPagina('/sudoku/facil/'));
  assert.notEqual(sementeDaPagina('/sudoku/facil/'), sementeDaPagina('/sudoku/medio/'));
  assert.equal(sementeDoDia('2026-12-30', 'sudoku'), 'dia-2026-12-30-sudoku');
  assert.equal(dataLocal(new Date(2027, 0, 5)), '2027-01-05');
  assert.equal(typeof hashTexto('a'), 'number');
});

test('texto: acentos, chave de palavra e listas do usuário', () => {
  assert.equal(semAcento('MAÇÃ coração'), 'MAÇA coraçao');
  assert.equal(chavePalavra('São Paulo'), 'SAOPAULO');
  assert.equal(chavePalavra('guarda-chuva'), 'GUARDACHUVA');
  assert.equal(chavePalavra('maçã'), 'MAÇA');
  assert.deepEqual(separarLista('gato, cão;  pato\n\nrato'), ['gato', 'cão', 'pato', 'rato']);
  assert.deepEqual(separarDicas('gato = mia\ninválida\ncão: late'), [
    { palavra: 'gato', dica: 'mia' },
    { palavra: 'cão', dica: 'late' },
  ]);
  assert.equal(escapar('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
});
