// Literacy: options, draw and sheets.
import * as lt from '../literacy.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

export const literacy = {
  name: 'Alfabetização',
  defaults: { ...common, tipo: 'vogais' },
  controls: () => [
    { id: 'tipo', label: 'Exercício', options: Object.entries(lt.TYPES).map(([k, v]) => [k, v.label]) },
    TITLE,
    HEADER_ROW,
  ],
  render(p, data) {
    const ex = lt.generateLiteracy({ type: lt.TYPES[p.tipo] ? p.tipo : 'vogais', wordBank: data.wordBank, seed: p.s });
    const title = p.titulo || ex.label;
    const b = base(p, data, { title, className: 'sheet-literacy' });
    return {
      title,
      sheets: [d.sheet({ ...b, instruction: ex.instruction, body: d.literacyHtml(ex, false) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: d.literacyHtml(ex, true) })],
    };
  },
};
