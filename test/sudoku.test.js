import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarSudoku, contarSolucoes, solucaoValida, resolvePorLogica, NIVEIS } from '../src/lib/sudoku.js';

test('todo sudoku gerado tem solução única, em todos os formatos e níveis', () => {
  for (const tamanho of [4, 6, 9]) {
    for (const nivel of ['facil', 'medio', 'dificil']) {
      for (let s = 0; s < (tamanho === 9 ? 12 : 25); s++) {
        const j = gerarSudoku({ tamanho, nivel, semente: `s${s}` });
        assert.equal(j.enunciado.length, tamanho * tamanho);
        assert.equal(contarSolucoes(j.enunciado, j.n, j.bl, j.bc, 3), 1, `${tamanho} ${nivel} s${s}`);
        assert.ok(solucaoValida(j.solucao, j.n, j.bl, j.bc));
        j.enunciado.forEach((v, i) => {
          if (v) assert.equal(v, j.solucao[i]);
        });
        assert.equal(j.pistas, j.enunciado.filter(Boolean).length);
        if (NIVEIS[tamanho][nivel].logica)
          assert.ok(resolvePorLogica(j.enunciado, j.n, j.bl, j.bc), 'resolve sem chute');
      }
    }
  }
});

test('níveis mais difíceis têm menos números preenchidos', () => {
  const media = nivel => {
    let t = 0;
    for (let s = 0; s < 8; s++) t += gerarSudoku({ tamanho: 9, nivel, semente: `m${s}` }).pistas;
    return t / 8;
  };
  const f = media('facil'),
    m = media('medio'),
    d = media('dificil');
  assert.ok(f > m && m > d, `${f} > ${m} > ${d}`);
  assert.ok(d <= 30, `difícil com pistas demais: ${d}`);
});

test('determinístico pela semente', () => {
  assert.deepEqual(
    gerarSudoku({ tamanho: 9, nivel: 'medio', semente: 'abc' }),
    gerarSudoku({ tamanho: 9, nivel: 'medio', semente: 'abc' })
  );
  assert.notDeepEqual(
    gerarSudoku({ tamanho: 9, nivel: 'medio', semente: 'abc' }).solucao,
    gerarSudoku({ tamanho: 9, nivel: 'medio', semente: 'abd' }).solucao
  );
});

test('verificador detecta grade com duas soluções e grade inválida', () => {
  const j = gerarSudoku({ tamanho: 4, nivel: 'facil', semente: 'q' });
  assert.equal(contarSolucoes(new Array(16).fill(0), 4, 2, 2, 2), 2, 'grade vazia tem várias soluções');
  const errada = j.solucao.slice();
  [errada[0], errada[1]] = [errada[1], errada[0]];
  assert.equal(solucaoValida(errada, 4, 2, 2), false);
  const impossivel = new Array(16).fill(0);
  impossivel[0] = 1;
  impossivel[1] = 1;
  assert.equal(solucaoValida(j.solucao, 4, 2, 2), true);
  assert.equal(
    contarSolucoes([1, 2, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0], 4, 2, 2, 2),
    0,
    'sem candidato para a 4ª casa'
  );
});

test('formato e nível desconhecidos viram 9 × 9 fácil; grade incompleta não é solução', () => {
  const j = gerarSudoku({ tamanho: 7, nivel: 'impossivel', semente: 'a' });
  assert.deepEqual([j.n, j.nivel], [9, 'facil']);
  assert.equal(solucaoValida(j.solucao, 9, 3, 3), true);
  assert.equal(solucaoValida(j.enunciado, 9, 3, 3), false);
});

test('o código da folha abre sempre o mesmo sudoku', () => {
  const { enunciado } = gerarSudoku({ semente: 'abc234' });
  assert.equal(
    Array.from(enunciado).join(''),
    '005630108170500006206100040700209861040706050621305004060001709500003012907062400'
  );
});
