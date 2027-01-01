// Bingo pages.

export function bingoPages({ themes }) {
  const P = [];
  const base = def => ({ color: 'bingo', og: 'bingo', breadcrumbs: [['Bingo', '/bingo/']], ...def });
  const bingoThemes = [
    'animais',
    'frutas',
    'cores',
    'material-escolar',
    'natal',
    'festa-junina',
    'pascoa',
    'ingles-animais',
  ].filter(s => themes[s]);
  const ready = [
    ['/bingo/numeros/', 'Bingo de números (1 a 75)'],
    ['/bingo/numeros-ate-50/', 'Bingo de números até 50'],
    ['/bingo/numeros-ate-30/', 'Bingo de números até 30'],
    ['/bingo/letras/', 'Bingo de letras'],
    ['/bingo/silabas/', 'Bingo de sílabas'],
    ['/bingo/tabuada/', 'Bingo da tabuada'],
  ];
  const themeLinks = bingoThemes.map(s => [`/bingo/palavras-${s}/`, `Bingo de palavras: ${themes[s].title}`]);
  const HOW_TO =
    '<p><b>Como jogar:</b> imprima e recorte as cartelas e as fichas de sorteio. Coloque as fichas em um saquinho, sorteie uma por vez e fale em voz alta. Quem tiver o item na cartela marca com um feijão, um grão de milho ou um lápis. Combinem antes o que vale: uma linha, uma coluna ou a cartela cheia.</p><p>Todas as cartelas de uma mesma impressão são diferentes entre si. Precisa de mais? Aumente a quantidade nas opções.</p>';
  const defs = [
    [
      'numeros',
      'Bingo de números para imprimir (cartelas de 1 a 75)',
      'Bingo de números: cartelas de 1 a 75',
      'Cartelas clássicas de bingo com 25 casas (5 × 5), colunas B-I-N-G-O e casa livre no centro, mais as 75 fichas para o sorteio.',
      { tipo: '75', q: '8' },
      'É o formato tradicional: a coluna B tem números de 1 a 15, a I de 16 a 30, a N de 31 a 45, a G de 46 a 60 e a O de 61 a 75. Na hora de cantar, diga a letra e o número ("B 7", "O 68") para facilitar a busca.',
    ],
    [
      'numeros-ate-50',
      'Bingo de números até 50 para imprimir',
      'Bingo de números até 50',
      'Cartelas 4 × 4 com números de 1 a 50 e as fichas para o sorteio. Partidas mais rápidas, boas para a sala de aula.',
      { tipo: '50', q: '8' },
      'Com menos números, a partida termina em poucos minutos. Para trabalhar matemática, em vez de falar o número sorteado, diga uma conta ("20 mais 7") ou uma pista ("o número que vem depois do 38").',
    ],
    [
      'numeros-ate-30',
      'Bingo de números até 30 para imprimir (educação infantil)',
      'Bingo de números até 30',
      'Cartelas 3 × 3 com números grandes de 1 a 30, para crianças que estão aprendendo a reconhecer os números.',
      { tipo: '30', q: '12' },
      'Indicado para a educação infantil e o 1º ano. Mostre a ficha sorteada além de falar o número, para que a criança associe o nome ao símbolo.',
    ],
    [
      'letras',
      'Bingo de letras do alfabeto para imprimir',
      'Bingo de letras',
      'Cartelas 3 × 3 com letras do alfabeto e as 26 fichas para o sorteio. Clássico da alfabetização.',
      { tipo: 'letras', q: '12' },
      'Variações: falar o nome da letra, falar o som da letra ou dizer uma palavra para a turma marcar a letra inicial ("letra de BOLA").',
    ],
    [
      'silabas',
      'Bingo de sílabas para imprimir',
      'Bingo de sílabas',
      'Cartelas 4 × 4 com sílabas simples (BA, CO, LU, PE…) e as fichas para o sorteio.',
      { tipo: 'silabas', q: '8' },
      'Depois que alguém fizer bingo, proponha um desafio: formar palavras juntando duas ou três sílabas da própria cartela.',
    ],
    [
      'tabuada',
      'Bingo da tabuada para imprimir',
      'Bingo da tabuada',
      'As cartelas trazem os resultados e as fichas trazem as contas: a professora canta "6 × 4" e quem tem 24 marca. O gabarito lista todas as respostas.',
      { tipo: 'tabuada', de: '2', ate: '5', q: '8' },
      'Escolha nas opções quais tabuadas entram. Comece com as do 2 ao 5 e, quando a turma estiver segura, gere outro jogo do 6 ao 9. Como alguns resultados se repetem em tabuadas diferentes (12 é 2 × 6, 3 × 4 e 4 × 3), cada resultado aparece em uma única ficha.',
    ],
  ];
  for (const [slug, title, h1, intro, params, tip] of defs) {
    P.push(
      base({
        path: `/bingo/${slug}/`,
        title,
        description:
          `${intro} Cartelas diferentes entre si, em folhas A4 prontas para recortar. Grátis e sem cadastro.`.slice(
            0,
            170
          ),
        h1,
        intro,
        activity: { type: 'bingo', params },
        sections: [{ h2: 'Como usar', html: `<p>${tip}</p>${HOW_TO}` }],
        groups: [
          {
            h2: 'Outros bingos',
            links: [...ready.filter(([c]) => c !== `/bingo/${slug}/`), ...themeLinks.slice(0, 4)],
          },
        ],
      })
    );
  }
  for (const s of bingoThemes) {
    const t = themes[s];
    P.push(
      base({
        path: `/bingo/palavras-${s}/`,
        title: `Bingo de palavras ${t.title} para imprimir`,
        description: `Bingo de palavras com o tema ${t.title}: cartelas 3 × 3 diferentes entre si e fichas para o sorteio, em folhas A4 para recortar. Grátis e sem cadastro.`,
        h1: `Bingo de palavras: ${t.title}`,
        intro: `${t.description} Aqui elas viram cartelas de bingo: a turma lê, procura e marca.`,
        activity: { type: 'bingo', params: { tipo: 'palavras', q: '12' }, themeSlug: s },
        sections: [
          {
            h2: 'Como usar',
            html: `<p>O bingo de palavras treina a leitura rápida. ${s.startsWith('ingles') ? 'Fale a palavra em português e peça que marquem a tradução em inglês, ou o contrário.' : 'Para alunos que ainda não leem com autonomia, mostre a ficha enquanto fala a palavra.'} Quer usar as palavras da sua aula? Escreva pelo menos 12 no campo de palavras das opções.</p>${HOW_TO}`,
          },
        ],
        groups: [
          {
            h2: `Mais atividades de ${t.title}`,
            links: [
              [`/caca-palavras/${s}/`, 'Caça-palavras do tema'],
              ...(t.clues ? [[`/cruzadinha/${s}/`, 'Cruzadinha do tema']] : []),
            ],
          },
          { h2: 'Outros bingos', links: [...themeLinks.filter(([c]) => c !== `/bingo/palavras-${s}/`), ...ready] },
        ],
      })
    );
  }
  P.push(
    base({
      path: '/bingo/',
      breadcrumbs: [],
      title: 'Bingo para imprimir: cartelas de números, letras, palavras e tabuada',
      description:
        'Gerador de cartelas de bingo para imprimir: números (1 a 75, até 50, até 30), letras, sílabas, tabuada e palavras. Cartelas todas diferentes, com fichas de sorteio. Grátis.',
      h1: 'Bingo para imprimir',
      intro:
        'Escolha o tipo de bingo e a quantidade de cartelas. Todas saem diferentes entre si, várias por folha A4, junto com as fichas para recortar e sortear.',
      activity: { type: 'bingo', params: { tipo: '75', q: '8' } },
      sections: [
        {
          h2: 'Tipos de bingo',
          html: `<ul><li><b>Números de 1 a 75:</b> o bingo clássico, com colunas B-I-N-G-O.</li><li><b>Números até 50 e até 30:</b> cartelas menores, para a sala de aula.</li><li><b>Letras e sílabas:</b> para a alfabetização.</li><li><b>Tabuada:</b> a cartela tem os resultados e o sorteio traz as contas.</li><li><b>Palavras:</b> com as suas palavras ou com um tema pronto.</li></ul>${HOW_TO}<p class="note">Material para uso recreativo e pedagógico, sem apostas.</p>`,
        },
      ],
      groups: [
        { h2: 'Bingos prontos', links: ready },
        { h2: 'Bingos de palavras por tema', links: themeLinks },
        {
          h2: 'Veja também',
          links: [
            ['/datas-comemorativas/festa-junina/', 'Atividades de festa junina'],
            ['/tabuada/', 'Tabuada'],
            ['/alfabetizacao/', 'Alfabetização'],
          ],
        },
      ],
      faq: [
        [
          'Quantas cartelas diferentes posso imprimir?',
          'Escolha a quantidade nas opções. Para turmas maiores, toque em "Gerar outra" e imprima um segundo lote: o código do rodapé muda e as cartelas também.',
        ],
        [
          'Preciso de globo para sortear?',
          'Não. A última folha traz todas as fichas do jogo para recortar e colocar em um saquinho ou caixa.',
        ],
        [
          'Posso fazer um bingo com as minhas palavras?',
          'Sim. Escolha o tipo "Palavras" e escreva pelo menos 12 palavras (ou números, nomes, respostas de perguntas) no campo que aparece.',
        ],
      ],
    })
  );
  return P;
}
