// Options and measures that several activities use.

const YES_NO = [
  ['1', 'Sim'],
  ['0', 'Não'],
];
export const HEADER_ROW = { id: 'cab', label: 'Linha de Nome, Data e Turma', options: YES_NO };
export const TITLE = { id: 'titulo', label: 'Título da folha (opcional)', type: 'text', max: 60 };
export const common = { s: 'a', cab: '1', titulo: '' };
/** What every sheet receives: site data, code (seed) and the name line. */
export const base = (p, data, extra = {}) => ({ data, seed: p.s, header: p.cab !== '0', ...extra });
export const SAMPLE_WORDS = [
  'ESCOLA',
  'CADERNO',
  'LÁPIS',
  'BORRACHA',
  'LIVRO',
  'RECREIO',
  'AMIGO',
  'LEITURA',
  'MOCHILA',
  'PROFESSORA',
  'QUADRO',
  'TESOURA',
  'COLA',
  'ESTOJO',
  'RÉGUA',
  'LANCHE',
  'TAREFA',
  'DESENHO',
  'PINTURA',
  'MÚSICA',
];

/** Times table number coming from the options: always from 1 to 10. */
export const tableNumber = (v, fallback) => Math.min(10, Math.max(1, Number(v) || fallback));
export const ONE_TO_TEN = Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)]);
/** Numbers one by one between two limits, in any order: (5, 2) and (2, 5) give [2, 3, 4, 5]. */
export const range = (a, z) => Array.from({ length: Math.abs(z - a) + 1 }, (_, i) => Math.min(a, z) + i);
