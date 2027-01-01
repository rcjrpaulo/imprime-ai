// Generator of sums (addition, subtraction, multiplication and division) and of times tables.
import { createRng } from './rng.js';

export const OPERATIONS = {
  adicao: { label: 'Adição', sign: '+', verb: 'somar' },
  subtracao: { label: 'Subtração', sign: '−', verb: 'subtrair' },
  multiplicacao: { label: 'Multiplicação', sign: '×', verb: 'multiplicar' },
  divisao: { label: 'Divisão', sign: '÷', verb: 'dividir' },
};

// Five levels per operation. "generate" returns the terms; the result is calculated later.
export const LEVELS = {
  adicao: {
    1: {
      label: 'somas até 10',
      generate: r => {
        const a = r.between(1, 9);
        return { a, b: r.between(1, 10 - a) };
      },
    },
    2: {
      label: 'somas até 20',
      generate: r => {
        const a = r.between(2, 18);
        return { a, b: r.between(Math.max(1, 11 - a), Math.min(10, 20 - a)) };
      },
    },
    3: {
      label: 'números de 2 algarismos',
      regroups: true,
      generate: r => ({ a: r.between(10, 99), b: r.between(10, 99) }),
    },
    4: {
      label: 'números de 3 algarismos',
      regroups: true,
      generate: r => ({ a: r.between(100, 999), b: r.between(100, 999) }),
    },
    5: {
      label: 'números de 4 e 5 algarismos',
      regroups: true,
      generate: r => ({ a: r.between(1000, 99999), b: r.between(1000, 99999) }),
    },
  },
  subtracao: {
    1: {
      label: 'números até 10',
      generate: r => {
        const a = r.between(2, 10);
        return { a, b: r.between(1, a - 1) };
      },
    },
    2: {
      label: 'números até 20',
      generate: r => {
        const a = r.between(11, 20);
        return { a, b: r.between(1, 10) };
      },
    },
    3: {
      label: 'números de 2 algarismos',
      regroups: true,
      generate: r => {
        const a = r.between(21, 99);
        return { a, b: r.between(10, a - 1) };
      },
    },
    4: {
      label: 'números de 3 algarismos',
      regroups: true,
      generate: r => {
        const a = r.between(200, 999);
        return { a, b: r.between(100, a - 1) };
      },
    },
    5: {
      label: 'números de 4 e 5 algarismos',
      regroups: true,
      generate: r => {
        const a = r.between(2000, 99999);
        return { a, b: r.between(1000, a - 1) };
      },
    },
  },
  multiplicacao: {
    1: { label: 'tabuadas do 2, do 5 e do 10', generate: r => ({ a: r.pick([2, 5, 10]), b: r.between(1, 10) }) },
    2: { label: 'tabuadas do 2 ao 5', generate: r => ({ a: r.between(2, 5), b: r.between(1, 10) }) },
    3: { label: 'tabuadas do 2 ao 10', generate: r => ({ a: r.between(2, 10), b: r.between(2, 10) }) },
    4: {
      label: 'número de 2 ou 3 algarismos × 1 algarismo',
      generate: r => ({ a: r.between(12, 999), b: r.between(2, 9) }),
    },
    5: {
      label: 'número de 2 ou 3 algarismos × 2 algarismos',
      generate: r => ({ a: r.between(12, 999), b: r.between(11, 99) }),
    },
  },
  divisao: {
    1: {
      label: 'por 2, 5 e 10 (exata)',
      generate: r => {
        const b = r.pick([2, 5, 10]);
        return { a: b * r.between(1, 10), b };
      },
    },
    2: {
      label: 'dentro da tabuada (exata)',
      generate: r => {
        const b = r.between(2, 9);
        return { a: b * r.between(2, 10), b };
      },
    },
    3: {
      label: 'por 1 algarismo (exata)',
      generate: r => {
        const b = r.between(2, 9);
        return { a: b * r.between(11, Math.floor(999 / b)), b };
      },
    },
    4: {
      label: 'por 1 algarismo (com resto)',
      generate: r => {
        const b = r.between(2, 9);
        return { a: b * r.between(5, Math.floor(990 / b)) + r.between(1, b - 1), b };
      },
    },
    5: {
      label: 'por 2 algarismos',
      generate: r => {
        const b = r.between(11, 99);
        return { a: b * r.between(3, Math.floor(9000 / b)) + (r.chance(0.5) ? r.between(1, b - 1) : 0), b };
      },
    },
  },
};

// Suggested content by school grade (the site's own criterion, not an official standard).
export const GRADES = {
  1: {
    label: '1º ano',
    mix: [
      ['adicao', 1],
      ['subtracao', 1],
      ['adicao', 2],
      ['subtracao', 2],
    ],
    format: 'linha',
  },
  2: {
    label: '2º ano',
    mix: [
      ['adicao', 3],
      ['subtracao', 3],
      ['adicao', 3],
      ['multiplicacao', 1],
    ],
    format: 'armada',
  },
  3: {
    label: '3º ano',
    mix: [
      ['adicao', 4],
      ['subtracao', 4],
      ['multiplicacao', 3],
      ['divisao', 2],
    ],
    format: 'armada',
  },
  4: {
    label: '4º ano',
    mix: [
      ['adicao', 5],
      ['subtracao', 5],
      ['multiplicacao', 4],
      ['divisao', 3],
    ],
    format: 'armada',
  },
  5: {
    label: '5º ano',
    mix: [
      ['multiplicacao', 5],
      ['divisao', 5],
      ['subtracao', 5],
      ['divisao', 4],
    ],
    format: 'armada',
  },
};

/** Does the sum need regrouping ("carrying" in addition, "borrowing" in subtraction)? */
export function hasRegrouping(op, a, b) {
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

export function calculate(op, a, b) {
  if (op === 'adicao') return { result: a + b, remainder: 0 };
  if (op === 'subtracao') return { result: a - b, remainder: 0 };
  if (op === 'multiplicacao') return { result: a * b, remainder: 0 };
  return { result: Math.floor(a / b), remainder: a % b };
}

/** The same sum with the terms swapped (3 + 5 and 5 + 3) counts as repeated. */
const sumKey = (op, a, b) =>
  op === 'adicao' || op === 'multiplicacao' ? `${op}:${Math.min(a, b)}:${Math.max(a, b)}` : `${op}:${a}:${b}`;

/**
 * Draws a sum with the requested regrouping, without repeating the ones already drawn while there are
 * alternatives.
 */
function drawSum(op, level, regrouping, seen, rng) {
  const def = LEVELS[op][level];
  const filters = def.regroups && regrouping !== 'tanto';
  let chosen;
  for (let t = 0; t < 4000; t++) {
    const { a, b } = def.generate(rng);
    if (filters && hasRegrouping(op, a, b) !== (regrouping === 'com')) continue;
    chosen = { a, b };
    const key = sumKey(op, a, b);
    if (seen.has(key) && t < 200) continue;
    seen.add(key);
    break;
  }
  return chosen;
}

/**
 * Generates a list of sums.
 * @param {object} o
 * @param {[string, number][]} o.mix pairs [operation, level]; the sums alternate between them
 * @param {'com'|'sem'|'tanto'} [o.regrouping='tanto'] with, without or either; applies to addition and
 * subtraction from level 3 on
 * @param {number} o.quantity
 * @param {boolean} [o.blank=false] hides one of the terms instead of the result
 * @param {string} o.seed
 */
export function generateSums({ mix, regrouping = 'tanto', quantity = 20, blank = false, seed = 'a' }) {
  const rng = createRng(`contas:${seed}:${JSON.stringify(mix)}:${regrouping}:${quantity}:${blank}`);
  const seen = new Set();
  const sums = [];
  for (let i = 0; i < quantity; i++) {
    const [op, level] = mix[i % mix.length];
    const { a, b } = drawSum(op, level, regrouping, seen, rng);
    const sum = { op, sign: OPERATIONS[op].sign, a, b, ...calculate(op, a, b), blank: null };
    if (blank && sum.remainder === 0) sum.blank = rng.chance(0.5) ? 'a' : 'b';
    sums.push(sum);
  }
  return sums;
}

/**
 * Times table facts.
 * @param {object} o
 * @param {number[]} o.tables which tables are included (1 to 10)
 * @param {'ordered'|'shuffled'} o.mode
 * @param {number} [o.quantity] in the shuffled mode, how many facts to draw
 * @param {string} o.seed
 */
export function generateTimesTable({ tables, mode = 'ordered', quantity, seed = 'a' }) {
  const all = [];
  for (const a of tables) for (let b = 1; b <= 10; b++) all.push({ a, b, result: a * b });
  if (mode === 'ordered') return all;
  const rng = createRng(`tabuada:${seed}:${tables.join(',')}:${quantity}`);
  let facts = rng.shuffle(all);
  const n = quantity || facts.length;
  while (facts.length < n) facts = facts.concat(rng.shuffle(all));
  return facts.slice(0, n);
}

/** Next question of the online drill: avoids repeating the previous one. */
export function drawFact(tables, rng, previous) {
  for (let t = 0; t < 20; t++) {
    const a = rng.pick(tables),
      b = rng.between(1, 10);
    if (!previous || previous.a !== a || previous.b !== b) return { a, b, result: a * b };
  }
  return { a: tables[0], b: 1, result: tables[0] };
}
