// Handwriting pages.
import { esc } from '../util.mjs';

const LETTERS = {
  a: ['abelha', 'amigo', 'Ana'],
  b: ['bola', 'bebê', 'Bia'],
  c: ['casa', 'coelho', 'Caio'],
  d: ['dado', 'dedo', 'Davi'],
  e: ['escola', 'estrela', 'Eva'],
  f: ['foca', 'fada', 'Fábio'],
  g: ['gato', 'galinha', 'Gabi'],
  h: ['hora', 'hoje', 'Hugo'],
  i: ['ilha', 'igreja', 'Iara'],
  j: ['janela', 'jacaré', 'João'],
  k: ['kiwi', 'Karina', 'Kauã'],
  l: ['lua', 'livro', 'Lia'],
  m: ['mala', 'macaco', 'Maria'],
  n: ['navio', 'ninho', 'Nina'],
  o: ['ovo', 'olho', 'Olga'],
  p: ['pato', 'pipoca', 'Pedro'],
  q: ['queijo', 'quadro', 'Quitéria'],
  r: ['rato', 'roda', 'Rita'],
  s: ['sapo', 'sino', 'Sara'],
  t: ['tatu', 'tomate', 'Tiago'],
  u: ['uva', 'urso', 'Úrsula'],
  v: ['vaca', 'vela', 'Vera'],
  w: ['Wagner', 'Wanda', 'Wesley'],
  x: ['xícara', 'xale', 'Xavier'],
  y: ['Yara', 'Yuri', 'Yasmin'],
  z: ['zebra', 'zero', 'Zeca'],
};
const SYLLABLES = {
  b: ['ba be bi bo bu', 'bola', 'bebê', 'bico', 'bota', 'bule'],
  c: ['ca co cu', 'casa', 'copo', 'cubo', 'cama', 'coco'],
  d: ['da de di do du', 'dado', 'dedo', 'dia', 'doce', 'duna'],
  f: ['fa fe fi fo fu', 'faca', 'festa', 'fita', 'foca', 'fubá'],
  g: ['ga go gu', 'gato', 'gola', 'gude', 'galo', 'goma'],
  j: ['ja je ji jo ju', 'jaca', 'jeito', 'jiboia', 'jogo', 'juba'],
  l: ['la le li lo lu', 'lata', 'leite', 'lixo', 'lobo', 'lua'],
  m: ['ma me mi mo mu', 'mala', 'mesa', 'mico', 'moto', 'mula'],
  n: ['na ne ni no nu', 'navio', 'neve', 'ninho', 'nota', 'nuvem'],
  p: ['pa pe pi po pu', 'pato', 'pera', 'pipa', 'pote', 'pulo'],
  r: ['ra re ri ro ru', 'rato', 'rede', 'rio', 'roda', 'rua'],
  s: ['sa se si so su', 'sapo', 'selo', 'sino', 'sopa', 'suco'],
  t: ['ta te ti to tu', 'tatu', 'teia', 'tigre', 'tomate', 'tucano'],
  v: ['va ve vi vo vu', 'vaca', 'vela', 'vila', 'vovó', 'vulcão'],
  x: ['xa xe xi xo xu', 'xale', 'xereta', 'xícara', 'xodó', 'enxada'],
  z: ['za ze zi zo zu', 'zabumba', 'zebra', 'zíper', 'zoológico', 'azul'],
  ch: ['cha che chi cho chu', 'chave', 'cheiro', 'chinelo', 'chocolate', 'chuva'],
  lh: ['lha lhe lhi lho lhu', 'palha', 'coelho', 'ilha', 'olho', 'milho'],
  nh: ['nha nhe nhi nho nhu', 'ninho', 'galinha', 'banho', 'unha', 'sonho'],
};

export function handwritingPages() {
  const P = [];
  const base = def => ({ color: 'writing', og: 'caligrafia', breadcrumbs: [['Caligrafia', '/caligrafia/']], ...def });
  const letterLinks = Object.keys(LETTERS).map(l => [`/caligrafia/letra-${l}/`, `Letra ${l.toUpperCase()}`]);
  const syllableLinks = Object.keys(SYLLABLES).map(s => [
    `/caligrafia/silabas-${s}/`,
    `Sílabas com ${s.toUpperCase()}`,
  ]);
  const special = [
    ['/caligrafia/vogais/', 'Vogais'],
    ['/caligrafia/alfabeto-cursivo/', 'Alfabeto cursivo'],
    ['/caligrafia/letra-bastao/', 'Alfabeto em letra bastão'],
    ['/caligrafia/numeros/', 'Números de 0 a 9'],
    ['/caligrafia/nome-da-crianca/', 'Nome da criança'],
    ['/caligrafia/frases/', 'Frases curtas'],
  ];
  const FONT =
    '<p>A letra cursiva é a <b>Playwrite BR</b>, fonte de licença aberta (OFL) da família Playwrite, criada pela TypeTogether a partir dos modelos de escrita ensinados nas escolas de cada país. A letra bastão pontilhada é a <b>Raleway Dots</b>, também de licença aberta. Se a sua escola adota um traçado diferente para alguma letra, vale combinar com a criança qual modelo seguir.</p>';

  for (const [l, [p1, p2, name]] of Object.entries(LETTERS)) {
    const L = l.toUpperCase();
    const rare = 'kwy'.includes(l);
    P.push(
      base({
        path: `/caligrafia/letra-${l}/`,
        title: `Caligrafia da letra ${L} para imprimir (cursiva e bastão)`,
        description: `Folha de caligrafia da letra ${L}: maiúscula e minúscula pontilhadas para cobrir, palavras com ${L} e linhas para copiar. Letra cursiva ou bastão, em pauta, para imprimir em A4.`,
        h1: `Caligrafia: letra ${L}`,
        intro: `Treino da letra ${L} em pauta: a letra maiúscula e a minúscula para cobrir, palavras ${rare ? 'e nomes ' : ''}com ${L} e uma linha em branco depois de cada modelo para escrever sozinho.`,
        activity: {
          type: 'caligrafia',
          params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: `${L}${l}\n${p1}\n${p2}\n${name}` },
        },
        sections: [
          {
            h2: 'Como usar',
            html: `<p>Mostre primeiro o movimento da letra no ar e na mesa, com o dedo. Depois a criança cobre as letras pontilhadas e, na linha de baixo, escreve sem apoio. ${rare ? `As letras K, W e Y aparecem principalmente em nomes próprios e palavras de origem estrangeira, por isso os exemplos são nomes.` : `As palavras de treino são ${esc(p1)}, ${esc(p2)} e o nome ${esc(name)}.`} Você pode trocar tudo no campo "O que treinar".</p><p>Para a educação infantil, mude o tipo de letra para <b>bastão</b> e a pauta para <b>grande</b>.</p>${FONT}`,
          },
        ],
        groups: [
          { h2: 'Outras letras', links: letterLinks.filter(([c]) => c !== `/caligrafia/letra-${l}/`), columns: true },
          {
            h2: 'Mais caligrafia',
            links: [...special, ...(SYLLABLES[l] ? [[`/caligrafia/silabas-${l}/`, `Sílabas com ${L}`]] : [])],
          },
        ],
      })
    );
  }
  for (const [s, rows] of Object.entries(SYLLABLES)) {
    const S = s.toUpperCase();
    P.push(
      base({
        path: `/caligrafia/silabas-${s}/`,
        title: `Caligrafia das sílabas com ${S} (${rows[0].split(' ').join(', ')}) para imprimir`,
        description: `Folha de caligrafia com a família silábica do ${S}: ${rows[0].split(' ').join(', ')} e palavras como ${rows.slice(1, 4).join(', ')}. Pontilhado para cobrir e linhas para copiar, em A4.`,
        h1: `Caligrafia: sílabas com ${S}`,
        intro: `A família silábica ${rows[0].split(' ').join(', ')} em pauta, seguida de palavras para cobrir e copiar: ${rows.slice(1).join(', ')}.`,
        activity: {
          type: 'caligrafia',
          params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: rows.slice(0, 5).join('\n') },
        },
        sections: [
          {
            h2: 'Como usar',
            html: `<p>Leia as sílabas em voz alta com a criança antes de escrever e peça que ela diga outras palavras com o mesmo som. ${s === 'c' ? 'Nesta folha entram só <b>ca, co, cu</b>: em <b>ce</b> e <b>ci</b> a letra C tem outro som. ' : ''}${s === 'g' ? 'Nesta folha entram só <b>ga, go, gu</b>: em <b>ge</b> e <b>gi</b> a letra G tem outro som. ' : ''}Depois de cobrir o pontilhado, a linha em branco serve para a escrita sem apoio.</p>${FONT}`,
          },
        ],
        groups: [
          {
            h2: 'Outras famílias silábicas',
            links: syllableLinks.filter(([c]) => c !== `/caligrafia/silabas-${s}/`),
            columns: true,
          },
          {
            h2: 'Mais para alfabetizar',
            links: [
              ['/alfabetizacao/silaba-que-falta/', 'Complete com a sílaba que falta'],
              ['/alfabetizacao/silabas-embaralhadas/', 'Sílabas embaralhadas'],
              ['/bingo/silabas/', 'Bingo de sílabas'],
              ...special.slice(0, 2),
            ],
          },
        ],
      })
    );
  }
  const SPECIAL = [
    [
      'vogais',
      'Caligrafia das vogais para imprimir',
      'Caligrafia: vogais',
      'As cinco vogais, maiúsculas e minúsculas, para cobrir e copiar em pauta. Costuma ser a primeira folha de caligrafia.',
      { texto: 'Aa\nEe\nIi\nOo\nUu', modo: 'misto' },
      'Comece pelas vogais porque elas aparecem em todas as sílabas. Trabalhe uma por dia: som, palavras que começam com ela e, só então, o traçado.',
    ],
    [
      'alfabeto-cursivo',
      'Alfabeto cursivo para imprimir (pontilhado)',
      'Alfabeto em letra cursiva',
      'O alfabeto inteiro em letra cursiva, maiúsculas e minúsculas, pontilhado para cobrir em pauta de caderno.',
      {
        texto: 'Aa Bb Cc Dd Ee Ff\nGg Hh Ii Jj Kk Ll\nMm Nn Oo Pp Qq Rr\nSs Tt Uu Vv Ww\nXx Yy Zz',
        modo: 'tracejar',
        tam: 'm',
      },
      'Use como revisão geral ou como diagnóstico: observe quais letras a criança traça com mais dificuldade e imprima a folha específica de cada uma.',
    ],
    [
      'letra-bastao',
      'Alfabeto em letra bastão pontilhada para imprimir',
      'Alfabeto em letra bastão',
      'O alfabeto em letra bastão (de forma, maiúscula) pontilhada, com pauta grande para a educação infantil.',
      { estilo: 'bastao', tam: 'g', texto: 'A B C D E F G\nH I J K L M N\nO P Q R S T U\nV W X Y Z', modo: 'misto' },
      'A letra bastão maiúscula é formada por retas e curvas simples, por isso costuma vir antes da cursiva. Peça que a criança comece cada letra sempre por cima.',
    ],
    [
      'numeros',
      'Caligrafia dos números de 0 a 9 para imprimir',
      'Caligrafia: números de 0 a 9',
      'Os algarismos de 0 a 9 pontilhados, em tamanho grande, para treinar o traçado dos números.',
      { estilo: 'bastao', tam: 'g', texto: '0 1 2 3 4\n5 6 7 8 9\n10 20 30', modo: 'misto' },
      'Números espelhados (o 3 e o 5 virados, por exemplo) são comuns no começo. Cobrir o pontilhado e falar o caminho do traço em voz alta ajuda a corrigir sem bronca.',
    ],
    [
      'nome-da-crianca',
      'Caligrafia com o nome da criança para imprimir',
      'Caligrafia com o nome da criança',
      'Escreva o nome da criança no campo de opções e a folha é montada na hora, em letra cursiva ou bastão. O nome fica só no seu aparelho.',
      { texto: 'Maria Clara\nMaria\nClara', modo: 'misto', tam: 'm' },
      'Troque "Maria Clara" pelo nome que quiser no campo "O que treinar" (uma linha para o nome completo, outra para o primeiro nome, por exemplo). O nome é a primeira palavra que a criança quer escrever, e por isso é o melhor ponto de partida. <b>O que você digita não é enviado para o site:</b> a folha é desenhada no seu aparelho e o nome não é guardado em nenhum servidor. Se você copiar o link da folha, o nome vai dentro do link; só envie para quem pode ver.',
    ],
    [
      'frases',
      'Caligrafia de frases curtas para imprimir',
      'Caligrafia: frases curtas',
      'Frases simples para cobrir e copiar em letra cursiva, com pauta de caderno. Troque pelas suas no campo de opções.',
      {
        texto: 'O sapo pula no lago.\nA bola é da Bia.\nEu gosto de ler.\nA lua brilha no céu.',
        modo: 'misto',
        tam: 'p',
      },
      'Para quem já escreve palavras soltas. Aproveite para observar o espaço entre as palavras, a letra maiúscula no começo e o ponto no fim. Você pode usar frases do livro que a turma está lendo.',
    ],
  ];
  for (const [slug, title, h1, intro, params, tip] of SPECIAL) {
    P.push(
      base({
        path: `/caligrafia/${slug}/`,
        title,
        description: `${intro.replace(/\.$/, '')}. Folha A4 para imprimir, grátis e sem cadastro.`.slice(0, 165),
        h1,
        intro,
        activity: { type: 'caligrafia', params: { estilo: 'cursiva', tam: 'm', modo: 'misto', ...params } },
        sections: [{ h2: 'Como usar', html: `<p>${tip}</p>${FONT}` }],
        groups: [
          { h2: 'Mais caligrafia', links: special.filter(([c]) => c !== `/caligrafia/${slug}/`) },
          { h2: 'Letra por letra', links: letterLinks, columns: true },
        ],
      })
    );
  }
  P.push(
    base({
      path: '/caligrafia/',
      breadcrumbs: [],
      title: 'Caligrafia para imprimir: letras pontilhadas, cursiva e bastão',
      description:
        'Gerador de folhas de caligrafia: letras, sílabas, o nome da criança ou frases em pontilhado para cobrir, com pauta. Letra cursiva e bastão, três tamanhos, A4, grátis.',
      h1: 'Caligrafia para imprimir',
      intro:
        'Escreva o que a criança vai treinar (uma letra, sílabas, o próprio nome, uma frase) e a folha pautada sai pronta, com modelo pontilhado para cobrir e linha para copiar.',
      activity: {
        type: 'caligrafia',
        params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: 'Aa\nabelha\namigo\nAna' },
      },
      sections: [
        {
          h2: 'Como montar a folha',
          html: '<ol><li>No campo <b>O que treinar</b>, cada linha que você escreve vira uma linha de treino. Uma letra sozinha é repetida até o fim da linha.</li><li>Escolha <b>cursiva</b> (letra de mão) ou <b>bastão</b> (letra de forma pontilhada).</li><li>Escolha o tamanho da pauta: grande para a educação infantil, média para o 1º e 2º ano, pequena para quem já escreve no caderno.</li><li>Decida se quer todas as linhas pontilhadas ou uma linha para cobrir seguida de uma em branco.</li></ol>',
        },
        {
          h2: 'Sobre a pauta e as letras',
          html: `<p>A pauta tem quatro linhas: a de base, onde a letra "senta"; a tracejada, que marca a altura das letras pequenas (a, e, o); a de cima, para as hastes altas (l, b, t) e as maiúsculas; e a de baixo, para as pernas de g, j e p.</p>${FONT}`,
        },
      ],
      groups: [
        { h2: 'Folhas prontas', links: special },
        { h2: 'Letra por letra', links: letterLinks, columns: true },
        { h2: 'Famílias silábicas', links: syllableLinks, columns: true },
        {
          h2: 'Veja também',
          links: [
            ['/alfabetizacao/', 'Atividades de alfabetização'],
            ['/bingo/letras/', 'Bingo de letras'],
          ],
        },
      ],
      faq: [
        [
          'O nome que eu digito é enviado para o site?',
          'Não. A folha é desenhada no seu navegador e o texto fica guardado apenas no endereço da página, depois do sinal #, parte que os navegadores não enviam ao servidor. Só tome cuidado ao compartilhar o link da folha, porque o nome vai junto no link.',
        ],
        [
          'Qual a diferença entre letra bastão e cursiva?',
          'A bastão é a letra de forma maiúscula, feita de traços separados, geralmente a primeira que a criança aprende. A cursiva é a letra de mão, em que as letras de cada palavra são ligadas.',
        ],
        [
          'A letra cursiva do site é igual à da minha escola?',
          'É próxima do modelo tradicional brasileiro, mas escolas e professores podem ensinar pequenas variações (no r, no z e em algumas maiúsculas, por exemplo). Em caso de dúvida, siga o modelo da professora.',
        ],
      ],
    })
  );
  return P;
}
