// Figuras próprias do Imprime Aí, desenhadas à mão em SVG (traço simples, boas para colorir).
// Não há imagem de terceiros aqui. Cada figura é o miolo de um <svg viewBox="0 0 64 64">.
const P = d => `<path d="${d}"/>`;
const C = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}"${extra}/>`;
const CHEIO = ' fill="currentColor" stroke="none"';

export const FIGURAS = {
  sol:
    C(32, 32, 11) + P('M32 6v9M32 49v9M6 32h9M49 32h9M13.6 13.6l6.4 6.4M44 44l6.4 6.4M50.4 13.6L44 20M20 44l-6.4 6.4'),
  lua: P('M40 8A24 24 0 1 0 54 44A19 19 0 0 1 40 8z'),
  estrela:
    '<polygon points="32,10 37.9,25.9 54.8,26.6 41.5,37.1 46.1,53.4 32,44 17.9,53.4 22.5,37.1 9.2,26.6 26.1,25.9"/>',
  casa: P('M6 32L32 10l26 22M13 27v27h38V27M27 54V40h10v14') + '<rect x="40" y="34" width="7" height="7"/>',
  bola: C(32, 32, 22) + P('M32 10c-11 9-11 35 0 44M32 10c11 9 11 35 0 44M10 32h44'),
  flor:
    C(32, 24, 5) +
    C(32, 13, 6) +
    C(42.5, 20.6, 6) +
    C(38.5, 32.9, 6) +
    C(25.5, 32.9, 6) +
    C(21.5, 20.6, 6) +
    P('M32 39v19M32 52c6-8 14-6 14-6s-4 8-14 6'),
  arvore: P(
    'M28 58V41h8v17zM32 6c-10 0-16 7-15 14-7 2-9 12-3 17 5 4 12 4 18 3 6 1 13 1 18-3 6-5 4-15-3-17 1-7-5-14-15-14z'
  ),
  maca: P(
    'M32 20c-6-5-18-3-18 12 0 12 8 24 14 24 2 0 3-1 4-1s2 1 4 1c6 0 14-12 14-24 0-15-12-17-18-12zM32 20c0-6 2-10 5-12M38 12c4-3 8-2 10 0-3 3-7 3-10 0z'
  ),
  uva:
    [17, 27, 37, 47].map(x => C(x, 24, 5)).join('') +
    [22, 32, 42].map(x => C(x, 33, 5)).join('') +
    C(27, 42, 5) +
    C(37, 42, 5) +
    C(32, 51, 5) +
    P('M32 19V8M32 10c5-4 10-3 12-1-3 4-8 4-12 1z'),
  ovo: P('M32 8c-10 0-18 16-18 28a18 18 0 0 0 36 0c0-12-8-28-18-28z'),
  copo: P('M18 10h28l-4 44H22zM19.5 24h25'),
  livro: P('M32 16c-6-4-14-5-22-4v36c8-1 16 0 22 4 6-4 14-5 22-4V12c-8-1-16 0-22 4zM32 16v36'),
  mesa: P('M8 22h48v6H8zM14 28v26M50 28v26'),
  nuvem: P('M18 46a10 10 0 0 1 0-20 14 14 0 0 1 27-3 11 11 0 0 1 1 23z'),
  pipa: P('M32 6l16 20-16 24-16-24zM32 6v44M16 26h32M32 50c-5 3 5 5 0 9'),
  dado:
    '<rect x="12" y="12" width="40" height="40" rx="6"/>' +
    [
      [22, 22],
      [42, 22],
      [32, 32],
      [22, 42],
      [42, 42],
    ]
      .map(([x, y]) => C(x, y, 3, CHEIO))
      .join(''),
  bolo: P('M12 54V34h40v20zM12 44c5 4 8-4 13 0s8-4 14 0 8-4 13 0M32 34V23M32 22c-4-3 0-6 0-9 0 3 4 6 0 9z'),
  vela: '<rect x="24" y="27" width="16" height="29" rx="2"/>' + P('M32 27v-5M32 21c-5-4 0-9 0-14 0 5 5 10 0 14z'),
  chave: C(20, 32, 10) + P('M30 32h26M48 32v8M56 32v6'),
  sino: P('M32 10c-10 0-14 8-14 18v10l-6 8h40l-6-8V28c0-10-4-18-14-18zM27 46a5 5 0 0 0 10 0M32 6v4'),
  peixe: P('M8 32c8-12 24-14 36-2l10-8v20l-10-8C32 46 16 44 8 32z') + C(20, 30, 1.8, CHEIO),
  barco: P('M8 40h48l-8 12H16zM32 40V8M32 10l16 24H32M32 16L20 34h12'),
  gato:
    C(32, 37, 18) +
    P(
      'M17 27l-2-17 12 9M47 27l2-17-12 9M30 40h4l-2 2zM32 42c-2 4-5 3-6 2M32 42c2 4 5 3 6 2M9 37h10M45 37h10M10 44l9-2M54 44l-9-2'
    ) +
    C(25, 34, 1.8, CHEIO) +
    C(39, 34, 1.8, CHEIO),
  coracao: P('M32 54C12 40 8 28 12 20c4-8 15-8 20 0 5-8 16-8 20 0 4 8 0 20-20 34z'),
  lapis: P('M12 52l4-14L44 10l10 10-28 28zM16 38l10 10M38 16l10 10'),
  balao: '<ellipse cx="32" cy="26" rx="16" ry="19"/>' + P('M29 45h6l-3 4zM32 49c-3 4 3 6 0 10'),
  escada: P('M20 6v52M44 6v52M20 14h24M20 26h24M20 38h24M20 50h24'),
  janela: '<rect x="10" y="10" width="44" height="44" rx="2"/>' + P('M32 10v44M10 32h44'),
  bandeira: P('M14 58V8M14 10h36l-8 12 8 12H14'),
  relogio: C(32, 32, 24) + P('M32 16v16l10 6'),
  anel: C(32, 40, 16) + P('M26 25l-4-8 4-6h12l4 6-4 8'),
  xicara: P('M12 22h32v16a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14zM44 26h4a6 6 0 0 1 0 12h-4M8 58h40'),
  porta: '<rect x="16" y="6" width="32" height="52" rx="2"/>' + C(41, 34, 2, CHEIO),
  olho: P('M6 32c8-12 18-16 26-16s18 4 26 16c-8 12-18 16-26 16S14 44 6 32z') + C(32, 32, 8) + C(32, 32, 2.5, CHEIO),
  cadeado: '<rect x="14" y="28" width="36" height="28" rx="4"/>' + P('M22 28v-8a10 10 0 0 1 20 0v8M32 39v7'),
  guardachuva: P('M6 32a26 26 0 0 1 52 0zM32 32v20a5 5 0 0 1-10 0M32 6V3'),
  carta: '<rect x="8" y="16" width="48" height="32" rx="2"/>' + P('M8 18l24 18 24-18'),
  vaso: P('M18 32h28l-4 24H22zM14 26h36v6H14zM32 26V12M32 18c-6-1-9-5-9-9 5 0 9 3 9 9zM32 15c6-1 9-5 9-9-5 0-9 3-9 9z'),
  pirulito: C(32, 22, 14) + P('M32 36v22M32 22a5 5 0 1 1 5-5'),
  sorvete: P('M20 28l12 30 12-30zM18 28a14 14 0 0 1 28 0z'),
  pera: P('M32 14c-5 0-7 5-7 10 0 5-9 9-9 19a16 13 0 0 0 32 0c0-10-9-14-9-19 0-5-2-10-7-10zM32 14V7'),
  caixa: P('M10 22l22-10 22 10v24L32 56 10 46zM10 22l22 10 22-10M32 32v24'),
  fogo: P('M32 6c2 10 14 14 14 30a14 14 0 0 1-28 0c0-8 4-10 6-16 2 4 4 5 6 5-2-8 0-14 2-19z'),
  gota: P('M32 6c8 12 16 22 16 32a16 16 0 0 1-32 0c0-10 8-20 16-32z'),
  folha: P('M10 54c0-26 14-42 44-44 0 28-16 44-44 44zM10 54L40 24'),
  raio: P('M36 4L14 36h14l-4 24 26-34H34z'),
};

/** SVG completo de uma figura (traço na cor do texto). */
export function figuraSvg(id, classe = 'figura') {
  const miolo = FIGURAS[id];
  if (!miolo) return '';
  return `<svg class="${classe}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${miolo}</svg>`;
}
