// Times tables: options, draw and sheets.
import * as ar from '../arithmetic.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, range, tableNumber, TITLE, ONE_TO_TEN } from './common.js';

export const timesTable = {
  name: 'Tabuada',
  game: 'tabuada',
  defaults: { ...common, modo: 'estudo', n: '2', de: '2', ate: '9' },
  controls: p => {
    const list = [
      {
        id: 'modo',
        label: 'Tipo de folha',
        options: [
          ['estudo', 'Tabuada de um número (ler e completar)'],
          ['embaralhada', 'Tabuada embaralhada (várias)'],
          ['tabela', 'Tabela completa do 1 ao 10 (consulta)'],
          ['pitagoras', 'Tabela de multiplicação para preencher'],
        ],
      },
    ];
    if (p.modo === 'estudo') list.push({ id: 'n', label: 'Tabuada do', options: ONE_TO_TEN });
    if (p.modo === 'embaralhada')
      list.push(
        { id: 'de', label: 'Da tabuada do', options: ONE_TO_TEN },
        { id: 'ate', label: 'Até a tabuada do', options: ONE_TO_TEN }
      );
    list.push(TITLE, HEADER_ROW);
    return list;
  },
  render(p, data) {
    if (p.modo === 'tabela') {
      const title = p.titulo || 'Tabuada completa do 1 ao 10';
      return {
        title,
        sheets: [
          d.sheet({
            ...base(p, data, { title }),
            instruction: 'Tabela para consultar, colar no caderno ou deixar na parede.',
            body: d.fullTableHtml(),
            header: false,
          }),
        ],
        answerKeys: [],
      };
    }
    if (p.modo === 'pitagoras') {
      const title = p.titulo || 'Tabela de multiplicação (tabela pitagórica)';
      const b = base(p, data, { title });
      return {
        title,
        sheets: [
          d.sheet({
            ...b,
            instruction: 'Multiplique o número da linha pelo número da coluna e escreva o resultado em cada quadrinho.',
            body: d.pythagoreanHtml(false),
          }),
        ],
        answerKeys: [d.sheet({ ...b, answerKey: true, body: d.pythagoreanHtml(true) })],
      };
    }
    if (p.modo === 'embaralhada') {
      const a = tableNumber(p.de, 2),
        z = tableNumber(p.ate, 9);
      const tables = range(a, z);
      const facts = ar.generateTimesTable({ tables, mode: 'shuffled', quantity: 45, seed: p.s });
      const title =
        p.titulo ||
        (tables.length === 1
          ? `Tabuada do ${tables[0]} embaralhada`
          : `Tabuada embaralhada do ${tables[0]} ao ${tables[tables.length - 1]}`);
      const b = base(p, data, { title });
      return {
        title,
        sheets: [
          d.sheet({
            ...b,
            instruction: 'Resolva as multiplicações. Marque o tempo e tente melhorar na próxima folha.',
            body: d.shuffledTablesHtml(facts, false),
          }),
        ],
        answerKeys: [d.sheet({ ...b, answerKey: true, body: d.shuffledTablesHtml(facts, true) })],
      };
    }
    const n = tableNumber(p.n, 2);
    const order = ar.generateTimesTable({ tables: [n], mode: 'ordered' });
    const shuffled = ar.generateTimesTable({ tables: [n], mode: 'shuffled', quantity: 10, seed: p.s });
    const title = p.titulo || `Tabuada do ${n}`;
    const b = base(p, data, { title });
    return {
      title,
      sheets: [
        d.sheet({
          ...b,
          instruction: `Estude a tabuada do ${n} e depois complete sem olhar.`,
          body: d.studyTableHtml(n, order, shuffled, false),
        }),
      ],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: d.studyTableHtml(n, order, shuffled, true) })],
    };
  },
};
