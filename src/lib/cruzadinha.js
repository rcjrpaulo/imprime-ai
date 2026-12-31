// Gerador de cruzadinha (palavras cruzadas) a partir de uma lista palavra + dica.
import { criarRng } from './rng.js';
import { chavePalavra, exibirPalavra } from './texto.js';

const chaveCel = (l, c) => l * 1000 + c;
const passoDe = horizontal => (horizontal ? [0, 1] : [1, 0]);
const medidas = ({ l0, l1, c0, c1 }) => ({ largura: c1 - c0 + 1, altura: l1 - l0 + 1 });

/** Limites do diagrama depois de receber uma palavra. */
function limitesCom({ l0, l1, c0, c1 }, tamanho, l, c, horizontal) {
  const [dl, dc] = passoDe(horizontal);
  return {
    l0: Math.min(l0, l),
    l1: Math.max(l1, l + dl * (tamanho - 1)),
    c0: Math.min(c0, c),
    c1: Math.max(c1, c + dc * (tamanho - 1)),
  };
}

/** Diagrama em construção: letras por casa, palavras colocadas e os limites que elas ocupam. */
function criarDiagrama() {
  const celulas = new Map(); // chave -> { letra, h: bool, v: bool }
  const colocadas = [];
  const limites = { l0: 0, l1: 0, c0: 0, c1: 0 };
  const ler = (l, c) => celulas.get(chaveCel(l, c));

  return {
    colocadas,
    limites,
    /** Quantas palavras a nova cruzaria nessa posição, ou -1 se não puder entrar ali. */
    cruzamentos(chave, l, c, horizontal) {
      const [dl, dc] = passoDe(horizontal);
      if (ler(l - dl, c - dc) || ler(l + dl * chave.length, c + dc * chave.length)) return -1;
      let total = 0;
      for (let i = 0; i < chave.length; i++) {
        const cl = l + dl * i,
          cc = c + dc * i;
        const atual = ler(cl, cc);
        if (atual) {
          if (atual.letra !== chave[i]) return -1;
          if (horizontal ? atual.h : atual.v) return -1; // sobreposição na mesma direção
          total++;
        } else if (ler(cl + dc, cc + dl) || ler(cl - dc, cc - dl)) {
          return -1; // encostaria de lado em outra palavra
        }
      }
      return total;
    },
    gravar(item, l, c, horizontal) {
      const [dl, dc] = passoDe(horizontal);
      for (let i = 0; i < item.chave.length; i++) {
        const k = chaveCel(l + dl * i, c + dc * i);
        const atual = celulas.get(k) || { letra: item.chave[i], h: false, v: false };
        if (horizontal) atual.h = true;
        else atual.v = true;
        celulas.set(k, atual);
      }
      Object.assign(limites, limitesCom(limites, item.chave.length, l, c, horizontal));
      colocadas.push({ ...item, l, c, horizontal });
    },
  };
}

/** Todas as posições em que a palavra cruza alguma já colocada, com a nota de cada uma. */
function encaixes(diagrama, item, rng, maxColunas) {
  const lista = [];
  const avaliar = (l, c, horizontal) => {
    const cruz = diagrama.cruzamentos(item.chave, l, c, horizontal);
    if (cruz < 1) return;
    const { largura, altura } = medidas(limitesCom(diagrama.limites, item.chave.length, l, c, horizontal));
    if (largura > maxColunas) return;
    lista.push({ l, c, horizontal, nota: cruz * 12 - largura * 1.3 - altura + rng.prox() * 3 });
  };
  for (const p of diagrama.colocadas)
    for (let i = 0; i < p.chave.length; i++)
      for (let j = 0; j < item.chave.length; j++) {
        if (p.chave[i] !== item.chave[j]) continue;
        if (p.horizontal) avaliar(p.l - j, p.c + i, false);
        else avaliar(p.l + i, p.c - j, true);
      }
  return lista;
}

function tentarMontar(itens, rng, maxColunas) {
  const diagrama = criarDiagrama();
  let pendentes = itens.slice();
  const primeiro = pendentes.shift();
  diagrama.gravar(primeiro, 0, 0, primeiro.chave.length <= maxColunas);
  let progresso = true;
  // Uma palavra que não coube pode caber depois que outras entrarem
  while (pendentes.length && progresso) {
    progresso = false;
    const sobra = [];
    for (const item of pendentes) {
      const [melhor] = encaixes(diagrama, item, rng, maxColunas).sort((a, b) => b.nota - a.nota);
      if (!melhor) {
        sobra.push(item);
        continue;
      }
      diagrama.gravar(item, melhor.l, melhor.c, melhor.horizontal);
      progresso = true;
    }
    pendentes = sobra;
  }
  return { colocadas: diagrama.colocadas, fora: pendentes, limites: diagrama.limites };
}

/** Só palavras que cabem, com dica e sem repetir. */
function itensValidos(itens, maxColunas) {
  const vistas = new Set();
  const validos = [];
  for (const it of itens) {
    const chave = chavePalavra(it.palavra);
    if (chave.length < 2 || chave.length > maxColunas || !it.dica || vistas.has(chave)) continue;
    vistas.add(chave);
    validos.push({ texto: exibirPalavra(it.palavra), chave, dica: String(it.dica).trim() });
  }
  return validos;
}

/** Primeira tentativa: maiores primeiro. Demais: ordem embaralhada com leve preferência pelas maiores. */
function ordemDaTentativa(escolhidos, tentativa, rng) {
  if (tentativa === 0) return escolhidos.slice().sort((a, b) => b.chave.length - a.chave.length);
  return escolhidos
    .map(it => ({ it, peso: it.chave.length + rng.prox() * 6 }))
    .sort((a, b) => b.peso - a.peso)
    .map(x => x.it);
}

/** Leva as palavras para uma grade que começa em (0, 0). */
function preencherGrade({ colocadas, limites, largura, altura }) {
  const celulas = Array.from({ length: altura }, () => Array(largura).fill(null));
  for (const p of colocadas) {
    const [dl, dc] = passoDe(p.horizontal);
    for (let i = 0; i < p.chave.length; i++) {
      const l = p.l - limites.l0 + dl * i,
        c = p.c - limites.c0 + dc * i;
      celulas[l][c] = celulas[l][c] || { letra: p.chave[i] };
    }
  }
  return celulas;
}

/** Numeração: da esquerda para a direita, de cima para baixo; palavras que começam na mesma casa dividem o número. */
function numerar({ colocadas, limites }, celulas) {
  const inicio = new Map();
  for (const p of colocadas) {
    const k = chaveCel(p.l - limites.l0, p.c - limites.c0);
    if (!inicio.has(k)) inicio.set(k, []);
    inicio.get(k).push(p);
  }
  let numero = 0;
  const horizontais = [],
    verticais = [];
  for (const k of [...inicio.keys()].sort((a, b) => a - b)) {
    numero++;
    const l = Math.floor(k / 1000),
      c = k % 1000;
    celulas[l][c].numero = numero;
    for (const { dica, texto, chave, horizontal } of inicio.get(k))
      (horizontal ? horizontais : verticais).push({ numero, dica, texto, chave, l, c, tamanho: chave.length });
  }
  return { horizontais, verticais };
}

/**
 * Gera uma cruzadinha.
 * @param {object} o
 * @param {{palavra: string, dica: string}[]} o.itens
 * @param {string} o.semente
 * @param {number} [o.maxPalavras=12]
 * @param {number} [o.maxColunas=15]
 */
export function gerarCruzadinha({ itens, semente = 'a', maxPalavras = 12, maxColunas = 15, tentativas = 30 }) {
  const rng = criarRng(`cruz:${semente}:${maxPalavras}`);
  const escolhidos = rng.embaralhar(itensValidos(itens, maxColunas)).slice(0, maxPalavras);
  if (!escolhidos.length) return { linhas: 0, colunas: 0, celulas: [], horizontais: [], verticais: [], fora: [] };

  let melhor = null;
  for (let t = 0; t < tentativas; t++) {
    const r = tentarMontar(ordemDaTentativa(escolhidos, t, rng), rng, maxColunas);
    const { largura, altura } = medidas(r.limites);
    const nota = r.colocadas.length * 1000 - largura * altura - Math.max(0, largura - altura) * 4;
    if (!melhor || nota > melhor.nota) melhor = { ...r, nota, largura, altura };
  }

  const celulas = preencherGrade(melhor);
  const { horizontais, verticais } = numerar(melhor, celulas);
  return {
    linhas: melhor.altura,
    colunas: melhor.largura,
    celulas,
    horizontais,
    verticais,
    fora: melhor.fora.map(f => f.texto),
  };
}
