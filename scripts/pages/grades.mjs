// Activities by school grade and for older people.
import { esc } from '../util.mjs';
import { cards } from './common.mjs';

export function gradePages({ u }) {
  const NOTICE =
    '<p class="note">A seleção por ano é uma sugestão do site, baseada no que costuma ser trabalhado em cada etapa. Não é um documento oficial e não traz códigos de habilidades: adapte ao planejamento da escola e ao ritmo de cada criança.</p>';
  const GRADES = [
    [
      'educacao-infantil',
      'educação infantil',
      'a educação infantil',
      'Para os pequenos, de 4 e 5 anos: traçado, letras do nome, números até 10 e passatempos bem simples.',
      { type: 'caligrafia', params: { estilo: 'bastao', tam: 'g', modo: 'misto', texto: 'A E I O U\nA\nE\nI' } },
      [
        [
          'Coordenação e traçado',
          [
            ['/caligrafia/letra-bastao/', 'Alfabeto em letra bastão'],
            ['/caligrafia/vogais/', 'Vogais'],
            ['/caligrafia/numeros/', 'Números de 0 a 9'],
            ['/caligrafia/nome-da-crianca/', 'Nome da criança'],
            ['/labirinto/facil/', 'Labirinto fácil'],
          ],
        ],
        [
          'Letras e sons',
          [
            ['/alfabetizacao/letra-inicial/', 'Letra inicial das figuras'],
            ['/alfabetizacao/ligue-palavra-e-figura/', 'Ligue palavra e figura'],
            ['/bingo/letras/', 'Bingo de letras'],
          ],
        ],
        [
          'Números e lógica',
          [
            ['/bingo/numeros-ate-30/', 'Bingo de números até 30'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
            ['/caca-palavras/letras-grandes/', 'Caça-palavras de letras grandes'],
          ],
        ],
      ],
    ],
    [
      '1-ano',
      '1º ano',
      'o 1º ano',
      'Alfabetização em andamento: vogais, sílabas simples, primeiras somas e subtrações e passatempos com letras grandes.',
      { type: 'alfabetizacao', params: { tipo: 'vogais' } },
      [
        [
          'Língua portuguesa',
          [
            ['/alfabetizacao/complete-com-as-vogais/', 'Complete com as vogais'],
            ['/alfabetizacao/silaba-que-falta/', 'Sílaba que falta'],
            ['/alfabetizacao/letra-inicial/', 'Letra inicial'],
            ['/caligrafia/vogais/', 'Caligrafia das vogais'],
            ['/caligrafia/', 'Caligrafia letra por letra'],
            ['/caca-palavras/facil/', 'Caça-palavras fácil'],
            ['/bingo/silabas/', 'Bingo de sílabas'],
          ],
        ],
        [
          'Matemática',
          [
            ['/continhas/1-ano/', 'Continhas do 1º ano'],
            ['/continhas/adicao-ate-10/', 'Adição até 10'],
            ['/continhas/subtracao-ate-10/', 'Subtração até 10'],
            ['/bingo/numeros-ate-50/', 'Bingo de números até 50'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/labirinto/facil/', 'Labirinto fácil'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
          ],
        ],
      ],
    ],
    [
      '2-ano',
      '2º ano',
      'o 2º ano',
      'Leitura ganhando fluência, contas armadas com dezenas e as primeiras tabuadas.',
      { type: 'continhas', params: { op: 'ano2', f: 'armada' } },
      [
        [
          'Língua portuguesa',
          [
            ['/alfabetizacao/silabas-embaralhadas/', 'Sílabas embaralhadas'],
            ['/alfabetizacao/separe-as-silabas/', 'Separe as sílabas'],
            ['/alfabetizacao/escreva-o-nome-da-figura/', 'Escreva o nome da figura'],
            ['/caligrafia/alfabeto-cursivo/', 'Alfabeto cursivo'],
            ['/caligrafia/frases/', 'Frases curtas'],
            ['/caca-palavras/animais/facil/', 'Caça-palavras fácil: animais'],
            ['/cruzadinha/animais/', 'Cruzadinha: animais'],
          ],
        ],
        [
          'Matemática',
          [
            ['/continhas/2-ano/', 'Continhas do 2º ano'],
            ['/continhas/adicao-sem-reagrupamento/', 'Adição sem reagrupamento'],
            ['/continhas/adicao-com-reagrupamento/', 'Adição com reagrupamento'],
            ['/continhas/subtracao-sem-reagrupamento/', 'Subtração sem reagrupamento'],
            ['/tabuada/do-2/', 'Tabuada do 2'],
            ['/tabuada/do-5/', 'Tabuada do 5'],
            ['/tabuada/do-10/', 'Tabuada do 10'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/labirinto/medio/', 'Labirinto médio'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
            ['/sudoku/6x6/', 'Sudoku 6 × 6'],
          ],
        ],
      ],
    ],
    [
      '3-ano',
      '3º ano',
      'o 3º ano',
      'Tabuadas até o 10, divisão exata, números até 999 e passatempos de nível médio.',
      { type: 'tabuada', params: { modo: 'embaralhada', de: '2', ate: '5' } },
      [
        [
          'Matemática',
          [
            ['/continhas/3-ano/', 'Continhas do 3º ano'],
            ['/tabuada/', 'Tabuada de cada número'],
            ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
            ['/tabuada/para-preencher/', 'Tabela de multiplicação para preencher'],
            ['/continhas/subtracao-com-reagrupamento/', 'Subtração com reagrupamento'],
            ['/continhas/divisao/', 'Divisão'],
            ['/bingo/tabuada/', 'Bingo da tabuada'],
            ['/jogar/tabuada/', 'Treino de tabuada online'],
          ],
        ],
        [
          'Língua portuguesa e ciências',
          [
            ['/caca-palavras/corpo-humano/', 'Caça-palavras: corpo humano'],
            ['/cruzadinha/corpo-humano/', 'Cruzadinha: corpo humano'],
            ['/caca-palavras/lingua-portuguesa/', 'Caça-palavras: língua portuguesa'],
            ['/cruzadinha/animais-do-brasil/', 'Cruzadinha: animais do Brasil'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/6x6/', 'Sudoku 6 × 6'],
            ['/labirinto/medio/', 'Labirinto médio'],
          ],
        ],
      ],
    ],
    [
      '4-ano',
      '4º ano',
      'o 4º ano',
      'Multiplicação e divisão armadas, números grandes, geografia do Brasil e passatempos mais desafiadores.',
      { type: 'continhas', params: { op: 'ano4', f: 'armada' } },
      [
        [
          'Matemática',
          [
            ['/continhas/4-ano/', 'Continhas do 4º ano'],
            ['/continhas/multiplicacao/', 'Multiplicação'],
            ['/continhas/divisao-com-resto/', 'Divisão com resto'],
            ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
            ['/continhas/contas-com-lacuna/', 'Contas com lacuna'],
          ],
        ],
        [
          'Geografia, história e ciências',
          [
            ['/caca-palavras/estados-do-brasil/', 'Caça-palavras: estados do Brasil'],
            ['/cruzadinha/capitais-do-brasil/', 'Cruzadinha: capitais do Brasil'],
            ['/caca-palavras/regioes-e-biomas/', 'Caça-palavras: regiões e biomas'],
            ['/cruzadinha/sistema-solar/', 'Cruzadinha: sistema solar'],
            ['/cruzadinha/meio-ambiente/', 'Cruzadinha: meio ambiente'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/facil/', 'Sudoku fácil 9 × 9'],
            ['/labirinto/dificil/', 'Labirinto difícil'],
            ['/caca-palavras/dificil/', 'Caça-palavras difícil'],
          ],
        ],
      ],
    ],
    [
      '5-ano',
      '5º ano',
      'o 5º ano',
      'Operações com números grandes, divisão por dois algarismos, vocabulário de ciências e inglês e passatempos difíceis.',
      { type: 'continhas', params: { op: 'ano5', f: 'armada' } },
      [
        [
          'Matemática',
          [
            ['/continhas/5-ano/', 'Continhas do 5º ano'],
            ['/continhas/multiplicacao-por-2-algarismos/', 'Multiplicação por 2 algarismos'],
            ['/continhas/divisao-por-2-algarismos/', 'Divisão por 2 algarismos'],
            ['/jogar/tabuada/', 'Treino de tabuada online'],
          ],
        ],
        [
          'Outras áreas',
          [
            ['/cruzadinha/paises/', 'Cruzadinha: países'],
            ['/caca-palavras/continentes-e-oceanos/', 'Caça-palavras: continentes e oceanos'],
            ['/cruzadinha/ingles-animais/', 'Cruzadinha: inglês (animais)'],
            ['/cruzadinha/matematica/', 'Cruzadinha: matemática'],
            ['/caca-palavras/tecnologia/', 'Caça-palavras: tecnologia'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/medio/', 'Sudoku médio'],
            ['/labirinto/dificil/', 'Labirinto difícil'],
            ['/caca-palavras/dificil/', 'Caça-palavras difícil'],
          ],
        ],
      ],
    ],
  ];
  const gradeLinks = [
    ...GRADES.map(([slug, name]) => [`/atividades/${slug}/`, name.charAt(0).toUpperCase() + name.slice(1)]),
    ['/atividades/para-idosos/', 'Para idosos'],
  ];
  const pages = GRADES.map(([slug, , withArticle, intro, activity, blocks]) => ({
    path: `/atividades/${slug}/`,
    color: 'literacy',
    og: 'capa',
    title: `Atividades para ${withArticle} para imprimir, com gabarito`,
    description:
      `Atividades para ${withArticle} para imprimir em A4: ${blocks.map(([b]) => b.toLowerCase()).join(', ')}. Folhas geradas na hora, com gabarito, grátis e sem cadastro.`.slice(
        0,
        170
      ),
    h1: `Atividades para ${withArticle}`,
    intro,
    activity,
    sections: [
      {
        h2: 'Sobre esta seleção',
        html: `<p>Reunimos aqui o que mais serve para ${withArticle}. A folha acima é só um exemplo: cada link abaixo abre um gerador com as opções já ajustadas, e você ainda pode mudar a dificuldade.</p>${NOTICE}`,
      },
    ],
    groups: [
      ...blocks.map(([h2, l]) => ({ h2, links: l })),
      { h2: 'Outros anos', links: gradeLinks.filter(([c]) => c !== `/atividades/${slug}/`) },
    ],
    breadcrumbs: [['Atividades por ano', '/atividades/']],
  }));
  pages.push({
    path: '/atividades/para-idosos/',
    color: 'search',
    og: 'caca-palavras',
    title: 'Atividades para idosos para imprimir: passatempos com letras grandes',
    description:
      'Passatempos para idosos para imprimir: caça-palavras com letras grandes, sudoku com números grandes, cruzadinhas e bingo. Folhas A4 limpas, com gabarito, grátis.',
    h1: 'Atividades para idosos',
    intro:
      'Passatempos com letras e números grandes, bom contraste e nível ajustável, para imprimir em casa, no centro de convivência ou na instituição.',
    activity: { type: 'caca-palavras', params: { nivel: 'facil', tam: 'm', letras: 'grandes' }, themeSlug: 'flores' },
    sections: [
      {
        h2: 'Para familiares e cuidadores',
        html: '<p>Escolha temas que tenham a ver com a história da pessoa: flores, receitas, músicas, cidades, objetos de antigamente. O passatempo rende mais quando vira conversa.</p><p>Comece pelo nível fácil e só aumente se a pessoa pedir. Boa luz, lápis macio e nenhuma pressa ajudam mais do que qualquer técnica.</p><p class="note">Este material é recreativo. Ele não é tratamento nem avaliação, e não substitui a orientação de profissionais de saúde.</p>',
      },
    ],
    groups: [
      {
        h2: 'Caça-palavras',
        links: [
          ['/caca-palavras/para-idosos/', 'Todos os temas para idosos'],
          ['/caca-palavras/letras-grandes/', 'Letras grandes'],
          ['/caca-palavras/antigamente/idosos/', 'Tema: antigamente'],
          ['/caca-palavras/ervas-e-temperos/idosos/', 'Tema: ervas e temperos'],
          ['/caca-palavras/ritmos-brasileiros/idosos/', 'Tema: ritmos brasileiros'],
          ['/caca-palavras/biblico/idosos/', 'Tema: bíblico'],
        ],
      },
      {
        h2: 'Outros passatempos',
        links: [
          ['/sudoku/para-idosos/', 'Sudoku com números grandes'],
          ['/cruzadinha/comidas-brasileiras/', 'Cruzadinha: comidas brasileiras'],
          ['/cruzadinha/capitais-do-brasil/', 'Cruzadinha: capitais do Brasil'],
          ['/bingo/numeros/', 'Bingo de números'],
          ['/labirinto/facil/', 'Labirinto fácil'],
        ],
      },
      {
        h2: 'Na tela',
        links: [
          ['/jogar/caca-palavras/', 'Caça-palavras online'],
          ['/jogar/sudoku/', 'Sudoku online'],
        ],
      },
    ],
    breadcrumbs: [['Atividades por ano', '/atividades/']],
  });
  pages.push({
    path: '/atividades/',
    type: 'text',
    og: 'capa',
    title: 'Atividades para imprimir por ano escolar (educação infantil ao 5º ano)',
    description:
      'Atividades para imprimir organizadas por ano escolar: educação infantil, 1º, 2º, 3º, 4º e 5º ano, além de passatempos para idosos. Com gabarito, grátis e sem cadastro.',
    h1: 'Atividades por ano escolar',
    intro:
      'Um atalho para o que costuma servir em cada etapa. Todas as folhas são geradas na hora, com gabarito, e podem ser ajustadas.',
    body: `<ul class="card-grid">${[...GRADES.map(([slug, name, , intro]) => [slug, name, intro]), ['para-idosos', 'para idosos', 'Passatempos com letras e números grandes, bom contraste e nível ajustável.']].map(([slug, name, intro]) => `<li><a class="card color-literacy" href="${u(`/atividades/${slug}/`)}"><h3>${esc(name.charAt(0).toUpperCase() + name.slice(1))}</h3><p>${esc(intro)}</p></a></li>`).join('')}</ul>${NOTICE}<h2>Todos os geradores</h2>${cards(u)}`,
    groups: [
      {
        h2: 'Veja também',
        links: [
          ['/datas-comemorativas/', 'Datas comemorativas'],
          ['/jogar/', 'Jogar online'],
        ],
      },
    ],
    breadcrumbs: [],
  });
  return pages;
}
