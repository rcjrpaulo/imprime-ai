// Gerador de cruzadinha (palavras cruzadas) a partir de uma lista palavra + dica.
import { criarRng } from './rng.js';
import { chavePalavra, exibirPalavra } from './texto.js';

const chaveCel = (l, c) => l * 1000 + c;

function tentarMontar(itens, rng, maxColunas) {
  const celulas = new Map(); // chave -> { letra, h: bool, v: bool }
  const colocadas = [];
  const limites = { l0: 0, l1: 0, c0: 0, c1: 0 };
  const ler = (l, c) => celulas.get(chaveCel(l, c));

  const valida = (chave, l, c, horizontal) => {
    const dl = horizontal ? 0 : 1,
      dc = horizontal ? 1 : 0;
    if (ler(l - dl, c - dc) || ler(l + dl * chave.length, c + dc * chave.length)) return -1;
    let cruzamentos = 0;
    for (let i = 0; i < chave.length; i++) {
      const cl = l + dl * i,
        cc = c + dc * i;
      const atual = ler(cl, cc);
      if (atual) {
        if (atual.letra !== chave[i]) return -1;
        if (horizontal ? atual.h : atual.v) return -1; // sobreposição na mesma direção
        cruzamentos++;
      } else if (ler(cl + dc, cc + dl) || ler(cl - dc, cc - dl)) {
        return -1; // encostaria de lado em outra palavra
      }
    }
    return cruzamentos;
  };

  const gravar = (item, l, c, horizontal) => {
    const dl = horizontal ? 0 : 1,
      dc = horizontal ? 1 : 0;
    for (let i = 0; i < item.chave.length; i++) {
      const k = chaveCel(l + dl * i, c + dc * i);
      const atual = celulas.get(k) || { letra: item.chave[i], h: false, v: false };
      if (horizontal) atual.h = true;
      else atual.v = true;
      celulas.set(k, atual);
    }
    const fl = l + dl * (item.chave.length - 1),
      fc = c + dc * (item.chave.length - 1);
    limites.l0 = Math.min(limites.l0, l);
    limites.l1 = Math.max(limites.l1, fl);
    limites.c0 = Math.min(limites.c0, c);
    limites.c1 = Math.max(limites.c1, fc);
    colocadas.push({ ...item, l, c, horizontal });
  };

  const opcoes = item => {
    const lista = [];
    for (const p of colocadas) {
      for (let i = 0; i < p.chave.length; i++) {
        for (let j = 0; j < item.chave.length; j++) {
          if (p.chave[i] !== item.chave[j]) continue;
          const horizontal = !p.horizontal;
          const l = p.horizontal ? p.l - j : p.l + i;
          const c = p.horizontal ? p.c + i : p.c - j;
          const cruz = valida(item.chave, l, c, horizontal);
          if (cruz < 1) continue;
          const fl = horizontal ? l : l + item.chave.length - 1;
          const fc = horizontal ? c + item.chave.length - 1 : c;
          const largura = Math.max(limites.c1, fc) - Math.min(limites.c0, c) + 1;
          const altura = Math.max(limites.l1, fl) - Math.min(limites.l0, l) + 1;
          if (largura > maxColunas) continue;
          lista.push({ l, c, horizontal, nota: cruz * 12 - largura * 1.3 - altura + rng.prox() * 3 });
        }
      }
    }
    return lista;
  };

  let pendentes = itens.slice();
  const primeiro = pendentes.shift();
  gravar(primeiro, 0, 0, primeiro.chave.length <= maxColunas);
  let progresso = true;
  while (pendentes.length && progresso) {
    progresso = false;
    const sobra = [];
    for (const item of pendentes) {
      const ops = opcoes(item);
      if (!ops.length) {
        sobra.push(item);
        continue;
      }
      ops.sort((a, b) => b.nota - a.nota);
      gravar(item, ops[0].l, ops[0].c, ops[0].horizontal);
      progresso = true;
    }
    pendentes = sobra;
  }
  return { colocadas, fora: pendentes, limites, celulas };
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
  const vistas = new Set();
  const validos = [];
  for (const it of itens) {
    const chave = chavePalavra(it.palavra);
    if (chave.length < 2 || chave.length > maxColunas || !it.dica || vistas.has(chave)) continue;
    vistas.add(chave);
    validos.push({ texto: exibirPalavra(it.palavra), chave, dica: String(it.dica).trim() });
  }
  const escolhidos = rng.embaralhar(validos).slice(0, maxPalavras);
  if (!escolhidos.length) return { linhas: 0, colunas: 0, celulas: [], horizontais: [], verticais: [], fora: [] };

  let melhor = null;
  for (let t = 0; t < tentativas; t++) {
    // Primeira tentativa: maiores primeiro. Demais: ordem embaralhada com leve preferência pelas maiores.
    const ordem =
      t === 0
        ? escolhidos.slice().sort((a, b) => b.chave.length - a.chave.length)
        : escolhidos
            .map(it => ({ it, peso: it.chave.length + rng.prox() * 6 }))
            .sort((a, b) => b.peso - a.peso)
            .map(x => x.it);
    const r = tentarMontar(ordem, rng, maxColunas);
    const largura = r.limites.c1 - r.limites.c0 + 1,
      altura = r.limites.l1 - r.limites.l0 + 1;
    const nota = r.colocadas.length * 1000 - largura * altura - Math.max(0, largura - altura) * 4;
    if (!melhor || nota > melhor.nota) melhor = { ...r, nota, largura, altura };
  }

  const { limites, largura, altura } = melhor;
  const celulas = Array.from({ length: altura }, () => Array(largura).fill(null));
  for (const p of melhor.colocadas) {
    for (let i = 0; i < p.chave.length; i++) {
      const l = p.l - limites.l0 + (p.horizontal ? 0 : i),
        c = p.c - limites.c0 + (p.horizontal ? i : 0);
      celulas[l][c] = celulas[l][c] || { letra: p.chave[i] };
    }
  }
  // Numeração: da esquerda para a direita, de cima para baixo; palavras que começam na mesma casa dividem o número.
  const inicio = new Map();
  for (const p of melhor.colocadas) {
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
    for (const p of inicio.get(k)) {
      (p.horizontal ? horizontais : verticais).push({
        numero,
        dica: p.dica,
        texto: p.texto,
        chave: p.chave,
        l,
        c,
        tamanho: p.chave.length,
      });
    }
  }
  return { linhas: altura, colunas: largura, celulas, horizontais, verticais, fora: melhor.fora.map(f => f.texto) };
}
