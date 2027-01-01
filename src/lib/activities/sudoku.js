// Sudoku: options, draw and sheets.
import * as sd from '../sudoku.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

const WIDTH_PER_SHEET = { 1: 78, 2: 56, 4: 100, 6: 82 };
export const sudoku = {
  name: 'Sudoku',
  game: 'sudoku',
  defaults: { ...common, tam: '9', nivel: 'facil', q: '2' },
  controls: () => [
    { id: 'tam', label: 'Formato', options: Object.entries(sd.FORMATS).map(([k, v]) => [k, v.label]) },
    { id: 'nivel', label: 'Nível', options: Object.entries(sd.LEVEL_LABELS) },
    {
      id: 'q',
      label: 'Sudokus por folha',
      options: [
        ['1', '1 (bem grande)'],
        ['2', '2'],
        ['4', '4'],
        ['6', '6'],
      ],
    },
    TITLE,
    HEADER_ROW,
  ],
  generate(p) {
    const q = [1, 2, 4, 6].includes(Number(p.q)) ? Number(p.q) : 2;
    const size = sd.FORMATS[p.tam] ? Number(p.tam) : 9;
    return Array.from({ length: q }, (_, i) =>
      sd.generateSudoku({ size, level: p.nivel, seed: i ? `${p.s}-${i + 1}` : p.s })
    );
  },
  render(p, data) {
    const games = this.generate(p);
    const n = games[0].n;
    const label = sd.LEVEL_LABELS[games[0].level];
    const title = p.titulo || `Sudoku ${n} × ${n}: nível ${label.toLowerCase()}`;
    const block = n === 9 ? 'cada quadrado 3 × 3' : n === 6 ? 'cada retângulo 2 × 3' : 'cada quadrado 2 × 2';
    const instruction = `Complete com os números de 1 a ${n}. Cada linha, cada coluna e ${block} deve ter todos os números, sem repetir.`;
    const grid = withAnswers =>
      `<div class="sd sd-${games.length} w-${WIDTH_PER_SHEET[games.length]}">${games.map((j, i) => `<figure>${d.sudokuSvg(j, { answerKey: withAnswers })}${games.length > 1 ? `<figcaption>${i + 1}</figcaption>` : ''}</figure>`).join('')}</div>`;
    const b = base(p, data, { title });
    return {
      title,
      sheets: [d.sheet({ ...b, instruction, body: grid(false) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: grid(true) })],
    };
  },
};
