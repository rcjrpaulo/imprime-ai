// Gerador de sudoku 4x4, 6x6 e 9x9 com solução única conferida por verificador.
import { criarRng } from './rng.js';

export const FORMATOS = {
  4: { n: 4, bl: 2, bc: 2, rotulo: '4 × 4 (infantil)' },
  6: { n: 6, bl: 2, bc: 3, rotulo: '6 × 6 (infantil)' },
  9: { n: 9, bl: 3, bc: 3, rotulo: '9 × 9 (clássico)' },
};

// Quantidade de números já preenchidos por formato e nível; "logica" = resolve só com
// "único candidato" e "único lugar", sem chute.
export const NIVEIS = {
  4: { facil: { pistas: 9, logica: true }, medio: { pistas: 7, logica: true }, dificil: { pistas: 5, logica: true } },
  6: {
    facil: { pistas: 22, logica: true },
    medio: { pistas: 17, logica: true },
    dificil: { pistas: 13, logica: true },
  },
  9: {
    facil: { pistas: 42, logica: true },
    medio: { pistas: 33, logica: true },
    dificil: { pistas: 26, logica: false },
  },
};
export const ROTULOS_NIVEL = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

function estrutura(n, bl, bc) {
  // Para cada casa: índices de linha, coluna e bloco
  const bloco = (l, c) => Math.floor(l / bl) * bl + Math.floor(c / bc);
  return { n, bl, bc, bloco, todos: (1 << n) - 1 };
}

const bits = m => {
  let q = 0;
  while (m) {
    m &= m - 1;
    q++;
  }
  return q;
};

function mascaras(grade, e) {
  const lin = new Int32Array(e.n),
    col = new Int32Array(e.n),
    blo = new Int32Array(e.n);
  for (let i = 0; i < grade.length; i++) {
    const v = grade[i];
    if (!v) continue;
    const l = Math.floor(i / e.n),
      c = i % e.n,
      b = 1 << (v - 1);
    lin[l] |= b;
    col[c] |= b;
    blo[e.bloco(l, c)] |= b;
  }
  return { lin, col, blo };
}

/** Conta soluções (para no limite). Não altera a grade recebida. */
export function contarSolucoes(gradeOriginal, n, bl, bc, limite = 2) {
  const e = estrutura(n, bl, bc);
  const grade = Array.from(gradeOriginal);
  const { lin, col, blo } = mascaras(grade, e);
  let total = 0;
  const passo = () => {
    let melhor = -1,
      melhorCand = 0,
      menor = 99;
    for (let i = 0; i < grade.length; i++) {
      if (grade[i]) continue;
      const l = Math.floor(i / n),
        c = i % n;
      const cand = e.todos & ~(lin[l] | col[c] | blo[e.bloco(l, c)]);
      const q = bits(cand);
      if (q === 0) return;
      if (q < menor) {
        menor = q;
        melhor = i;
        melhorCand = cand;
        if (q === 1) break;
      }
    }
    if (melhor < 0) {
      total++;
      return;
    }
    const l = Math.floor(melhor / n),
      c = melhor % n,
      b = e.bloco(l, c);
    for (let v = 1; v <= n && total < limite; v++) {
      const bit = 1 << (v - 1);
      if (!(melhorCand & bit)) continue;
      grade[melhor] = v;
      lin[l] |= bit;
      col[c] |= bit;
      blo[b] |= bit;
      passo();
      grade[melhor] = 0;
      lin[l] &= ~bit;
      col[c] &= ~bit;
      blo[b] &= ~bit;
    }
  };
  passo();
  return total;
}

/** Grupos de casas em que nenhum número se repete: linhas, colunas e blocos. */
function gruposDeCasas(n, bl, bc) {
  const seguidos = Array.from({ length: n }, (_, k) => k);
  const grupos = seguidos.flatMap(k => [seguidos.map(j => k * n + j), seguidos.map(j => j * n + k)]);
  for (let l0 = 0; l0 < n; l0 += bl)
    for (let c0 = 0; c0 < n; c0 += bc) {
      const g = [];
      for (let l = l0; l < l0 + bl; l++) for (let c = c0; c < c0 + bc; c++) g.push(l * n + c);
      grupos.push(g);
    }
  return grupos;
}

/** Tenta resolver só com lógica simples (único candidato na casa; único lugar na linha, coluna ou bloco). */
export function resolvePorLogica(gradeOriginal, n, bl, bc) {
  const e = estrutura(n, bl, bc);
  const grade = Array.from(gradeOriginal);
  const { lin, col, blo } = mascaras(grade, e);
  const cand = i => {
    const l = Math.floor(i / n),
      c = i % n;
    return e.todos & ~(lin[l] | col[c] | blo[e.bloco(l, c)]);
  };
  const por = (i, v) => {
    const l = Math.floor(i / n),
      c = i % n,
      bit = 1 << (v - 1);
    grade[i] = v;
    lin[l] |= bit;
    col[c] |= bit;
    blo[e.bloco(l, c)] |= bit;
  };
  /** Única casa do grupo onde o número ainda cabe; undefined se já saiu ou se há mais de uma. */
  const unicoLugar = (grupo, v) => {
    if (grupo.some(i => grade[i] === v)) return undefined;
    const lugares = grupo.filter(i => !grade[i] && cand(i) & (1 << (v - 1)));
    return lugares.length === 1 ? lugares[0] : undefined;
  };
  const casasDeUmCandidato = () => {
    let mudou = false;
    for (let i = 0; i < grade.length; i++) {
      const m = grade[i] ? 0 : cand(i);
      if (!m || (m & (m - 1)) !== 0) continue;
      por(i, Math.log2(m) + 1);
      mudou = true;
    }
    return mudou;
  };
  const grupos = gruposDeCasas(n, bl, bc);
  const numerosDeUmLugar = () => {
    let mudou = false;
    for (const g of grupos)
      for (let v = 1; v <= n; v++) {
        const lugar = unicoLugar(g, v);
        if (lugar === undefined) continue;
        por(lugar, v);
        mudou = true;
      }
    return mudou;
  };
  let mudou = true;
  while (mudou) {
    const porCasa = casasDeUmCandidato();
    mudou = numerosDeUmLugar() || porCasa;
  }
  return grade.every(v => v > 0);
}

function gradeCompleta(e, rng) {
  const { n } = e;
  const grade = new Array(n * n).fill(0);
  const { lin, col, blo } = mascaras(grade, e);
  const passo = () => {
    let melhor = -1,
      melhorCand = 0,
      menor = 99;
    for (let i = 0; i < grade.length; i++) {
      if (grade[i]) continue;
      const l = Math.floor(i / n),
        c = i % n;
      const cand = e.todos & ~(lin[l] | col[c] | blo[e.bloco(l, c)]);
      const q = bits(cand);
      if (q === 0) return false;
      if (q < menor) {
        menor = q;
        melhor = i;
        melhorCand = cand;
      }
    }
    if (melhor < 0) return true;
    const l = Math.floor(melhor / n),
      c = melhor % n,
      b = e.bloco(l, c);
    for (const v of rng.embaralhar(Array.from({ length: n }, (_, k) => k + 1))) {
      const bit = 1 << (v - 1);
      if (!(melhorCand & bit)) continue;
      grade[melhor] = v;
      lin[l] |= bit;
      col[c] |= bit;
      blo[b] |= bit;
      if (passo()) return true;
      grade[melhor] = 0;
      lin[l] &= ~bit;
      col[c] &= ~bit;
      blo[b] &= ~bit;
    }
    return false;
  };
  // A primeira linha embaralhada garante variedade desde o começo
  rng.embaralhar(Array.from({ length: n }, (_, k) => k + 1)).forEach((v, c) => {
    grade[c] = v;
    lin[0] |= 1 << (v - 1);
    col[c] |= 1 << (v - 1);
    blo[e.bloco(0, c)] |= 1 << (v - 1);
  });
  passo();
  return grade;
}

/**
 * Gera um sudoku com solução única.
 * @param {object} o
 * @param {4|6|9} o.tamanho
 * @param {'facil'|'medio'|'dificil'} o.nivel
 * @param {string} o.semente
 */
export function gerarSudoku({ tamanho = 9, nivel = 'facil', semente = 'a' }) {
  const f = FORMATOS[tamanho] || FORMATOS[9];
  const nivelUsado = NIVEIS[f.n][nivel] ? nivel : 'facil';
  const alvo = NIVEIS[f.n][nivelUsado];
  const rng = criarRng(`sudoku:${semente}:${f.n}:${nivel}`);
  const e = estrutura(f.n, f.bl, f.bc);
  const solucao = gradeCompleta(e, rng);
  const enunciado = solucao.slice();
  let pistas = enunciado.length;
  const total = enunciado.length;
  const continuaBom = () =>
    contarSolucoes(enunciado, f.n, f.bl, f.bc, 2) === 1 &&
    (!alvo.logica || resolvePorLogica(enunciado, f.n, f.bl, f.bc));
  // Retira os números aos pares simétricos (giro de 180°), o visual clássico dos sudokus impressos
  for (const i of rng.embaralhar(Array.from({ length: total }, (_, k) => k))) {
    if (pistas <= alvo.pistas) break;
    const par = total - 1 - i;
    if (!enunciado[i]) continue;
    const casas = par !== i && enunciado[par] && pistas - 2 >= alvo.pistas ? [i, par] : [i];
    for (const k of casas) enunciado[k] = 0;
    if (continuaBom()) pistas -= casas.length;
    else for (const k of casas) enunciado[k] = solucao[k];
  }
  return { n: f.n, bl: f.bl, bc: f.bc, nivel: nivelUsado, enunciado, solucao, pistas };
}

/** Confere se uma grade completa obedece às regras. */
export function solucaoValida(grade, n, bl, bc) {
  const e = estrutura(n, bl, bc);
  const lin = new Int32Array(n),
    col = new Int32Array(n),
    blo = new Int32Array(n);
  for (let i = 0; i < grade.length; i++) {
    const v = grade[i];
    if (!(v >= 1 && v <= n)) return false;
    const l = Math.floor(i / n),
      c = i % n,
      bit = 1 << (v - 1),
      b = e.bloco(l, c);
    if ((lin[l] | col[c] | blo[b]) & bit) return false;
    lin[l] |= bit;
    col[c] |= bit;
    blo[b] |= bit;
  }
  return true;
}
