// Gerador de números pseudoaleatórios determinístico: a mesma semente (código da folha)
// produz sempre a mesma atividade, no build (Node) e no navegador.

/** Hash de texto em inteiro de 32 bits (xmur3). */
export function hashTexto(texto) {
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) {
    h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

/** Cria um gerador (mulberry32) a partir de uma semente de texto. */
export function criarRng(semente) {
  let a = hashTexto(String(semente));
  const prox = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n) => Math.floor(prox() * n);
  return {
    prox,
    /** inteiro em [0, n) */
    int,
    /** inteiro em [min, max] (inclusive) */
    entre: (min, max) => min + int(max - min + 1),
    escolher: (lista) => lista[int(lista.length)],
    chance: (p) => prox() < p,
    /** devolve uma cópia embaralhada (Fisher-Yates) */
    embaralhar: (lista) => {
      const r = lista.slice();
      for (let i = r.length - 1; i > 0; i--) {
        const j = int(i + 1);
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    },
  };
}

const ALFABETO_SEMENTE = 'abcdefghjkmnpqrstuvwxyz23456789'; // sem 0/o, 1/l/i para não confundir ao ditar

/** Código novo de folha (6 caracteres). Só aqui entra aleatoriedade de verdade. */
export function novaSemente(aleatorio = Math.random) {
  let s = '';
  for (let i = 0; i < 6; i++) s += ALFABETO_SEMENTE[Math.floor(aleatorio() * ALFABETO_SEMENTE.length)];
  return s;
}

/** Semente fixa de um endereço do site: a página estática mostra sempre a mesma folha. */
export function sementeDaPagina(caminho) {
  const rng = criarRng('pagina:' + caminho);
  return novaSemente(rng.prox);
}

/** Data local no formato AAAA-MM-DD. */
export function dataLocal(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Semente do desafio do dia de um jogo. */
export function sementeDoDia(data, jogo) {
  return `dia-${data}-${jogo}`;
}
