import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarLabirinto, resolverLabirinto, podeMover, NIVEIS, N, L, S, O } from '../src/lib/labirinto.js';

test('labirinto perfeito: todas as casas ligadas, sem ciclos, passagens simétricas', () => {
  for (const nv of Object.values(NIVEIS)) {
    for (let s = 0; s < 6; s++) {
      const lab = gerarLabirinto({ linhas: nv.linhas, colunas: nv.colunas, semente: `l${s}` });
      let passagens = 0;
      for (let l = 0; l < lab.linhas; l++)
        for (let c = 0; c < lab.colunas; c++) {
          const v = lab.casas[l][c];
          if (v & L) {
            assert.ok(c + 1 < lab.colunas && lab.casas[l][c + 1] & O);
            passagens++;
          }
          if (v & S) {
            assert.ok(l + 1 < lab.linhas && lab.casas[l + 1][c] & N);
            passagens++;
          }
          if (v & N) assert.ok(l > 0);
          if (v & O) assert.ok(c > 0);
          assert.ok(v !== 0, 'nenhuma casa isolada');
        }
      assert.equal(passagens, lab.linhas * lab.colunas - 1, 'árvore geradora: n − 1 passagens');
    }
  }
});

test('a solução vai do início à chegada só por passagens abertas, sem repetir casa', () => {
  for (let s = 0; s < 20; s++) {
    const lab = gerarLabirinto({ linhas: 16, colunas: 13, semente: `p${s}` });
    const sol = lab.solucao;
    assert.deepEqual(sol[0], [0, 0]);
    assert.deepEqual(sol[sol.length - 1], [15, 12]);
    const vistos = new Set();
    for (let i = 0; i < sol.length; i++) {
      const k = sol[i].join(',');
      assert.ok(!vistos.has(k));
      vistos.add(k);
      if (i) assert.ok(podeMover(lab.casas, sol[i - 1][0], sol[i - 1][1], sol[i][0], sol[i][1]));
    }
  }
});

test('determinístico pela semente', () => {
  assert.deepEqual(
    gerarLabirinto({ linhas: 10, colunas: 8, semente: 'z' }),
    gerarLabirinto({ linhas: 10, colunas: 8, semente: 'z' })
  );
  assert.notDeepEqual(
    gerarLabirinto({ linhas: 10, colunas: 8, semente: 'z' }).casas,
    gerarLabirinto({ linhas: 10, colunas: 8, semente: 'y' }).casas
  );
});

test('casas sem ligação: não há caminho para mostrar', () => {
  assert.deepEqual(
    resolverLabirinto(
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
