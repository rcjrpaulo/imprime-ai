// Gerador de cartelas de bingo (números, palavras, letras, tabuada).
import { criarRng } from './rng.js';

/**
 * Cartelas clássicas de 75 números: 5 × 5, colunas B-I-N-G-O (1–15, 16–30, 31–45, 46–60, 61–75), centro livre.
 * @returns {{colunas:number, linhas:number, casas:(number|null)[]}[]} casas em ordem de leitura; null = casa livre
 */
export function gerarCartelas75({ quantidade = 4, semente = 'a' }) {
  const rng = criarRng(`bingo75:${semente}:${quantidade}`);
  const vistas = new Set();
  const cartelas = [];
  while (cartelas.length < quantidade) {
    const cols = [0, 1, 2, 3, 4].map(k =>
      rng
        .embaralhar(Array.from({ length: 15 }, (_, i) => k * 15 + i + 1))
        .slice(0, 5)
        .sort((a, b) => a - b)
    );
    const casas = [];
    for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) casas.push(l === 2 && c === 2 ? null : cols[c][l]);
    const chave = casas.join(',');
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    cartelas.push({ linhas: 5, colunas: 5, casas });
  }
  return cartelas;
}

/**
 * Cartelas genéricas: sorteia linhas × colunas itens diferentes de uma lista.
 * Garante que não haja duas cartelas com o mesmo conjunto de itens (quando a lista permite).
 */
export function gerarCartelas({ itens, linhas = 3, colunas = 3, quantidade = 6, ordenar = false, semente = 'a' }) {
  const unicos = [...new Set(itens)];
  const porCartela = linhas * colunas;
  if (unicos.length < porCartela)
    throw new Error(`São necessários pelo menos ${porCartela} itens diferentes para cartelas ${linhas} × ${colunas}.`);
  const rng = criarRng(`bingo:${semente}:${linhas}x${colunas}:${quantidade}:${unicos.length}`);
  const vistas = new Set();
  const cartelas = [];
  let tentativas = 0;
  while (cartelas.length < quantidade) {
    let casas = rng.embaralhar(unicos).slice(0, porCartela);
    if (ordenar) casas = casas.sort((a, b) => a - b);
    const chave = casas.slice().sort().join('|');
    tentativas++;
    if (vistas.has(chave) && tentativas < quantidade * 50) continue;
    vistas.add(chave);
    cartelas.push({ linhas, colunas, casas });
  }
  return cartelas;
}

/** Itens do bingo de tabuada: cada resultado aparece uma vez, com uma pergunta para o sorteio. */
export function itensBingoTabuada(tabuadas) {
  const porResultado = new Map();
  for (const a of tabuadas)
    for (let b = 1; b <= 10; b++) {
      if (!porResultado.has(a * b)) porResultado.set(a * b, `${a} × ${b}`);
    }
  return [...porResultado.entries()]
    .sort((x, y) => x[0] - y[0])
    .map(([resultado, pergunta]) => ({ resultado, pergunta }));
}

/** Ordem de sorteio embaralhada (para quem não tem globo nem saquinho). */
export function ordemDeSorteio(itens, semente) {
  return criarRng(`sorteio:${semente}`).embaralhar(itens);
}
