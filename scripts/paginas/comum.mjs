// Listas que várias páginas usam: geradores, jogos, ícones, cartões e links.
import { esc } from '../util.mjs';
import { proximaOcorrencia } from '../../src/lib/datas.js';

// Ícones próprios (traço simples) dos nove geradores
const I = miolo =>
  `<svg class="mini" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${miolo}</svg>`;
export const ICONES = {
  'caca-palavras': I(
    '<rect x="5" y="5" width="38" height="38" rx="5"/><path d="M12 15h4M22 15h4M32 15h4M12 33h4M32 33h4M22 33h4"/><rect x="9" y="20" width="30" height="8" rx="4" fill="currentColor" fill-opacity=".22"/><path d="M13 24h3M22.5 24h3M32 24h3"/>'
  ),
  cruzadinha: I('<path d="M5 17h38v10H5zM19 5h10v38H19z"/><path d="M12 17v10M36 17v10M19 34h10M19 12h10"/>'),
  sudoku: I(
    '<rect x="5" y="5" width="38" height="38" rx="4"/><path d="M17.7 5v38M30.3 5v38M5 17.7h38M5 30.3h38"/><path d="M10 10l3 3M34 34h4"/><circle cx="24" cy="24" r="2.4" fill="currentColor"/>'
  ),
  labirinto: I('<path d="M12 5h31v38H5V12"/><path d="M5 5v0M14 14h20v20H14V22M22 22h4v4"/>'),
  continhas: I('<path d="M10 14h10M15 9v10M28 14h10M11 30l8 8M19 30l-8 8M28 31h10M28 37h10"/>'),
  tabuada: I(
    '<rect x="6" y="6" width="36" height="36" rx="5"/><path d="M17 18l8 8M25 18l-8 8M30 20h6M30 25h6M14 33h20"/>'
  ),
  caligrafia: I(
    '<path d="M4 34h40M4 14h40" stroke-width="1.6"/><path d="M4 24h40" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M9 33c5-2 8-9 8-14s-5-4-5 2c0 9 6 13 11 13s6-5 6-9-5-3-5 1 4 8 9 8 6-3 8-5"/>'
  ),
  bingo: I(
    '<rect x="6" y="8" width="36" height="32" rx="4"/><path d="M6 18h36M18 18v22M30 18v22M6 29h36"/><circle cx="24" cy="23.5" r="2.6" fill="currentColor"/><circle cx="36" cy="34.5" r="2.6" fill="currentColor"/><circle cx="12" cy="34.5" r="2.6" fill="currentColor"/>'
  ),
  alfabetizacao: I(
    '<path d="M6 36l7-22h2l7 22M9 28h10"/><rect x="27" y="14" width="15" height="22" rx="3"/><path d="M31 21h7M31 26h7M31 31h4"/>'
  ),
};

export const GERADORES = [
  [
    'caca-palavras',
    '/caca-palavras/',
    'Caça-palavras',
    'caca',
    'Com as suas palavras ou em dezenas de temas. Três níveis e letras grandes.',
  ],
  [
    'cruzadinha',
    '/cruzadinha/',
    'Cruzadinha',
    'cruz',
    'Escreva palavra e dica: o encaixe e a numeração são automáticos.',
  ],
  ['sudoku', '/sudoku/', 'Sudoku', 'sudoku', '4 × 4 e 6 × 6 para crianças, 9 × 9 em três níveis. Solução única.'],
  ['labirinto', '/labirinto/', 'Labirinto', 'lab', 'Do fácil ao muito difícil, com o caminho desenhado no gabarito.'],
  ['continhas', '/continhas/', 'Continhas', 'contas', 'As quatro operações, armadas ou em linha, do 1º ao 5º ano.'],
  ['tabuada', '/tabuada/', 'Tabuada', 'tab', 'Do 1 ao 10, tabela completa, embaralhada e treino online.'],
  [
    'caligrafia',
    '/caligrafia/',
    'Caligrafia',
    'cali',
    'Letras, sílabas, nomes e frases pontilhadas, em cursiva ou bastão.',
  ],
  ['bingo', '/bingo/', 'Bingo', 'bingo', 'Cartelas diferentes de números, letras, sílabas, tabuada e palavras.'],
  [
    'alfabetizacao',
    '/alfabetizacao/',
    'Alfabetização',
    'alfa',
    'Vogais, sílabas, letra inicial e ligue palavra e figura.',
  ],
];

export const JOGOS = [
  ['caca-palavras', 'Caça-palavras', 'caca', 'Arraste o dedo sobre cada palavra.'],
  ['sudoku', 'Sudoku', 'sudoku', 'Teclado numérico na tela e progresso salvo.'],
  ['cruzadinha', 'Cruzadinha', 'cruz', 'Toque na dica e digite a resposta.'],
  ['labirinto', 'Labirinto', 'lab', 'Leve a bolinha até a estrela.'],
  ['tabuada', 'Treino de tabuada', 'tab', '20 perguntas contra o relógio.'],
];

export const cartoes = (u, lista = GERADORES) =>
  `<ul class="grade-cartoes">${lista.map(([id, caminho, nome, cor, texto]) => `<li><a class="cartao cor-${cor}" href="${u(caminho)}">${ICONES[id]}<h3>${esc(nome)}</h3><p>${esc(texto)}</p></a></li>`).join('')}</ul>`;
export const links = (u, lista) =>
  `<ul class="lista-links">${lista.map(([c, r]) => `<li><a href="${u(c)}">${esc(r)}</a></li>`).join('')}</ul>`;
export const blocoDia = u =>
  `<ul class="dia">${JOGOS.map(([id, nome]) => `<li><a href="${u(`/jogar/${id}/`)}"><b>${esc(nome)}</b><small data-seq-jogo="${id}">Desafio de hoje</small></a></li>`).join('')}</ul>`;

/** Datas ordenadas pela próxima ocorrência a partir do dia do build. */
export function datasOrdenadas(datas, hoje) {
  return Object.entries(datas)
    .map(([slug, d]) => ({ slug, ...d, proxima: proximaOcorrencia(d.regra, hoje) }))
    .sort((a, b) => a.proxima - b.proxima);
}

export const AVISO_ANO =
  '<p class="nota">A distribuição por ano escolar é uma sugestão do site, feita a partir do que costuma ser trabalhado em cada etapa. Ela não é um documento oficial: ajuste a dificuldade ao ritmo da sua turma ou do seu filho.</p>';
