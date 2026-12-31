// Gerador de caça-palavras determinístico.
import { criarRng } from './rng.js';
import { chavePalavra, exibirPalavra, PALAVRAS_PROIBIDAS } from './texto.js';

// Direções como [variação de linha, variação de coluna]
const H = [0, 1],
  V = [1, 0],
  D1 = [1, 1],
  D2 = [-1, 1];
const inv = ([l, c]) => [-l, -c];
export const TODAS_DIRECOES = [H, V, D1, D2, inv(H), inv(V), inv(D1), inv(D2)];

export const NIVEIS = {
  facil: { rotulo: 'Fácil', descricao: 'palavras só na horizontal e na vertical', direcoes: [H, V] },
  medio: { rotulo: 'Médio', descricao: 'horizontal, vertical e diagonal', direcoes: [H, V, D1, D2] },
  dificil: {
    rotulo: 'Difícil',
    descricao: 'todas as direções, inclusive de trás para frente',
    direcoes: TODAS_DIRECOES,
  },
};

export const TAMANHOS = {
  p: { rotulo: 'Pequeno (10 × 10)', linhas: 10, colunas: 10, palavras: 8 },
  m: { rotulo: 'Médio (13 × 13)', linhas: 13, colunas: 13, palavras: 12 },
  g: { rotulo: 'Grande (15 × 15)', linhas: 15, colunas: 15, palavras: 16 },
  gg: { rotulo: 'Muito grande (18 × 18)', linhas: 18, colunas: 18, palavras: 20 },
};

const cabe = (grade, chave, l, c, dl, dc) => {
  const L = grade.length,
    C = grade[0].length;
  const fl = l + dl * (chave.length - 1),
    fc = c + dc * (chave.length - 1);
  if (fl < 0 || fl >= L || fc < 0 || fc >= C) return -1;
  let cruzamentos = 0;
  for (let i = 0; i < chave.length; i++) {
    const atual = grade[l + dl * i][c + dc * i];
    if (atual === chave[i]) cruzamentos++;
    else if (atual !== '') return -1;
  }
  return cruzamentos;
};

/** Conta em quantos lugares (posição + direção) a sequência aparece na grade. Palíndromos contam uma vez. */
export function contarOcorrencias(grade, chave) {
  const L = grade.length,
    C = grade[0].length;
  let n = 0;
  for (let l = 0; l < L; l++) {
    for (let c = 0; c < C; c++) {
      if (grade[l][c] !== chave[0]) continue;
      for (const [dl, dc] of TODAS_DIRECOES) {
        const fl = l + dl * (chave.length - 1),
          fc = c + dc * (chave.length - 1);
        if (fl < 0 || fl >= L || fc < 0 || fc >= C) continue;
        let ok = true;
        for (let i = 1; i < chave.length && ok; i++) ok = grade[l + dl * i][c + dc * i] === chave[i];
        if (ok) n++;
      }
    }
  }
  const palindromo = chave === chave.split('').reverse().join('');
  return palindromo && chave.length > 1 ? n / 2 : n;
}

/** Escolhe as palavras da folha: sem repetidas, sem uma dentro da outra, que caibam na grade. */
export function escolherPalavras(palavras, { maximo, tamanhoMax, rng }) {
  const vistas = new Set();
  const candidatas = [];
  for (const p of palavras) {
    const chave = chavePalavra(p);
    if (chave.length < 2 || chave.length > tamanhoMax || vistas.has(chave)) continue;
    vistas.add(chave);
    candidatas.push({ texto: exibirPalavra(p), chave });
  }
  const escolhidas = [];
  const reserva = [];
  for (const cand of rng.embaralhar(candidatas)) {
    const rev = cand.chave.split('').reverse().join('');
    const conflito = escolhidas.some(
      e =>
        e.chave.includes(cand.chave) || cand.chave.includes(e.chave) || e.chave.includes(rev) || rev.includes(e.chave)
    );
    if (conflito) continue;
    if (escolhidas.length < maximo) escolhidas.push(cand);
    else reserva.push(cand);
  }
  return { escolhidas, reserva };
}

/**
 * Gera um caça-palavras.
 * @param {object} o
 * @param {string[]} o.palavras lista de palavras (com acento; são normalizadas para a grade)
 * @param {number} o.linhas
 * @param {number} o.colunas
 * @param {'facil'|'medio'|'dificil'} o.nivel
 * @param {number} o.maxPalavras
 * @param {string} o.semente
 */
export function gerarCacaPalavras(opcoes) {
  // Se um palavrão (ou uma palavra repetida) surgir do encontro das próprias palavras colocadas,
  // trocar as letras de preenchimento não resolve: o diagrama inteiro é refeito com outra subsemente.
  let jogo = null;
  for (let tentativa = 0; tentativa < 25; tentativa++) {
    jogo = montar(opcoes, tentativa);
    if (jogo.limpa) break;
  }
  return jogo;
}

/** Sorteia até 90 posições e fica com a melhor. Cruzar outra palavra vale ponto, mas sem exagero. */
function sortearLugar(grade, chave, direcoes, rng) {
  let melhor = null;
  for (let t = 0; t < 90; t++) {
    const [dl, dc] = rng.escolher(direcoes);
    const l = rng.int(grade.length),
      c = rng.int(grade[0].length);
    const pontos = cabe(grade, chave, l, c, dl, dc);
    if (pontos < 0) continue;
    const nota = Math.min(pontos, 2) + rng.prox();
    if (!melhor || nota > melhor.nota) melhor = { l, c, dl, dc, nota };
    if (t > 25) break;
  }
  return melhor;
}

/** Varredura completa, antes de desistir da palavra. */
function procurarLugar(grade, chave, direcoes, rng) {
  const todas = [];
  for (let l = 0; l < grade.length; l++)
    for (let c = 0; c < grade[0].length; c++)
      for (const [dl, dc] of direcoes) if (cabe(grade, chave, l, c, dl, dc) >= 0) todas.push({ l, c, dl, dc });
  return todas.length ? rng.escolher(todas) : null;
}

function colocar(grade, { texto, chave }, direcoes, rng) {
  const lugar = sortearLugar(grade, chave, direcoes, rng) || procurarLugar(grade, chave, direcoes, rng);
  if (!lugar) return null;
  const { l, c, dl, dc } = lugar;
  for (let i = 0; i < chave.length; i++) grade[l + dl * i][c + dc * i] = chave[i];
  return { texto, chave, l, c, dl, dc };
}

/**
 * Completa as casas vazias, com mais peso para vogais e para as letras das próprias palavras. Devolve se o
 * diagrama ficou limpo: cada palavra aparece uma vez só e nenhum palavrão se formou.
 */
function preencher(grade, colocadas, rng) {
  const letrasDasPalavras = colocadas.map(p => p.chave).join('');
  const urna = ('AAAAEEEEIIIOOOOUU' + 'ABCDEFGHIJLMNOPQRSTUVXZ'.repeat(2) + letrasDasPalavras).split('');
  const vazias = grade.flatMap((linha, l) => linha.flatMap((letra, c) => (letra === '' ? [[l, c]] : [])));
  const chaves = new Set(colocadas.map(p => p.chave));
  const proibidas = PALAVRAS_PROIBIDAS.filter(p => !chaves.has(p));
  const gradeOk = () =>
    colocadas.every(p => contarOcorrencias(grade, p.chave) === 1) &&
    proibidas.every(p => contarOcorrencias(grade, p) === 0);
  for (let t = 0; t < 40; t++) {
    for (const [l, c] of vazias) grade[l][c] = rng.escolher(urna);
    if (gradeOk()) return true;
  }
  return false;
}

function montar({ palavras, linhas = 13, colunas = 13, nivel = 'medio', maxPalavras = 12, semente = 'a' }, tentativa) {
  const direcoes = (NIVEIS[nivel] || NIVEIS.medio).direcoes;
  const rng = criarRng(
    `caca:${semente}:${linhas}x${colunas}:${nivel}:${maxPalavras}${tentativa ? ':' + tentativa : ''}`
  );
  const { escolhidas, reserva } = escolherPalavras(palavras, {
    maximo: maxPalavras,
    tamanhoMax: Math.max(linhas, colunas),
    rng,
  });
  const grade = Array.from({ length: linhas }, () => Array(colunas).fill(''));
  const colocadas = [];
  const fora = [];
  const tentarColocar = item => {
    const colocada = colocar(grade, item, direcoes, rng);
    if (colocada) colocadas.push(colocada);
    return !!colocada;
  };

  const fila = escolhidas.slice().sort((a, b) => b.chave.length - a.chave.length);
  for (const item of fila) {
    if (tentarColocar(item)) continue;
    fora.push(item.texto);
    // Entra uma palavra da reserva no lugar da que não coube
    while (reserva.length) {
      if (tentarColocar(reserva.shift())) break;
    }
  }

  const limpa = preencher(grade, colocadas, rng);
  colocadas.sort((a, b) => a.texto.localeCompare(b.texto, 'pt-BR'));
  return { linhas, colunas, nivel, grade, palavras: colocadas, fora, limpa };
}

/** Células [linha, coluna] ocupadas por uma palavra colocada. */
export function celulasDaPalavra(p) {
  return Array.from({ length: p.chave.length }, (_, i) => [p.l + p.dl * i, p.c + p.dc * i]);
}
