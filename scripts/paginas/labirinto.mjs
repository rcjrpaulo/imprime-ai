// Páginas de labirinto.
import * as lb from '../../src/lib/labirinto.js';

export function paginasLabirinto({ u }) {
  const textos = {
    facil: {
      nome: 'fácil',
      idade: 'educação infantil e 1º ano',
      extra:
        'Os corredores são largos, bons para quem ainda está firmando o traçado. Antes do lápis, peça que a criança faça o caminho com o dedo.',
    },
    medio: {
      nome: 'médio',
      idade: '2º e 3º ano',
      extra:
        'Já existem vários becos sem saída. Uma boa estratégia é ensinar a "voltar até a última bifurcação" em vez de apagar tudo.',
    },
    dificil: {
      nome: 'difícil',
      idade: '4º e 5º ano',
      extra:
        'Corredores estreitos e caminho longo. Vale propor que a criança tente primeiro só com os olhos e depois trace com o lápis.',
    },
    'muito-dificil': {
      nome: 'muito difícil',
      idade: 'adolescentes e adultos',
      extra:
        'Quase mil casas em uma folha A4. Para quem gosta de desafio: comece pela chegada e faça o caminho de trás para frente.',
    },
  };
  const links = Object.entries(lb.NIVEIS).map(([k, v]) => [`/labirinto/${k}/`, `Labirinto ${v.rotulo.toLowerCase()}`]);
  const P = Object.entries(textos).map(([k, t]) => ({
    caminho: `/labirinto/${k}/`,
    cor: 'lab',
    og: 'labirinto',
    titulo: `Labirinto ${t.nome} para imprimir, com solução`,
    descricao: `Labirinto ${t.nome} para imprimir em A4 (${lb.NIVEIS[k].colunas} × ${lb.NIVEIS[k].linhas} casas), com a solução desenhada no gabarito. Sugestão: ${t.idade}. Gere quantos quiser, sem cadastro.`,
    h1: `Labirinto ${t.nome} para imprimir`,
    intro: `Labirinto de ${lb.NIVEIS[k].colunas} × ${lb.NIVEIS[k].linhas} casas com um único caminho entre o início e a chegada. Sugerido para ${t.idade}. O gabarito traz a solução desenhada.`,
    atividade: { tipo: 'labirinto', params: { nivel: k } },
    secoes: [
      {
        h2: 'Como usar',
        html: `<p>${t.extra}</p><p>Labirintos treinam planejamento, atenção e coordenação motora fina. Cada folha tem exatamente um caminho correto: se a criança chegar ao fim, acertou. Toque em <b>Gerar outra</b> para um labirinto novo do mesmo tamanho.</p>`,
      },
    ],
    grupos: [
      {
        h2: 'Outros níveis',
        links: [...links.filter(([c]) => c !== `/labirinto/${k}/`), ['/jogar/labirinto/', 'Jogar labirinto online']],
      },
    ],
    migalhas: [['Labirinto', '/labirinto/']],
  }));
  P.push({
    caminho: '/labirinto/',
    cor: 'lab',
    og: 'labirinto',
    titulo: 'Labirintos para imprimir, com solução (4 níveis)',
    descricao:
      'Gerador de labirintos para imprimir em A4, do fácil ao muito difícil, com a solução desenhada no gabarito. Um caminho único garantido. Grátis e sem cadastro.',
    h1: 'Labirintos para imprimir',
    intro:
      'Escolha o nível e imprima: cada labirinto é criado na hora, tem um único caminho do início à chegada e vem com a solução em página separada.',
    atividade: { tipo: 'labirinto', params: { nivel: 'medio' } },
    secoes: [
      {
        h2: 'Qual nível escolher',
        html: `<ul>${Object.entries(textos)
          .map(
            ([k, t]) =>
              `<li><a href="${u(`/labirinto/${k}/`)}">${lb.NIVEIS[k].rotulo}</a> (${lb.NIVEIS[k].colunas} × ${lb.NIVEIS[k].linhas} casas): ${t.idade}.</li>`
          )
          .join(
            ''
          )}</ul><p class="nota">As idades são só uma referência. Se a criança terminar depressa, suba um nível; se desanimar, desça um.</p><p>Todos os labirintos são "perfeitos": não têm áreas isoladas nem caminhos em círculo, então sempre existe uma solução e ela é única.</p>`,
      },
    ],
    grupos: [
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
    migalhas: [],
  });
  return P;
}
