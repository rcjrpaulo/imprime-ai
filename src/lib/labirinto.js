// Gerador de labirinto "perfeito" (um único caminho entre quaisquer duas casas).
import { criarRng } from './rng.js';

export const N = 1,
  L = 2,
  S = 4,
  O = 8; // passagens abertas de cada casa (norte, leste, sul, oeste)
const MOV = [
  { bit: N, dl: -1, dc: 0, oposto: S },
  { bit: L, dl: 0, dc: 1, oposto: O },
  { bit: S, dl: 1, dc: 0, oposto: N },
  { bit: O, dl: 0, dc: -1, oposto: L },
];

export const NIVEIS = {
  facil: { rotulo: 'Fácil', linhas: 10, colunas: 8 },
  medio: { rotulo: 'Médio', linhas: 16, colunas: 13 },
  dificil: { rotulo: 'Difícil', linhas: 24, colunas: 19 },
  'muito-dificil': { rotulo: 'Muito difícil', linhas: 34, colunas: 27 },
};

/**
 * @param {object} o
 * @param {number} o.linhas
 * @param {number} o.colunas
 * @param {string} o.semente
 * @returns {{linhas:number, colunas:number, casas:number[][], inicio:number[], fim:number[], solucao:number[][]}}
 */
export function gerarLabirinto({ linhas = 16, colunas = 13, semente = 'a' }) {
  const rng = criarRng(`lab:${semente}:${linhas}x${colunas}`);
  const casas = Array.from({ length: linhas }, () => Array(colunas).fill(0));
  const visitada = Array.from({ length: linhas }, () => Array(colunas).fill(false));
  // Busca em profundidade com pilha (sem recursão, para labirintos grandes)
  const pilha = [[rng.int(linhas), rng.int(colunas)]];
  visitada[pilha[0][0]][pilha[0][1]] = true;
  while (pilha.length) {
    const [l, c] = pilha[pilha.length - 1];
    const livres = MOV.filter(m => {
      const nl = l + m.dl,
        nc = c + m.dc;
      return nl >= 0 && nl < linhas && nc >= 0 && nc < colunas && !visitada[nl][nc];
    });
    if (!livres.length) {
      pilha.pop();
      continue;
    }
    const m = rng.escolher(livres);
    const nl = l + m.dl,
      nc = c + m.dc;
    casas[l][c] |= m.bit;
    casas[nl][nc] |= m.oposto;
    visitada[nl][nc] = true;
    pilha.push([nl, nc]);
  }
  const inicio = [0, 0],
    fim = [linhas - 1, colunas - 1];
  return { linhas, colunas, casas, inicio, fim, solucao: resolverLabirinto(casas, inicio, fim) };
}

/** Caminho mais curto (busca em largura) entre duas casas; lista de [linha, coluna]. */
export function resolverLabirinto(casas, inicio, fim) {
  const linhas = casas.length,
    colunas = casas[0].length;
  const anterior = new Map();
  const k = (l, c) => l * colunas + c;
  const fila = [inicio];
  anterior.set(k(...inicio), -1);
  while (fila.length) {
    const [l, c] = fila.shift();
    if (l === fim[0] && c === fim[1]) break;
    for (const m of MOV) {
      if (!(casas[l][c] & m.bit)) continue;
      const nl = l + m.dl,
        nc = c + m.dc;
      if (nl < 0 || nl >= linhas || nc < 0 || nc >= colunas || anterior.has(k(nl, nc))) continue;
      anterior.set(k(nl, nc), k(l, c));
      fila.push([nl, nc]);
    }
  }
  if (!anterior.has(k(...fim))) return [];
  const caminho = [];
  for (let atual = k(...fim); atual !== -1; atual = anterior.get(atual))
    caminho.push([Math.floor(atual / colunas), atual % colunas]);
  return caminho.reverse();
}

/** Dá para ir de uma casa à vizinha? */
export function podeMover(casas, l, c, nl, nc) {
  const m = MOV.find(x => x.dl === nl - l && x.dc === nc - c);
  return !!m && (casas[l][c] & m.bit) !== 0;
}
