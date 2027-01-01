// Maze: options, draw and sheets.
import * as mz from '../maze.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

export const maze = {
  name: 'Labirinto',
  game: 'labirinto',
  defaults: { ...common, nivel: 'medio' },
  controls: () => [
    {
      id: 'nivel',
      label: 'Nível',
      options: Object.entries(mz.LEVELS).map(([k, v]) => [k, `${v.label} (${v.columns} × ${v.rows} casas)`]),
    },
    TITLE,
    HEADER_ROW,
  ],
  generate(p) {
    const settings = mz.LEVELS[p.nivel] || mz.LEVELS.medio;
    return { maze: mz.generateMaze({ rows: settings.rows, columns: settings.columns, seed: p.s }), settings };
  },
  render(p, data) {
    const { maze, settings } = this.generate(p);
    const title = p.titulo || `Labirinto: nível ${settings.label.toLowerCase()}`;
    const instruction = 'Trace com o lápis o caminho do início até a chegada, sem atravessar as paredes.';
    const b = base(p, data, { title });
    const body = withAnswers => `<div class="mz">${d.mazeSvg(maze, { answerKey: withAnswers })}</div>`;
    return {
      title,
      sheets: [d.sheet({ ...b, instruction, body: body(false) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: body(true) })],
    };
  },
};
