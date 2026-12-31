// Opções e medidas que várias atividades usam.

const SIM_NAO = [
  ['1', 'Sim'],
  ['0', 'Não'],
];
export const CAB = { id: 'cab', rotulo: 'Linha de Nome, Data e Turma', opcoes: SIM_NAO };
export const TITULO = { id: 'titulo', rotulo: 'Título da folha (opcional)', tipo: 'texto', maximo: 60 };
export const comuns = { s: 'a', cab: '1', titulo: '' };
/** O que toda folha recebe: dados do site, código (semente) e a linha de nome. */
export const base = (p, dados, extra = {}) => ({ dados, semente: p.s, cabecalho: p.cab !== '0', ...extra });
export const PALAVRAS_EXEMPLO = [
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

/** Número de tabuada vindo das opções: sempre de 1 a 10. */
export const lim = (v, pad) => Math.min(10, Math.max(1, Number(v) || pad));
export const UM_A_DEZ = Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)]);
/** Números de 1 em 1 entre dois limites, em qualquer ordem: (5, 2) e (2, 5) dão [2, 3, 4, 5]. */
export const intervalo = (a, z) => Array.from({ length: Math.abs(z - a) + 1 }, (_, i) => Math.min(a, z) + i);
