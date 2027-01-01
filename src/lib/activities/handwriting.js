// Handwriting: options, practice lines and sheet.
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

const X_HEIGHTS = { cursiva: { g: 62, m: 48, p: 36 }, bastao: { g: 105, m: 78, p: 56 } };
export const handwriting = {
  name: 'Caligrafia',
  defaults: {
    ...common,
    estilo: 'cursiva',
    tam: 'm',
    modo: 'misto',
    traco: 'pontilhado',
    texto: 'Aa\nabelha\namigo\nAna',
  },
  controls: p => {
    const list = [
      {
        id: 'texto',
        label: 'O que treinar',
        type: 'area',
        hint: 'Letras, sílabas, o nome da criança ou frases curtas. Cada linha do campo vira uma linha de treino.',
        max: 400,
      },
      {
        id: 'estilo',
        label: 'Tipo de letra',
        options: [
          ['cursiva', 'Cursiva (letra de mão)'],
          ['bastao', 'Bastão pontilhada (letra de forma)'],
        ],
      },
      {
        id: 'tam',
        label: 'Tamanho da pauta',
        options: [
          ['g', 'Grande (educação infantil)'],
          ['m', 'Média'],
          ['p', 'Pequena (como no caderno)'],
        ],
      },
      {
        id: 'modo',
        label: 'Linhas',
        options: [
          ['misto', 'Uma para cobrir, uma para copiar'],
          ['tracejar', 'Todas para cobrir'],
          ['copiar', 'Só o modelo no começo da linha'],
        ],
      },
    ];
    if (p.estilo !== 'bastao')
      list.push({
        id: 'traco',
        label: 'Letras para cobrir',
        options: [
          ['pontilhado', 'Pontilhadas'],
          ['cinza', 'Cinza claro'],
        ],
      });
    list.push(TITLE, HEADER_ROW);
    return list;
  },
  rows(p, data) {
    const style = p.estilo === 'bastao' ? 'bastao' : 'cursiva';
    const size = X_HEIGHTS[style][p.tam] ? p.tam : 'm';
    const xHeight =
      style === 'bastao'
        ? (X_HEIGHTS.bastao[size] * data.metrics.bastao.xHeight) / data.metrics.bastao.capHeight
        : X_HEIGHTS.cursiva[size];
    const texts = String(p.texto || '')
      .split('\n')
      .map(x => x.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 14);
    if (!texts.length) texts.push('Aa');
    const total = d.linesPerSheet({
      style,
      xHeight,
      metrics: data.metrics,
      usableHeight: p.cab === '0' ? 2330 : 2200,
    });
    const rows = [];
    let i = 0;
    while (rows.length < total) {
      const text = texts[i % texts.length];
      if (p.modo === 'tracejar') rows.push({ text, type: 'trace' });
      else if (p.modo === 'copiar') rows.push({ text, type: 'copy' });
      else {
        rows.push({ text, type: 'trace' });
        if (rows.length < total) rows.push({ text: '', type: 'empty' });
      }
      i++;
    }
    return { rows: rows.slice(0, total), style, xHeight };
  },
  render(p, data) {
    const { rows, style, xHeight } = this.rows(p, data);
    const title = p.titulo || `Caligrafia: letra ${style === 'bastao' ? 'bastão' : 'cursiva'}`;
    const instruction =
      p.modo === 'copiar'
        ? 'Observe o modelo e copie até o fim da linha, com capricho.'
        : 'Cubra as letras pontilhadas com o lápis e depois escreva sozinho na linha de baixo.';
    const body = `<div class="hw">${d.handwritingSvg(rows, { style, xHeight, stroke: p.traco, metrics: data.metrics })}</div>`;
    return { title, sheets: [d.sheet({ ...base(p, data, { title }), instruction, body })], answerKeys: [] };
  },
};
