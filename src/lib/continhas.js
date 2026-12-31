// Gerador de continhas (adição, subtração, multiplicação e divisão) e de tabuada.
import { criarRng } from './rng.js';

export const OPERACOES = {
  adicao: { rotulo: 'Adição', sinal: '+', verbo: 'somar' },
  subtracao: { rotulo: 'Subtração', sinal: '−', verbo: 'subtrair' },
  multiplicacao: { rotulo: 'Multiplicação', sinal: '×', verbo: 'multiplicar' },
  divisao: { rotulo: 'Divisão', sinal: '÷', verbo: 'dividir' },
};

// Cinco níveis por operação. "gerar" devolve os termos; o resultado é calculado depois.
export const NIVEIS = {
  adicao: {
    1: {
      rotulo: 'somas até 10',
      gerar: r => {
        const a = r.entre(1, 9);
        return { a, b: r.entre(1, 10 - a) };
      },
    },
    2: {
      rotulo: 'somas até 20',
      gerar: r => {
        const a = r.entre(2, 18);
        return { a, b: r.entre(Math.max(1, 11 - a), Math.min(10, 20 - a)) };
      },
    },
    3: { rotulo: 'números de 2 algarismos', reagrupa: true, gerar: r => ({ a: r.entre(10, 99), b: r.entre(10, 99) }) },
    4: {
      rotulo: 'números de 3 algarismos',
      reagrupa: true,
      gerar: r => ({ a: r.entre(100, 999), b: r.entre(100, 999) }),
    },
    5: {
      rotulo: 'números de 4 e 5 algarismos',
      reagrupa: true,
      gerar: r => ({ a: r.entre(1000, 99999), b: r.entre(1000, 99999) }),
    },
  },
  subtracao: {
    1: {
      rotulo: 'números até 10',
      gerar: r => {
        const a = r.entre(2, 10);
        return { a, b: r.entre(1, a - 1) };
      },
    },
    2: {
      rotulo: 'números até 20',
      gerar: r => {
        const a = r.entre(11, 20);
        return { a, b: r.entre(1, 10) };
      },
    },
    3: {
      rotulo: 'números de 2 algarismos',
      reagrupa: true,
      gerar: r => {
        const a = r.entre(21, 99);
        return { a, b: r.entre(10, a - 1) };
      },
    },
    4: {
      rotulo: 'números de 3 algarismos',
      reagrupa: true,
      gerar: r => {
        const a = r.entre(200, 999);
        return { a, b: r.entre(100, a - 1) };
      },
    },
    5: {
      rotulo: 'números de 4 e 5 algarismos',
      reagrupa: true,
      gerar: r => {
        const a = r.entre(2000, 99999);
        return { a, b: r.entre(1000, a - 1) };
      },
    },
  },
  multiplicacao: {
    1: { rotulo: 'tabuadas do 2, do 5 e do 10', gerar: r => ({ a: r.escolher([2, 5, 10]), b: r.entre(1, 10) }) },
    2: { rotulo: 'tabuadas do 2 ao 5', gerar: r => ({ a: r.entre(2, 5), b: r.entre(1, 10) }) },
    3: { rotulo: 'tabuadas do 2 ao 10', gerar: r => ({ a: r.entre(2, 10), b: r.entre(2, 10) }) },
    4: { rotulo: 'número de 2 ou 3 algarismos × 1 algarismo', gerar: r => ({ a: r.entre(12, 999), b: r.entre(2, 9) }) },
    5: {
      rotulo: 'número de 2 ou 3 algarismos × 2 algarismos',
      gerar: r => ({ a: r.entre(12, 999), b: r.entre(11, 99) }),
    },
  },
  divisao: {
    1: {
      rotulo: 'por 2, 5 e 10 (exata)',
      gerar: r => {
        const b = r.escolher([2, 5, 10]);
        return { a: b * r.entre(1, 10), b };
      },
    },
    2: {
      rotulo: 'dentro da tabuada (exata)',
      gerar: r => {
        const b = r.entre(2, 9);
        return { a: b * r.entre(2, 10), b };
      },
    },
    3: {
      rotulo: 'por 1 algarismo (exata)',
      gerar: r => {
        const b = r.entre(2, 9);
        return { a: b * r.entre(11, Math.floor(999 / b)), b };
      },
    },
    4: {
      rotulo: 'por 1 algarismo (com resto)',
      gerar: r => {
        const b = r.entre(2, 9);
        return { a: b * r.entre(5, Math.floor(990 / b)) + r.entre(1, b - 1), b };
      },
    },
    5: {
      rotulo: 'por 2 algarismos',
      gerar: r => {
        const b = r.entre(11, 99);
        return { a: b * r.entre(3, Math.floor(9000 / b)) + (r.chance(0.5) ? r.entre(1, b - 1) : 0), b };
      },
    },
  },
};

// Sugestão de conteúdo por ano escolar (critério do site, não é norma oficial).
export const ANOS = {
  1: {
    rotulo: '1º ano',
    mistura: [
      ['adicao', 1],
      ['subtracao', 1],
      ['adicao', 2],
      ['subtracao', 2],
    ],
    formato: 'linha',
  },
  2: {
    rotulo: '2º ano',
    mistura: [
      ['adicao', 3],
      ['subtracao', 3],
      ['adicao', 3],
      ['multiplicacao', 1],
    ],
    formato: 'armada',
  },
  3: {
    rotulo: '3º ano',
    mistura: [
      ['adicao', 4],
      ['subtracao', 4],
      ['multiplicacao', 3],
      ['divisao', 2],
    ],
    formato: 'armada',
  },
  4: {
    rotulo: '4º ano',
    mistura: [
      ['adicao', 5],
      ['subtracao', 5],
      ['multiplicacao', 4],
      ['divisao', 3],
    ],
    formato: 'armada',
  },
  5: {
    rotulo: '5º ano',
    mistura: [
      ['multiplicacao', 5],
      ['divisao', 5],
      ['subtracao', 5],
      ['divisao', 4],
    ],
    formato: 'armada',
  },
};

/** A conta precisa de reagrupamento ("vai um" na adição, "pedir emprestado" na subtração)? */
export function temReagrupamento(op, a, b) {
  let x = a,
    y = b;
  while (x > 0 || y > 0) {
    const dx = x % 10,
      dy = y % 10;
    if (op === 'adicao' && dx + dy >= 10) return true;
    if (op === 'subtracao' && dx < dy) return true;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return false;
}

export function calcular(op, a, b) {
  if (op === 'adicao') return { resultado: a + b, resto: 0 };
  if (op === 'subtracao') return { resultado: a - b, resto: 0 };
  if (op === 'multiplicacao') return { resultado: a * b, resto: 0 };
  return { resultado: Math.floor(a / b), resto: a % b };
}

/** A mesma conta com as parcelas trocadas (3 + 5 e 5 + 3) conta como repetida. */
const chaveDaConta = (op, a, b) =>
  op === 'adicao' || op === 'multiplicacao' ? `${op}:${Math.min(a, b)}:${Math.max(a, b)}` : `${op}:${a}:${b}`;

/** Sorteia uma conta com o reagrupamento pedido, sem repetir as que já saíram enquanto houver alternativas. */
function sortearConta(op, nivel, reagrupamento, vistas, rng) {
  const def = NIVEIS[op][nivel];
  const filtra = def.reagrupa && reagrupamento !== 'tanto';
  let escolhida;
  for (let t = 0; t < 4000; t++) {
    const { a, b } = def.gerar(rng);
    if (filtra && temReagrupamento(op, a, b) !== (reagrupamento === 'com')) continue;
    escolhida = { a, b };
    const chave = chaveDaConta(op, a, b);
    if (vistas.has(chave) && t < 200) continue;
    vistas.add(chave);
    break;
  }
  return escolhida;
}

/**
 * Gera uma lista de contas.
 * @param {object} o
 * @param {[string, number][]} o.mistura pares [operação, nível]; as contas alternam entre eles
 * @param {'com'|'sem'|'tanto'} [o.reagrupamento='tanto'] vale para adição e subtração a partir do nível 3
 * @param {number} o.quantidade
 * @param {boolean} [o.lacuna=false] esconde um dos termos em vez do resultado
 * @param {string} o.semente
 */
export function gerarContinhas({ mistura, reagrupamento = 'tanto', quantidade = 20, lacuna = false, semente = 'a' }) {
  const rng = criarRng(`contas:${semente}:${JSON.stringify(mistura)}:${reagrupamento}:${quantidade}:${lacuna}`);
  const vistas = new Set();
  const contas = [];
  for (let i = 0; i < quantidade; i++) {
    const [op, nivel] = mistura[i % mistura.length];
    const { a, b } = sortearConta(op, nivel, reagrupamento, vistas, rng);
    const conta = { op, sinal: OPERACOES[op].sinal, a, b, ...calcular(op, a, b), lacuna: null };
    if (lacuna && conta.resto === 0) conta.lacuna = rng.chance(0.5) ? 'a' : 'b';
    contas.push(conta);
  }
  return contas;
}

/**
 * Fatos de tabuada.
 * @param {object} o
 * @param {number[]} o.tabuadas quais tabuadas entram (1 a 10)
 * @param {'ordem'|'embaralhada'} o.modo
 * @param {number} [o.quantidade] no modo embaralhada, quantos fatos sortear
 * @param {string} o.semente
 */
export function gerarTabuada({ tabuadas, modo = 'ordem', quantidade, semente = 'a' }) {
  const todos = [];
  for (const a of tabuadas) for (let b = 1; b <= 10; b++) todos.push({ a, b, resultado: a * b });
  if (modo === 'ordem') return todos;
  const rng = criarRng(`tabuada:${semente}:${tabuadas.join(',')}:${quantidade}`);
  let fatos = rng.embaralhar(todos);
  const n = quantidade || fatos.length;
  while (fatos.length < n) fatos = fatos.concat(rng.embaralhar(todos));
  return fatos.slice(0, n);
}

/** Próxima pergunta do treino online: evita repetir a anterior. */
export function sortearFato(tabuadas, rng, anterior) {
  for (let t = 0; t < 20; t++) {
    const a = rng.escolher(tabuadas),
      b = rng.entre(1, 10);
    if (!anterior || anterior.a !== a || anterior.b !== b) return { a, b, resultado: a * b };
  }
  return { a: tabuadas[0], b: 1, resultado: tabuadas[0] };
}
