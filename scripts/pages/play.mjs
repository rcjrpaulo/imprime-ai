// Online games: one page per game and the index.
import { esc } from '../util.mjs';
import * as ws from '../../src/lib/word-search.js';
import * as sd from '../../src/lib/sudoku.js';
import * as mz from '../../src/lib/maze.js';
import { dailyBlock, GENERATORS, GAMES } from './common.mjs';

export function playPages({ themes, u }) {
  const slugs = Object.keys(themes);
  const op = (list, sel) =>
    list.map(([v, r]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(r)}</option>`).join('');
  const themeSelect = (list, sel) =>
    `<label>Tema<select name="tema">${op(
      list.map(s => [s, themes[s].title]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')),
      sel
    )}</select></label>`;
  const FORM = {
    'caca-palavras': `${themeSelect(slugs, 'animais')}<label>Nível<select name="nivel">${op(
      Object.entries(ws.LEVELS).map(([k, v]) => [k, v.label]),
      'medio'
    )}</select></label><label>Tamanho<select name="tam">${op(
      Object.entries(ws.SIZES)
        .filter(([k]) => k !== 'gg')
        .map(([k, v]) => [k, v.label]),
      'm'
    )}</select></label><input type="hidden" name="lista" value="">`,
    sudoku: `<label>Formato<select name="tam">${op(
      Object.entries(sd.FORMATS).map(([k, v]) => [k, v.label]),
      '9'
    )}</select></label><label>Nível<select name="nivel">${op(Object.entries(sd.LEVEL_LABELS), 'facil')}</select></label>`,
    cruzadinha: `${themeSelect(
      slugs.filter(s => themes[s].clues),
      'animais'
    )}<label>Palavras<select name="q">${op(
      [
        ['6', 'Até 6'],
        ['8', 'Até 8'],
        ['10', 'Até 10'],
        ['12', 'Até 12'],
      ],
      '10'
    )}</select></label><input type="hidden" name="lista" value="">`,
    labirinto: `<label>Nível<select name="nivel">${op(
      Object.entries(mz.LEVELS).map(([k, v]) => [k, v.label]),
      'medio'
    )}</select></label>`,
    tabuada: '',
  };
  const T = {
    'caca-palavras': {
      title: 'Caça-palavras online grátis: jogue no celular ou no computador',
      h1: 'Caça-palavras online',
      description: `Jogue caça-palavras online grátis, sem instalar nada: desafio do dia e jogo livre com ${slugs.length} temas e três níveis. Funciona bem no celular.`,
      intro:
        'Arraste o dedo (ou o mouse) da primeira à última letra de cada palavra. Se preferir, toque na primeira letra e depois na última.',
      howTo:
        '<p>No <b>desafio do dia</b> o tema muda todos os dias e é o mesmo para todo mundo: dá para comparar o tempo com a família ou com a turma. No <b>jogo livre</b> você escolhe tema, nível e tamanho.</p><p>As palavras aparecem no diagrama sem acento, sem espaço e sem hífen. Pelo teclado, ande com as setas e use Enter na primeira e na última letra.</p>',
      print: '/caca-palavras/',
    },
    sudoku: {
      title: 'Sudoku online grátis: fácil, médio, difícil e infantil',
      h1: 'Sudoku online',
      description:
        'Jogue sudoku online grátis: desafio do dia e jogo livre em 4 × 4, 6 × 6 e 9 × 9, com três níveis, destaque de números repetidos e progresso salvo no aparelho.',
      intro:
        'Toque em uma casa e depois em um número. Números repetidos na linha, na coluna ou no bloco ficam em vermelho.',
      howTo:
        '<p>Todos os jogos têm <b>solução única</b>, conferida por um verificador. O <b>desafio do dia</b> é fácil na segunda e na terça, médio de quarta a sexta e difícil no fim de semana.</p><p>O progresso de cada jogo fica salvo só neste aparelho: pode fechar a página e continuar depois. No computador, use as setas e os números do teclado.</p>',
      print: '/sudoku/',
    },
    cruzadinha: {
      title: 'Cruzadinha online grátis: palavras cruzadas por tema',
      h1: 'Cruzadinha online',
      description:
        'Resolva cruzadinhas online grátis: desafio do dia e jogo livre por tema, com dicas claras, conferência das respostas e ajuda de uma letra. Funciona no celular.',
      intro:
        'Toque em uma casa ou em uma dica e digite. O cursor anda sozinho; tocar de novo na mesma casa troca entre horizontal e vertical.',
      howTo:
        '<p>As respostas são escritas sem acento, e o Ç tem casa própria. O botão <b>Conferir</b> pinta de verde as letras certas e de vermelho as erradas; <b>Revelar uma letra</b> ajuda quando a palavra empacar.</p>',
      print: '/cruzadinha/',
    },
    labirinto: {
      title: 'Labirinto online grátis: jogue no celular',
      h1: 'Labirinto online',
      description:
        'Jogue labirinto online grátis: desafio do dia e quatro níveis, do fácil ao muito difícil. Arraste o dedo, use as setas do teclado ou os botões na tela.',
      intro:
        'Leve a bolinha até a estrela: arraste o dedo pelo caminho, use as setas do teclado ou os botões abaixo do labirinto.',
      howTo:
        '<p>Os botões de direção andam até a próxima bifurcação, o que facilita no celular. Voltar pelo mesmo caminho apaga o rastro. No fim, o jogo mostra quantos passos você deu e qual era o caminho mais curto.</p>',
      print: '/labirinto/',
    },
    tabuada: {
      title: 'Treino de tabuada online cronometrado (grátis)',
      h1: 'Treino de tabuada online',
      description:
        'Treine a tabuada online com cronômetro: 20 perguntas, teclado numérico na tela e correção na hora. Escolha as tabuadas e tente bater o seu recorde.',
      intro: 'Vinte multiplicações, uma de cada vez. Digite a resposta: o jogo confere sozinho e marca o seu tempo.',
      howTo:
        '<p>No <b>desafio do dia</b> entram as tabuadas do 2 ao 9. No <b>jogo livre</b> você marca quais tabuadas quer treinar. Quem acerta as 20 registra o tempo: o recorde fica salvo só neste aparelho, e a ideia é ganhar de si mesmo.</p><p>As contas erradas aparecem no fim, para revisar antes da próxima rodada.</p>',
      print: '/tabuada/',
    },
  };
  const pages = GAMES.map(([id, name, color]) => {
    const t = T[id];
    return {
      path: `/jogar/${id}/`,
      type: 'game',
      game: id,
      color,
      og: id === 'tabuada' ? 'tabuada' : id,
      gameName: name,
      title: t.title,
      description: t.description,
      h1: t.h1,
      intro: t.intro,
      form: FORM[id],
      print: t.print,
      sections: [{ h2: 'Como jogar', html: t.howTo }],
      groups: [
        { h2: 'Outros jogos', links: GAMES.filter(([j]) => j !== id).map(([j, n]) => [`/jogar/${j}/`, n]) },
        {
          h2: 'Para imprimir',
          links: [[t.print, `${name === 'Treino de tabuada' ? 'Tabuada' : name} para imprimir`]],
        },
      ],
      breadcrumbs: [['Jogar online', '/jogar/']],
    };
  });
  pages.push({
    path: '/jogar/',
    type: 'text',
    og: 'capa',
    title: 'Jogar online: caça-palavras, sudoku, cruzadinha, labirinto e tabuada',
    description:
      'Passatempos online grátis que funcionam bem no celular: caça-palavras, sudoku, cruzadinha, labirinto e treino de tabuada, com desafio do dia para cada um.',
    h1: 'Jogar online',
    intro:
      'Os mesmos geradores das folhas, agora na tela. Cada jogo tem um desafio do dia, igual para todo mundo, e um modo livre com as suas opções.',
    body: `<h2>Desafio do dia</h2>${dailyBlock(u)}<div class="prose"><h2>Como funciona a sequência</h2><p>Ao terminar o desafio do dia de um jogo, você soma um dia na sequência daquele jogo. Se pular um dia, a contagem recomeça. A sequência fica guardada apenas neste aparelho, no armazenamento do navegador: não existe conta, ranking nem cadastro. Para zerar tudo, use o botão "Apagar meus dados deste aparelho" na <a href="${u('/privacidade/')}#preferencias">página de privacidade</a>.</p><p>Todo jogo livre pode ser compartilhado: o link guarda o código do jogo, e quem abrir recebe exatamente o mesmo diagrama.</p></div>`,
    groups: [{ h2: 'Prefere no papel?', links: GENERATORS.slice(0, 6).map(([, c, n]) => [c, `${n} para imprimir`]) }],
    breadcrumbs: [],
  });
  return pages;
}
