// Bingo: options, cards, draw slips and sheets.
import * as bg from '../bingo.js';
import { escapeHtml, splitList } from '../text.js';
import * as d from '../drawing.js';
import { common, range, tableNumber, SAMPLE_WORDS, TITLE, ONE_TO_TEN } from './common.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const BINGO_SYLLABLES = [
  'BA',
  'BE',
  'BI',
  'BO',
  'BU',
  'CA',
  'CO',
  'CU',
  'DA',
  'DE',
  'DI',
  'DO',
  'DU',
  'FA',
  'FE',
  'FI',
  'FO',
  'FU',
  'GA',
  'GO',
  'GU',
  'LA',
  'LE',
  'LI',
  'LO',
  'LU',
  'MA',
  'ME',
  'MI',
  'MO',
  'MU',
  'NA',
  'NE',
  'NI',
  'NO',
  'NU',
  'PA',
  'PE',
  'PI',
  'PO',
  'PU',
  'RA',
  'RE',
  'RI',
  'RO',
  'RU',
  'SA',
  'SE',
  'SI',
  'SO',
  'SU',
  'TA',
  'TE',
  'TI',
  'TO',
  'TU',
  'VA',
  'VE',
  'VI',
  'VO',
  'VU',
];
const BINGO_TYPES = {
  75: 'Números de 1 a 75 (clássico, 5 × 5)',
  50: 'Números de 1 a 50 (4 × 4)',
  30: 'Números de 1 a 30 (3 × 3, educação infantil)',
  letras: 'Letras do alfabeto (3 × 3)',
  silabas: 'Sílabas simples (4 × 4)',
  tabuada: 'Tabuada (resultados, 4 × 4)',
  palavras: 'Palavras (3 × 3)',
};

const upToNumber = (max, side, perSheet) => (p, data, quantity) => {
  const items = range(1, max);
  return {
    perSheet,
    cards: bg.generateCards({ items, rows: side, columns: side, quantity, sort: true, seed: p.s }),
    draw: items,
    name: `Bingo de números até ${max}`,
  };
};

function fromTimesTables(p, data, quantity) {
  let tables = range(tableNumber(p.de, 2), tableNumber(p.ate, 5));
  let items = bg.timesTableBingoItems(tables);
  // A 4 × 4 card needs 20 different results: neighbouring tables are added until it is complete
  while (items.length < 20 && tables[tables.length - 1] < 10) {
    tables = [...tables, tables[tables.length - 1] + 1];
    items = bg.timesTableBingoItems(tables);
  }
  while (items.length < 20 && tables[0] > 1) {
    tables = [tables[0] - 1, ...tables];
    items = bg.timesTableBingoItems(tables);
  }
  const results = items.map(x => x.result);
  return {
    perSheet: 4,
    cards: bg.generateCards({
      items: results,
      rows: 4,
      columns: 4,
      quantity,
      sort: true,
      seed: p.s,
    }),
    draw: results,
    questions: items.map(x => x.question),
    name: `Bingo da tabuada do ${tables[0]} ao ${tables[tables.length - 1]}`,
  };
}

function fromWords(p, data, quantity) {
  const own = [...new Set(splitList(p.lista).map(x => x.toUpperCase()))];
  const useOwn = own.length >= 12;
  const ready = data.theme ? data.theme.words : SAMPLE_WORDS;
  const items = useOwn ? own : [...new Set(ready.filter(x => x.length <= 12))];
  return {
    perSheet: 6,
    cards: bg.generateCards({ items, quantity, seed: p.s }),
    draw: items.slice().sort((a, b) => a.localeCompare(b, 'pt-BR')),
    name: data.theme && !useOwn ? `Bingo de palavras: ${data.theme.title}` : 'Bingo de palavras',
  };
}

// Cards and draw of each type of bingo
const DRAWS = {
  75: (p, data, quantity) => ({
    perSheet: 4,
    header: ['B', 'I', 'N', 'G', 'O'],
    cards: bg.generateCards75({ quantity, seed: p.s }),
    draw: range(1, 75),
    name: 'Bingo de números',
  }),
  50: upToNumber(50, 4, 4),
  30: upToNumber(30, 3, 6),
  letras: (p, data, quantity) => ({
    perSheet: 6,
    cards: bg.generateCards({ items: ALPHABET, quantity, seed: p.s }),
    draw: ALPHABET,
    name: 'Bingo de letras',
  }),
  silabas: (p, data, quantity) => ({
    perSheet: 4,
    cards: bg.generateCards({ items: BINGO_SYLLABLES, rows: 4, columns: 4, quantity, seed: p.s }),
    draw: BINGO_SYLLABLES,
    name: 'Bingo de sílabas',
  }),
  tabuada: fromTimesTables,
  palavras: fromWords,
};

export const bingo = {
  name: 'Bingo',
  defaults: { ...common, tipo: '75', q: '8', de: '2', ate: '5', lista: '', cab: '0' },
  controls: (p, data) => {
    const list = [
      { id: 'tipo', label: 'Tipo de bingo', options: Object.entries(BINGO_TYPES) },
      {
        id: 'q',
        label: 'Quantidade de cartelas',
        options: ['4', '8', '12', '16', '20', '24', '30', '36'].map(v => [v, v]),
      },
    ];
    if (p.tipo === 'tabuada')
      list.push(
        { id: 'de', label: 'Da tabuada do', options: ONE_TO_TEN },
        { id: 'ate', label: 'Até a tabuada do', options: ONE_TO_TEN }
      );
    if (p.tipo === 'palavras')
      list.push({
        id: 'lista',
        label: data.theme ? 'Trocar as palavras (opcional)' : 'Suas palavras',
        type: 'area',
        hint: 'Separe por vírgula ou uma por linha. Mínimo de 12 palavras.',
        max: 900,
      });
    list.push(TITLE);
    return list;
  },
  generate(p, data) {
    const quantity = Math.min(36, Math.max(1, Number(p.q) || 8));
    const type = BINGO_TYPES[p.tipo] ? p.tipo : '75';
    return { type, ...DRAWS[type](p, data, quantity) };
  },
  render(p, data) {
    const g = this.generate(p, data);
    const title = p.titulo || g.name;
    const b = { data, seed: p.s, header: false, title };
    const sheets = [];
    for (let i = 0; i < g.cards.length; i += g.perSheet) {
      const group = g.cards.slice(i, i + g.perSheet);
      sheets.push(
        d.sheet({
          ...b,
          className: 'sheet-bingo',
          instruction:
            'Recorte as cartelas na linha tracejada. Cada jogador marca o que for sorteado; vence quem completar primeiro o combinado (linha, coluna ou cartela cheia).',
          body: `<div class="bg bg-per-${g.perSheet}">${group.map((c, k) => d.cardHtml(c, { number: i + k + 1, header: g.header, title: title.length > 26 ? 'BINGO' : title })).join('')}</div>`,
        })
      );
    }
    const drawInstruction = g.questions
      ? 'Recorte as fichas, coloque em um saquinho e sorteie. Leia a conta em voz alta: os jogadores marcam o resultado. A lista de respostas está no gabarito.'
      : 'Recorte as fichas, coloque em um saquinho e sorteie uma por vez. Guarde as sorteadas para conferir a cartela vencedora.';
    sheets.push(
      d.sheet({
        ...b,
        title: `${title}: fichas para o sorteio`,
        instruction: drawInstruction,
        body: d.drawHtml(g.draw, { questions: g.questions }),
      })
    );
    const answerKeys = g.questions
      ? [
          d.sheet({
            ...b,
            answerKey: true,
            title: `${title}: respostas do sorteio`,
            body: `<ul class="tt tt-shuffled">${g.questions.map((q, i) => `<li>${escapeHtml(q)} = <b class="answer">${escapeHtml(g.draw[i])}</b></li>`).join('')}</ul>`,
          }),
        ]
      : [];
    return { title, sheets, answerKeys };
  },
};
