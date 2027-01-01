// Crossword: options, draw and sheets.
import { generateCrossword } from '../crossword.js';
import { wordKey, splitClues } from '../text.js';
import * as d from '../drawing.js';
import { base, HEADER_ROW, common, TITLE } from './common.js';

const SAMPLE_CLUES = {
  ESCOLA: 'Lugar onde a turma estuda',
  LIVRO: 'Tem capa, páginas e histórias',
  LÁPIS: 'Serve para escrever e pode ser apontado',
  RECREIO: 'Hora de lanchar e brincar no pátio',
  MOCHILA: 'Leva o material nas costas',
  CADERNO: 'Tem folhas com linhas para escrever',
  BORRACHA: 'Apaga o que foi escrito a lápis',
  QUADRO: 'Onde a professora escreve para a turma',
  TESOURA: 'Corta papel',
  AMIGO: 'Quem brinca e conversa com você',
  LEITURA: 'O que fazemos com os olhos em um texto',
  RÉGUA: 'Mede e ajuda a traçar linhas retas',
};

export const crossword = {
  name: 'Cruzadinha',
  game: 'cruzadinha',
  defaults: { ...common, q: '10', banco: '0', lista: '' },
  controls: (p, data) => [
    {
      id: 'q',
      label: 'Quantidade de palavras',
      options: [
        ['6', 'Até 6'],
        ['8', 'Até 8'],
        ['10', 'Até 10'],
        ['12', 'Até 12'],
        ['15', 'Até 15'],
      ],
    },
    {
      id: 'banco',
      label: 'Banco de palavras na folha',
      options: [
        ['0', 'Não (só as dicas)'],
        ['1', 'Sim (ajuda quem está começando)'],
      ],
    },
    {
      id: 'lista',
      label: data.theme ? 'Trocar palavras e dicas (opcional)' : 'Suas palavras e dicas',
      type: 'area',
      hint: 'Uma por linha, no formato palavra = dica. Mínimo de 4 linhas.',
      max: 1800,
    },
    TITLE,
    HEADER_ROW,
  ],
  items(p, data) {
    const own = splitClues(p.lista).filter(x => wordKey(x.word).length >= 2);
    if (own.length >= 4) return { items: own, own: true };
    const clues = data.theme ? data.theme.clues : SAMPLE_CLUES;
    if (!clues) throw new Error('Este tema não tem dicas para cruzadinha. Escolha outro tema.');
    return { items: Object.entries(clues).map(([word, clue]) => ({ word, clue })), own: false };
  },
  generate(p, data) {
    const { items, own } = this.items(p, data);
    const crossword = generateCrossword({ items, seed: p.s, maxWords: Number(p.q) || 10 });
    if (!crossword.rows) throw new Error('Nenhuma palavra coube na cruzadinha. Use palavras de 2 a 15 letras.');
    return { crossword, own };
  },
  render(p, data) {
    const { crossword, own } = this.generate(p, data);
    const title = p.titulo || (data.theme && !own ? `Cruzadinha: ${data.theme.title}` : 'Cruzadinha');
    const instruction =
      'Leia as dicas e escreva uma letra em cada quadrinho, sem acento. O número entre parênteses é a quantidade de letras.';
    const b = base(p, data, { title });
    return {
      title,
      sheets: [d.sheet({ ...b, instruction, body: d.crosswordHtml(crossword, { wordBank: p.banco === '1' }) })],
      answerKeys: [d.sheet({ ...b, answerKey: true, body: d.crosswordHtml(crossword, { answerKey: true }) })],
      notice: crossword.leftOut.length
        ? `Não deu para encaixar: ${crossword.leftOut.join(', ')}. Gere outra ou troque a palavra.`
        : '',
    };
  },
};
