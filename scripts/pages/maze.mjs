// Maze pages.
import * as mz from '../../src/lib/maze.js';

export function mazePages({ u }) {
  const texts = {
    facil: {
      name: 'fácil',
      age: 'educação infantil e 1º ano',
      extra:
        'Os corredores são largos, bons para quem ainda está firmando o traçado. Antes do lápis, peça que a criança faça o caminho com o dedo.',
    },
    medio: {
      name: 'médio',
      age: '2º e 3º ano',
      extra:
        'Já existem vários becos sem saída. Uma boa estratégia é ensinar a "voltar até a última bifurcação" em vez de apagar tudo.',
    },
    dificil: {
      name: 'difícil',
      age: '4º e 5º ano',
      extra:
        'Corredores estreitos e caminho longo. Vale propor que a criança tente primeiro só com os olhos e depois trace com o lápis.',
    },
    'muito-dificil': {
      name: 'muito difícil',
      age: 'adolescentes e adultos',
      extra:
        'Quase mil casas em uma folha A4. Para quem gosta de desafio: comece pela chegada e faça o caminho de trás para frente.',
    },
  };
  const links = Object.entries(mz.LEVELS).map(([k, v]) => [`/labirinto/${k}/`, `Labirinto ${v.label.toLowerCase()}`]);
  const P = Object.entries(texts).map(([k, t]) => ({
    path: `/labirinto/${k}/`,
    color: 'maze',
    og: 'labirinto',
    title: `Labirinto ${t.name} para imprimir, com solução`,
    description: `Labirinto ${t.name} para imprimir em A4 (${mz.LEVELS[k].columns} × ${mz.LEVELS[k].rows} casas), com a solução desenhada no gabarito. Sugestão: ${t.age}. Gere quantos quiser, sem cadastro.`,
    h1: `Labirinto ${t.name} para imprimir`,
    intro: `Labirinto de ${mz.LEVELS[k].columns} × ${mz.LEVELS[k].rows} casas com um único caminho entre o início e a chegada. Sugerido para ${t.age}. O gabarito traz a solução desenhada.`,
    activity: { type: 'labirinto', params: { nivel: k } },
    sections: [
      {
        h2: 'Como usar',
        html: `<p>${t.extra}</p><p>Labirintos treinam planejamento, atenção e coordenação motora fina. Cada folha tem exatamente um caminho correto: se a criança chegar ao fim, acertou. Toque em <b>Gerar outra</b> para um labirinto novo do mesmo tamanho.</p>`,
      },
    ],
    groups: [
      {
        h2: 'Outros níveis',
        links: [...links.filter(([c]) => c !== `/labirinto/${k}/`), ['/jogar/labirinto/', 'Jogar labirinto online']],
      },
    ],
    breadcrumbs: [['Labirinto', '/labirinto/']],
  }));
  P.push({
    path: '/labirinto/',
    color: 'maze',
    og: 'labirinto',
    title: 'Labirintos para imprimir, com solução (4 níveis)',
    description:
      'Gerador de labirintos para imprimir em A4, do fácil ao muito difícil, com a solução desenhada no gabarito. Um caminho único garantido. Grátis e sem cadastro.',
    h1: 'Labirintos para imprimir',
    intro:
      'Escolha o nível e imprima: cada labirinto é criado na hora, tem um único caminho do início à chegada e vem com a solução em página separada.',
    activity: { type: 'labirinto', params: { nivel: 'medio' } },
    sections: [
      {
        h2: 'Qual nível escolher',
        html: `<ul>${Object.entries(texts)
          .map(
            ([k, t]) =>
              `<li><a href="${u(`/labirinto/${k}/`)}">${mz.LEVELS[k].label}</a> (${mz.LEVELS[k].columns} × ${mz.LEVELS[k].rows} casas): ${t.age}.</li>`
          )
          .join(
            ''
          )}</ul><p class="note">As idades são só uma referência. Se a criança terminar depressa, suba um nível; se desanimar, desça um.</p><p>Todos os labirintos são "perfeitos": não têm áreas isoladas nem caminhos em círculo, então sempre existe uma solução e ela é única.</p>`,
      },
    ],
    groups: [
      { h2: 'Labirintos por nível', links: [...links, ['/jogar/labirinto/', 'Jogar labirinto online']] },
      {
        h2: 'Passatempos parecidos',
        links: [
          ['/sudoku/infantil/', 'Sudoku infantil'],
          ['/caca-palavras/', 'Caça-palavras'],
          ['/caligrafia/', 'Caligrafia'],
        ],
      },
    ],
    faq: [
      [
        'O labirinto sempre tem saída?',
        'Sempre. O gerador cria um caminho que passa por todas as casas sem formar círculos, e um teste automático confirma que existe exatamente um trajeto entre o início e a chegada.',
      ],
      [
        'Como imprimir vários labirintos diferentes?',
        'Toque em "Gerar outra" e imprima novamente. Cada folha tem um código no rodapé; com o link da folha dá para reimprimir o mesmo labirinto depois.',
      ],
    ],
    breadcrumbs: [],
  });
  return P;
}
