// Arithmetic: options, draw and sheets.
import * as ar from '../arithmetic.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

const CONTENTS = [
  ...Object.entries(ar.OPERATIONS).map(([k, v]) => [k, v.label]),
  ...Object.entries(ar.GRADES).map(([k, v]) => [`ano${k}`, `Mistura do ${v.label}`]),
];

/** How many sums fit and in how many columns: long sums and long divisions need more room for the working. */
function sheetSpace(mix, format) {
  const heavy = mix.some(([op, n]) => (op === 'divisao' && n >= 3) || (op === 'multiplicacao' && n >= 5));
  const long = mix.some(([op, n]) => n >= 5 || (op === 'multiplicacao' && n >= 4));
  if (format !== 'armada') return long || heavy ? { columns: 2, quantity: 20 } : { columns: 3, quantity: 30 };
  if (heavy) return { columns: 3, quantity: 9 };
  return long ? { columns: 3, quantity: 12 } : { columns: 4, quantity: 20 };
}

export const arithmetic = {
  name: 'Continhas',
  defaults: { ...common, op: 'adicao', n: '3', f: 'armada', r: 'tanto', q: 'auto' },
  controls: p => {
    const list = [{ id: 'op', label: 'Conteúdo', options: CONTENTS }];
    const mix = p.op.startsWith('ano');
    if (!mix) {
      list.push({
        id: 'n',
        label: 'Dificuldade',
        options: Object.entries(ar.LEVELS[p.op] || ar.LEVELS.adicao).map(([k, v]) => [k, `${k}. ${v.label}`]),
      });
    }
    list.push({
      id: 'f',
      label: 'Formato',
      options: [
        ['armada', 'Conta armada (na vertical)'],
        ['linha', 'Em linha (12 + 7 = ___)'],
        ['lacuna', 'Com lacuna (12 + ___ = 19)'],
      ],
    });
    const def = !mix && (ar.LEVELS[p.op] || {})[p.n];
    if (mix || (def && def.regroups)) {
      list.push({
        id: 'r',
        label: 'Reagrupamento ("vai um" e "pedir emprestado")',
        options: [
          ['tanto', 'Com e sem, misturado'],
          ['com', 'Só contas com reagrupamento'],
          ['sem', 'Só contas sem reagrupamento'],
        ],
      });
    }
    list.push({
      id: 'q',
      label: 'Quantidade de contas',
      options: [
        ['auto', 'Automática'],
        ['8', '8'],
        ['12', '12'],
        ['16', '16'],
        ['20', '20'],
        ['24', '24'],
        ['30', '30'],
      ],
    });
    list.push(TITLE, HEADER_ROW);
    return list;
  },
  plan(p) {
    const grade = p.op.startsWith('ano') ? ar.GRADES[p.op.slice(3)] : null;
    const op = ar.OPERATIONS[p.op] ? p.op : 'adicao';
    const level = ar.LEVELS[op][p.n] ? Number(p.n) : 3;
    const mix = grade ? grade.mix : [[op, level]];
    const format = ['armada', 'linha', 'lacuna'].includes(p.f) ? p.f : 'armada';
    let { columns, quantity } = sheetSpace(mix, format);
    if (p.q !== 'auto' && Number(p.q) > 0) quantity = Math.min(30, Number(p.q));
    if (format === 'armada' && quantity > 24) columns = Math.max(columns, 5);
    return { grade, op, level, mix, format, columns, quantity };
  },
  generate(p) {
    const pl = this.plan(p);
    const sums = ar.generateSums({
      mix: pl.mix,
      regrouping: p.r,
      quantity: pl.quantity,
      blank: pl.format === 'lacuna',
      seed: p.s,
    });
    return { ...pl, sums };
  },
  render(p, data) {
    const g = this.generate(p);
    const contentName = g.grade
      ? `Continhas do ${g.grade.label}`
      : `${ar.OPERATIONS[g.op].label}: ${ar.LEVELS[g.op][g.level].label}`;
    const title = p.titulo || contentName;
    const instruction =
      g.format === 'lacuna'
        ? 'Descubra o número que falta em cada conta.'
        : g.format === 'armada'
          ? 'Resolva as contas. Use o espaço em branco para o rascunho.'
          : 'Resolva as contas e escreva o resultado.';
    const b = base(p, data, { title });
    const body = withAnswers =>
      d.sumsHtml(g.sums, {
        format: g.format === 'armada' ? 'stacked' : 'inline',
        answerKey: withAnswers,
        columns: g.columns,
      });
    return {
      title,
      sheets: [d.sheet({ ...b, instruction, body: body(false) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: body(true) })],
    };
  },
};
