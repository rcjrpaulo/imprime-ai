// Word search: options, draw and sheets.
import * as ws from '../word-search.js';
import { wordKey, splitList } from '../text.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, SAMPLE_WORDS, TITLE } from './common.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const wordSearch = {
  name: 'Caça-palavras',
  game: 'caca-palavras',
  defaults: { ...common, nivel: 'medio', tam: 'm', letras: 'normal', lista: '' },
  controls: (p, data) => [
    {
      id: 'nivel',
      label: 'Nível',
      options: Object.entries(ws.LEVELS).map(([k, v]) => [k, `${v.label}: ${v.description}`]),
    },
    { id: 'tam', label: 'Tamanho', options: Object.entries(ws.SIZES).map(([k, v]) => [k, v.label]) },
    {
      id: 'letras',
      label: 'Letras',
      options: [
        ['normal', 'Tamanho normal'],
        ['grandes', 'Letras grandes (idosos e baixa visão)'],
      ],
    },
    {
      id: 'lista',
      label: data.theme ? 'Trocar as palavras (opcional)' : 'Suas palavras',
      type: 'area',
      hint: 'Separe por vírgula ou uma por linha. Mínimo de 4 palavras.',
      max: 900,
    },
    TITLE,
    HEADER_ROW,
  ],
  words(p, data) {
    const own = splitList(p.lista).filter(x => wordKey(x).length >= 2);
    if (own.length >= 4) return { words: own, own: true };
    return { words: data.theme ? data.theme.words : SAMPLE_WORDS, own: false };
  },
  generate(p, data) {
    const size = ws.SIZES[p.tam] || ws.SIZES.m;
    const { words, own } = this.words(p, data);
    const game = ws.generateWordSearch({
      words,
      rows: size.rows,
      columns: size.columns,
      level: p.nivel,
      maxWords: size.words,
      seed: p.s,
    });
    return { game, own };
  },
  render(p, data) {
    const { game, own } = this.generate(p, data);
    const level = ws.LEVELS[p.nivel] || ws.LEVELS.medio;
    const large = p.letras === 'grandes';
    const title = p.titulo || (data.theme && !own ? `Caça-palavras: ${data.theme.title}` : 'Caça-palavras');
    const hasAccent = game.words.some(x => x.text !== x.key);
    const instruction = `Encontre ${plural(game.words.length, 'palavra', 'palavras')} no diagrama: ${level.description}.${hasAccent ? ' No diagrama elas aparecem sem acento, sem espaço e sem hífen.' : ''}`;
    const b = base(p, data, { title, className: large ? 'sheet-large' : '' });
    return {
      title,
      sheets: [d.sheet({ ...b, instruction, body: d.wordSearchHtml(game, { large }) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: d.wordSearchHtml(game, { large, answerKey: true }) })],
      notice: game.leftOut.length ? `Não coube no diagrama: ${game.leftOut.join(', ')}. Escolha um tamanho maior.` : '',
    };
  },
};
