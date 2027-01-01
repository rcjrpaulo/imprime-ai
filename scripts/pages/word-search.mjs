// Word search pages: generator, version indexes and one page per theme and version.
import { esc } from '../util.mjs';
import { wordKey } from '../../src/lib/text.js';

export const GROUP_NAMES = {
  nature: 'Natureza e ciências',
  school: 'Escola',
  everyday: 'Dia a dia',
  'brazil-and-world': 'Brasil e mundo',
  dates: 'Datas comemorativas',
  english: 'Inglês',
  culture: 'Cultura e lazer',
};

export const WORD_SEARCH_VERSIONS = {
  '': {
    params: { nivel: 'medio', tam: 'm', letras: 'normal' },
    label: 'Nível médio',
    title: t => `Caça-palavras ${t}: para imprimir com gabarito`,
    description: t =>
      `Caça-palavras com o tema ${t} pronto para imprimir em A4, com gabarito. Nível médio (13 × 13, com diagonais). Gere outra versão ou jogue online.`,
    h1: t => `Caça-palavras: ${t}`,
    summary: 'Nesta folha são 12 palavras em um diagrama de 13 × 13 letras, na horizontal, na vertical e na diagonal.',
    hint: 'O nível médio costuma funcionar bem do 2º ao 4º ano: as diagonais pedem mais atenção, mas nenhuma palavra está de trás para frente.',
  },
  facil: {
    params: { nivel: 'facil', tam: 'p', letras: 'normal' },
    label: 'Fácil',
    title: t => `Caça-palavras ${t} fácil para imprimir`,
    description: t =>
      `Caça-palavras fácil com o tema ${t}: 8 palavras só na horizontal e na vertical, em diagrama 10 × 10. Para imprimir em A4, com gabarito.`,
    h1: t => `Caça-palavras fácil: ${t}`,
    summary:
      'Versão fácil: 8 palavras em um diagrama de 10 × 10, só na horizontal e na vertical, sempre da esquerda para a direita e de cima para baixo.',
    hint: 'É o nível indicado para quem está começando a ler, em geral no 1º e no 2º ano. Se a criança travar, sugira procurar primeiro a letra inicial de cada palavra.',
  },
  dificil: {
    params: { nivel: 'dificil', tam: 'g', letras: 'normal' },
    label: 'Difícil',
    title: t => `Caça-palavras ${t} difícil para imprimir`,
    description: t =>
      `Caça-palavras difícil com o tema ${t}: 16 palavras em todas as direções, inclusive invertidas, em diagrama 15 × 15. Para imprimir, com gabarito.`,
    h1: t => `Caça-palavras difícil: ${t}`,
    summary:
      'Versão difícil: 16 palavras em um diagrama de 15 × 15, em todas as direções, inclusive de trás para frente.',
    hint: 'Bom desafio para o 4º e o 5º ano, adolescentes e adultos. Vale cronometrar e comparar o tempo com o de outra folha do mesmo nível.',
  },
  idosos: {
    params: { nivel: 'facil', tam: 'm', letras: 'grandes' },
    label: 'Para idosos',
    title: t => `Caça-palavras ${t} para idosos (letras grandes)`,
    description: t =>
      `Caça-palavras para idosos com o tema ${t}: letras grandes e em negrito, sem palavras invertidas nem diagonais. Para imprimir em A4, com gabarito.`,
    h1: t => `Caça-palavras para idosos: ${t}`,
    summary:
      'Versão para idosos: letras grandes e em negrito, 12 palavras só na horizontal e na vertical, sem diagonais e sem palavras de trás para frente.',
    hint: 'Pensada para quem tem a vista cansada: o diagrama ocupa a largura toda da folha e a lista de palavras também vem ampliada. Deixe a pessoa fazer no próprio ritmo; se preferir letras ainda maiores, use a versão de letras grandes. É um passatempo, não substitui acompanhamento profissional.',
  },
  'letras-grandes': {
    params: { nivel: 'medio', tam: 'p', letras: 'grandes' },
    label: 'Letras grandes',
    title: t => `Caça-palavras ${t} com letras grandes para imprimir`,
    description: t =>
      `Caça-palavras de letras grandes com o tema ${t}: diagrama 10 × 10 na folha A4 inteira, 8 palavras e gabarito. Para baixa visão e crianças.`,
    h1: t => `Caça-palavras com letras grandes: ${t}`,
    summary:
      'Versão de letras grandes: diagrama de 10 × 10 que ocupa a largura toda da folha (cada letra fica com cerca de 1 cm de altura), com 8 palavras na horizontal, na vertical e na diagonal.',
    hint: 'Serve para pessoas com baixa visão, para crianças pequenas e para colar no quadro ou projetar na parede em uma atividade coletiva.',
  },
};
const hasVersion = (theme, v) => !(v === 'idosos' && theme.group === 'english');
const wordSearchPath = (slug, v) => `/caca-palavras/${slug}/${v ? v + '/' : ''}`;

const WORD_SEARCH_FAQ = [
  [
    'As palavras aparecem com acento no diagrama?',
    'Não. No diagrama as palavras ficam sem acento, sem espaço e sem hífen (por exemplo, MAÇÃ vira MAÇA e PÃO DE QUEIJO vira PAODEQUEIJO). Na lista ao lado elas aparecem escritas do jeito certo. O Ç é mantido.',
  ],
  [
    'Posso usar as minhas próprias palavras?',
    'Pode. No gerador de caça-palavras, escreva suas palavras no campo "Suas palavras", separadas por vírgula ou uma por linha. Servem palavras da lição da semana, nomes dos alunos ou termos de qualquer matéria.',
  ],
  [
    'Como faço para imprimir a mesma folha de novo outro dia?',
    'Cada folha tem um código no rodapé. Use o botão "Copiar link desta folha": o link guarda o código e as opções, e abre exatamente o mesmo diagrama, com o mesmo gabarito.',
  ],
  [
    'Pode aparecer uma palavra inadequada por acaso no meio das letras?',
    'O gerador confere o diagrama em todas as direções contra uma lista de palavrões e refaz o sorteio se encontrar algum. Mesmo assim, vale passar os olhos antes de distribuir para a turma.',
  ],
];

export function wordSearchPages({ themes, dates, u }) {
  const pages = [];
  const slugs = Object.keys(themes);
  const byGroup = {};
  for (const s of slugs) (byGroup[themes[s].group] ||= []).push(s);
  const withClues = new Set(slugs.filter(s => themes[s].clues));

  for (const slug of slugs) {
    const theme = themes[slug];
    const neighbours = byGroup[theme.group].filter(s => s !== slug);
    const pos = byGroup[theme.group].indexOf(slug);
    const similar = Array.from(
      { length: Math.min(8, neighbours.length) },
      (_, i) => neighbours[(pos + i) % neighbours.length]
    );
    for (const [v, def] of Object.entries(WORD_SEARCH_VERSIONS)) {
      if (!hasVersion(theme, v)) continue;
      const path = wordSearchPath(slug, v);
      const others = Object.entries(WORD_SEARCH_VERSIONS)
        .filter(([k]) => k !== v && hasVersion(theme, k))
        .map(([k, d]) => [wordSearchPath(slug, k), `${d.label}`]);
      if (withClues.has(slug)) others.push([`/cruzadinha/${slug}/`, 'Cruzadinha do tema']);
      const groups = [{ h2: `Outras versões de ${theme.title}`, links: others }];
      if (theme.date && dates[theme.date])
        groups.push({
          h2: 'Data comemorativa',
          links: [[`/datas-comemorativas/${theme.date}/`, `Atividades para ${dates[theme.date].title}`]],
        });
      groups.push({
        h2: `Mais temas de ${GROUP_NAMES[theme.group].toLowerCase()}`,
        links: [
          ...similar.map(s => [wordSearchPath(s, hasVersion(themes[s], v) ? v : ''), themes[s].title]),
          ['/caca-palavras/', 'Todos os temas'],
        ],
      });
      pages.push({
        path,
        color: 'search',
        og: 'caca-palavras',
        title: def.title(theme.title),
        description: def.description(theme.title),
        h1: def.h1(theme.title),
        intro: `${theme.description} ${def.summary}`,
        activity: { type: 'caca-palavras', params: def.params, themeSlug: slug },
        sections: [
          {
            h2: 'Como usar em sala ou em casa',
            html: `<p>${esc(theme.howToUse)}</p><p>${esc(def.hint)}</p><p>Quer outro diagrama com o mesmo tema? Toque em <b>Gerar outra</b>: as palavras são sorteadas de novo entre as ${theme.words.length} da lista e mudam de lugar. Para dar folhas diferentes a cada aluno e evitar cola, gere e imprima uma de cada vez.</p>`,
          },
          {
            h2: `Palavras do tema ${esc(theme.title)}`,
            html: `<p>A lista completa tem ${theme.words.length} palavras; cada folha sorteia algumas delas. ${theme.words.some(p => p !== wordKey(p)) ? 'No diagrama elas aparecem sem acento, sem espaço e sem hífen.' : ''}</p><p class="theme-words">${theme.words.map(esc).join(' · ')}</p>`,
          },
        ],
        groups,
        breadcrumbs: v
          ? [
              ['Caça-palavras', '/caca-palavras/'],
              [theme.title, wordSearchPath(slug, '')],
            ]
          : [['Caça-palavras', '/caca-palavras/']],
      });
    }
  }

  // Main page: generator with your own list + all the themes
  const themeBlocks = Object.entries(GROUP_NAMES)
    .filter(([g]) => byGroup[g])
    .map(([g, name]) => ({
      h2: `Temas de ${name.toLowerCase()}`,
      links: byGroup[g].map(s => [wordSearchPath(s, ''), themes[s].title]),
      columns: true,
    }));
  pages.push({
    path: '/caca-palavras/',
    color: 'search',
    og: 'caca-palavras',
    title: 'Gerador de caça-palavras para imprimir, com gabarito',
    description: `Crie caça-palavras com as suas palavras ou escolha entre ${slugs.length} temas prontos. Três níveis, letras grandes para idosos, folha A4 limpa com gabarito. Grátis e sem cadastro.`,
    h1: 'Caça-palavras para imprimir',
    intro: `Digite as suas palavras ou escolha um dos ${slugs.length} temas prontos, defina o nível e o tamanho e imprima uma folha A4 limpa, com gabarito em página separada. Tudo é gerado na hora, no seu navegador.`,
    activity: { type: 'caca-palavras', params: { nivel: 'medio', tam: 'm' } },
    sections: [
      {
        h2: 'Como funciona',
        html: `<ol><li><b>Escolha as palavras.</b> Use a lista de exemplo, escreva as suas (da lição da semana, nomes da turma, vocabulário de inglês) ou abra um dos temas prontos abaixo.</li><li><b>Ajuste o nível.</b> Fácil só tem palavras na horizontal e na vertical; o médio inclui diagonais; o difícil coloca palavras também de trás para frente.</li><li><b>Imprima.</b> A folha sai em A4, com linha para nome, data e turma. O gabarito vem em outra página, que você pode desmarcar antes de imprimir.</li></ol><p>Cada folha tem um código. Com o botão <b>Copiar link desta folha</b> você guarda ou envia o endereço que reabre exatamente o mesmo diagrama.</p>`,
      },
      {
        h2: 'Qual nível escolher',
        html: `<ul><li><a href="${u('/caca-palavras/facil/')}">Fácil</a>: 1º e 2º ano, crianças em alfabetização.</li><li>Médio: do 2º ao 4º ano.</li><li><a href="${u('/caca-palavras/dificil/')}">Difícil</a>: 4º e 5º ano, adolescentes e adultos.</li><li><a href="${u('/caca-palavras/para-idosos/')}">Para idosos</a> e <a href="${u('/caca-palavras/letras-grandes/')}">letras grandes</a>: diagrama ampliado para quem tem dificuldade de enxergar.</li></ul><p class="note">As faixas de ano são só uma sugestão nossa: quem conhece a turma é você.</p>`,
      },
    ],
    groups: [
      ...themeBlocks,
      {
        h2: 'Passatempos parecidos',
        links: [
          ['/cruzadinha/', 'Cruzadinhas'],
          ['/sudoku/', 'Sudoku'],
          ['/labirinto/', 'Labirintos'],
          ['/bingo/', 'Bingo de palavras'],
          ['/jogar/caca-palavras/', 'Jogar caça-palavras online'],
        ],
      },
    ],
    faq: WORD_SEARCH_FAQ,
    breadcrumbs: [],
  });

  // Collections by version
  const COLLECTIONS = {
    facil: {
      v: 'facil',
      theme: 'animais',
      h1: 'Caça-palavras fácil para imprimir',
      title: 'Caça-palavras fácil para imprimir (1º e 2º ano)',
      description:
        'Caça-palavras fáceis para imprimir: 8 palavras só na horizontal e na vertical, em diagrama 10 × 10 com letras bem legíveis. Dezenas de temas, com gabarito.',
      intro:
        'Caça-palavras para quem está começando a ler: poucas palavras, diagrama pequeno e nada de diagonais ou palavras invertidas. Escolha um tema e imprima.',
      text: 'No nível fácil, todas as palavras são lidas da esquerda para a direita ou de cima para baixo, como em um texto. Isso ajuda a criança a treinar a varredura visual sem se frustrar. Se ainda estiver difícil, experimente a versão de letras grandes do mesmo tema.',
    },
    dificil: {
      v: 'dificil',
      theme: 'paises',
      h1: 'Caça-palavras difícil para imprimir',
      title: 'Caça-palavras difícil para imprimir (todas as direções)',
      description:
        'Caça-palavras difíceis para imprimir: 16 palavras em todas as direções, inclusive de trás para frente, em diagrama 15 × 15. Dezenas de temas, com gabarito.',
      intro:
        'Para quem já tira de letra os níveis anteriores: diagrama de 15 × 15, 16 palavras e todas as oito direções possíveis, inclusive de trás para frente.',
      text: 'Uma boa estratégia para o nível difícil é procurar primeiro as letras menos comuns de cada palavra (como X, Z, Q e J) e, a partir delas, testar as oito direções. Para um desafio maior, use no gerador o tamanho 18 × 18.',
    },
    'para-idosos': {
      v: 'idosos',
      theme: 'flores',
      h1: 'Caça-palavras para idosos',
      title: 'Caça-palavras para idosos para imprimir (letras grandes)',
      description:
        'Caça-palavras para idosos com letras grandes e em negrito, sem diagonais nem palavras invertidas. Temas como flores, receitas, músicas e coisas de antigamente. Com gabarito.',
      intro:
        'Diagramas com letras grandes e em negrito, sem diagonais e sem palavras de trás para frente, em temas que puxam conversa e lembranças: flores, comidas, ritmos brasileiros, coisas de antigamente.',
      text: 'Para familiares e cuidadores: prefira um lugar bem iluminado, lápis macio ou marca-texto e nenhum relógio por perto. O passatempo funciona melhor como momento agradável e de conversa do que como teste. Este material é recreativo e não substitui a orientação de profissionais de saúde.',
    },
    'letras-grandes': {
      v: 'letras-grandes',
      theme: 'frutas',
      h1: 'Caça-palavras com letras grandes',
      title: 'Caça-palavras com letras grandes para imprimir',
      description:
        'Caça-palavras de letras grandes para imprimir: diagrama 10 × 10 que ocupa a folha A4 inteira, com letras de cerca de 1 cm. Para baixa visão, idosos e crianças pequenas.',
      intro:
        'O diagrama ocupa a largura toda da folha A4 e cada letra fica com cerca de 1 cm de altura. São 8 palavras por folha, com lista também ampliada.',
      text: 'Além de ajudar quem tem baixa visão, as letras grandes são ótimas para a educação infantil e para atividades coletivas: a folha pode ser colada no quadro ou ampliada na copiadora sem perder a nitidez.',
    },
  };
  for (const [collectionSlug, c] of Object.entries(COLLECTIONS)) {
    if (!themes[c.theme]) throw new Error(`/caca-palavras/${collectionSlug}/: theme does not exist "${c.theme}"`);
    const list = slugs.filter(s => hasVersion(themes[s], c.v));
    const preferred =
      c.v === 'idosos'
        ? [
            'flores',
            'ervas-e-temperos',
            'antigamente',
            'ritmos-brasileiros',
            'comidas-brasileiras',
            'costura-e-artesanato',
            'frutas',
            'aves',
            'cozinha',
            'estados-do-brasil',
            'capitais-do-brasil',
            'biblico',
          ]
        : [];
    const sorted = [...preferred.filter(s => list.includes(s)), ...list.filter(s => !preferred.includes(s))];
    pages.push({
      path: `/caca-palavras/${collectionSlug}/`,
      color: 'search',
      og: 'caca-palavras',
      title: c.title,
      description: c.description,
      h1: c.h1,
      intro: c.intro,
      activity: { type: 'caca-palavras', params: WORD_SEARCH_VERSIONS[c.v].params, themeSlug: c.theme },
      sections: [
        {
          h2: 'Dicas de uso',
          html: `<p>${esc(c.text)}</p><p>A folha acima usa o tema ${esc(themes[c.theme].title)}. Escolha outro tema na lista abaixo ou troque as palavras pelas suas no campo de opções.</p>`,
        },
      ],
      groups: [
        {
          h2: `Todos os temas nesta versão (${sorted.length})`,
          links: sorted.map(s => [wordSearchPath(s, c.v), themes[s].title]),
          columns: true,
        },
        {
          h2: 'Veja também',
          links: [
            ['/caca-palavras/', 'Gerador com as suas palavras'],
            ...Object.keys(COLLECTIONS)
              .filter(k => k !== collectionSlug)
              .map(k => [`/caca-palavras/${k}/`, COLLECTIONS[k].h1]),
            ...(c.v === 'idosos' ? [['/atividades/para-idosos/', 'Mais atividades para idosos']] : []),
          ],
        },
      ],
      breadcrumbs: [['Caça-palavras', '/caca-palavras/']],
    });
  }
  return pages;
}
