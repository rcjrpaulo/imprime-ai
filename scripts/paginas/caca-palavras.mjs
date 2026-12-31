// Páginas de caça-palavras: gerador, índices de versão e uma página por tema e versão.
import { esc } from '../util.mjs';
import { chavePalavra } from '../../src/lib/texto.js';

export const NOMES_GRUPO = {
  natureza: 'Natureza e ciências',
  escola: 'Escola',
  cotidiano: 'Dia a dia',
  'brasil-e-mundo': 'Brasil e mundo',
  datas: 'Datas comemorativas',
  ingles: 'Inglês',
  cultura: 'Cultura e lazer',
};

export const VERSOES_CP = {
  '': {
    params: { nivel: 'medio', tam: 'm', letras: 'normal' },
    rotulo: 'Nível médio',
    titulo: t => `Caça-palavras ${t}: para imprimir com gabarito`,
    descricao: t =>
      `Caça-palavras com o tema ${t} pronto para imprimir em A4, com gabarito. Nível médio (13 × 13, com diagonais). Gere outra versão ou jogue online.`,
    h1: t => `Caça-palavras: ${t}`,
    resumo: 'Nesta folha são 12 palavras em um diagrama de 13 × 13 letras, na horizontal, na vertical e na diagonal.',
    dica: 'O nível médio costuma funcionar bem do 2º ao 4º ano: as diagonais pedem mais atenção, mas nenhuma palavra está de trás para frente.',
  },
  facil: {
    params: { nivel: 'facil', tam: 'p', letras: 'normal' },
    rotulo: 'Fácil',
    titulo: t => `Caça-palavras ${t} fácil para imprimir`,
    descricao: t =>
      `Caça-palavras fácil com o tema ${t}: 8 palavras só na horizontal e na vertical, em diagrama 10 × 10. Para imprimir em A4, com gabarito.`,
    h1: t => `Caça-palavras fácil: ${t}`,
    resumo:
      'Versão fácil: 8 palavras em um diagrama de 10 × 10, só na horizontal e na vertical, sempre da esquerda para a direita e de cima para baixo.',
    dica: 'É o nível indicado para quem está começando a ler, em geral no 1º e no 2º ano. Se a criança travar, sugira procurar primeiro a letra inicial de cada palavra.',
  },
  dificil: {
    params: { nivel: 'dificil', tam: 'g', letras: 'normal' },
    rotulo: 'Difícil',
    titulo: t => `Caça-palavras ${t} difícil para imprimir`,
    descricao: t =>
      `Caça-palavras difícil com o tema ${t}: 16 palavras em todas as direções, inclusive invertidas, em diagrama 15 × 15. Para imprimir, com gabarito.`,
    h1: t => `Caça-palavras difícil: ${t}`,
    resumo:
      'Versão difícil: 16 palavras em um diagrama de 15 × 15, em todas as direções, inclusive de trás para frente.',
    dica: 'Bom desafio para o 4º e o 5º ano, adolescentes e adultos. Vale cronometrar e comparar o tempo com o de outra folha do mesmo nível.',
  },
  idosos: {
    params: { nivel: 'facil', tam: 'm', letras: 'grandes' },
    rotulo: 'Para idosos',
    titulo: t => `Caça-palavras ${t} para idosos (letras grandes)`,
    descricao: t =>
      `Caça-palavras para idosos com o tema ${t}: letras grandes e em negrito, sem palavras invertidas nem diagonais. Para imprimir em A4, com gabarito.`,
    h1: t => `Caça-palavras para idosos: ${t}`,
    resumo:
      'Versão para idosos: letras grandes e em negrito, 12 palavras só na horizontal e na vertical, sem diagonais e sem palavras de trás para frente.',
    dica: 'Pensada para quem tem a vista cansada: o diagrama ocupa a largura toda da folha e a lista de palavras também vem ampliada. Deixe a pessoa fazer no próprio ritmo; se preferir letras ainda maiores, use a versão de letras grandes. É um passatempo, não substitui acompanhamento profissional.',
  },
  'letras-grandes': {
    params: { nivel: 'medio', tam: 'p', letras: 'grandes' },
    rotulo: 'Letras grandes',
    titulo: t => `Caça-palavras ${t} com letras grandes para imprimir`,
    descricao: t =>
      `Caça-palavras de letras grandes com o tema ${t}: diagrama 10 × 10 na folha A4 inteira, 8 palavras e gabarito. Para baixa visão e crianças.`,
    h1: t => `Caça-palavras com letras grandes: ${t}`,
    resumo:
      'Versão de letras grandes: diagrama de 10 × 10 que ocupa a largura toda da folha (cada letra fica com cerca de 1 cm de altura), com 8 palavras na horizontal, na vertical e na diagonal.',
    dica: 'Serve para pessoas com baixa visão, para crianças pequenas e para colar no quadro ou projetar na parede em uma atividade coletiva.',
  },
};
const temVersao = (tema, v) => !(v === 'idosos' && tema.grupo === 'ingles');
const caminhoCP = (slug, v) => `/caca-palavras/${slug}/${v ? v + '/' : ''}`;

const FAQ_CP = [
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

export function paginasCacaPalavras({ temas, datas, u }) {
  const paginas = [];
  const slugs = Object.keys(temas);
  const porGrupo = {};
  for (const s of slugs) (porGrupo[temas[s].grupo] ||= []).push(s);
  const comDicas = new Set(slugs.filter(s => temas[s].dicas));

  for (const slug of slugs) {
    const tema = temas[slug];
    const vizinhos = porGrupo[tema.grupo].filter(s => s !== slug);
    const pos = porGrupo[tema.grupo].indexOf(slug);
    const parecidos = Array.from(
      { length: Math.min(8, vizinhos.length) },
      (_, i) => vizinhos[(pos + i) % vizinhos.length]
    );
    for (const [v, def] of Object.entries(VERSOES_CP)) {
      if (!temVersao(tema, v)) continue;
      const caminho = caminhoCP(slug, v);
      const outras = Object.entries(VERSOES_CP)
        .filter(([k]) => k !== v && temVersao(tema, k))
        .map(([k, d]) => [caminhoCP(slug, k), `${d.rotulo}`]);
      if (comDicas.has(slug)) outras.push([`/cruzadinha/${slug}/`, 'Cruzadinha do tema']);
      const grupos = [{ h2: `Outras versões de ${tema.titulo}`, links: outras }];
      if (tema.data && datas[tema.data])
        grupos.push({
          h2: 'Data comemorativa',
          links: [[`/datas-comemorativas/${tema.data}/`, `Atividades para ${datas[tema.data].titulo}`]],
        });
      grupos.push({
        h2: `Mais temas de ${NOMES_GRUPO[tema.grupo].toLowerCase()}`,
        links: [
          ...parecidos.map(s => [caminhoCP(s, temVersao(temas[s], v) ? v : ''), temas[s].titulo]),
          ['/caca-palavras/', 'Todos os temas'],
        ],
      });
      paginas.push({
        caminho,
        cor: 'caca',
        og: 'caca-palavras',
        titulo: def.titulo(tema.titulo),
        descricao: def.descricao(tema.titulo),
        h1: def.h1(tema.titulo),
        intro: `${tema.descricao} ${def.resumo}`,
        atividade: { tipo: 'caca-palavras', params: def.params, temaSlug: slug },
        secoes: [
          {
            h2: 'Como usar em sala ou em casa',
            html: `<p>${esc(tema.comoUsar)}</p><p>${esc(def.dica)}</p><p>Quer outro diagrama com o mesmo tema? Toque em <b>Gerar outra</b>: as palavras são sorteadas de novo entre as ${tema.palavras.length} da lista e mudam de lugar. Para dar folhas diferentes a cada aluno e evitar cola, gere e imprima uma de cada vez.</p>`,
          },
          {
            h2: `Palavras do tema ${esc(tema.titulo)}`,
            html: `<p>A lista completa tem ${tema.palavras.length} palavras; cada folha sorteia algumas delas. ${tema.palavras.some(p => p !== chavePalavra(p)) ? 'No diagrama elas aparecem sem acento, sem espaço e sem hífen.' : ''}</p><p class="palavras-tema">${tema.palavras.map(esc).join(' · ')}</p>`,
          },
        ],
        grupos,
        migalhas: v
          ? [
              ['Caça-palavras', '/caca-palavras/'],
              [tema.titulo, caminhoCP(slug, '')],
            ]
          : [['Caça-palavras', '/caca-palavras/']],
      });
    }
  }

  // Página principal: gerador com lista própria + todos os temas
  const blocosTemas = Object.entries(NOMES_GRUPO)
    .filter(([g]) => porGrupo[g])
    .map(([g, nome]) => ({
      h2: `Temas de ${nome.toLowerCase()}`,
      links: porGrupo[g].map(s => [caminhoCP(s, ''), temas[s].titulo]),
      colunas: true,
    }));
  paginas.push({
    caminho: '/caca-palavras/',
    cor: 'caca',
    og: 'caca-palavras',
    titulo: 'Gerador de caça-palavras para imprimir, com gabarito',
    descricao: `Crie caça-palavras com as suas palavras ou escolha entre ${slugs.length} temas prontos. Três níveis, letras grandes para idosos, folha A4 limpa com gabarito. Grátis e sem cadastro.`,
    h1: 'Caça-palavras para imprimir',
    intro: `Digite as suas palavras ou escolha um dos ${slugs.length} temas prontos, defina o nível e o tamanho e imprima uma folha A4 limpa, com gabarito em página separada. Tudo é gerado na hora, no seu navegador.`,
    atividade: { tipo: 'caca-palavras', params: { nivel: 'medio', tam: 'm' } },
    secoes: [
      {
        h2: 'Como funciona',
        html: `<ol><li><b>Escolha as palavras.</b> Use a lista de exemplo, escreva as suas (da lição da semana, nomes da turma, vocabulário de inglês) ou abra um dos temas prontos abaixo.</li><li><b>Ajuste o nível.</b> Fácil só tem palavras na horizontal e na vertical; o médio inclui diagonais; o difícil coloca palavras também de trás para frente.</li><li><b>Imprima.</b> A folha sai em A4, com linha para nome, data e turma. O gabarito vem em outra página, que você pode desmarcar antes de imprimir.</li></ol><p>Cada folha tem um código. Com o botão <b>Copiar link desta folha</b> você guarda ou envia o endereço que reabre exatamente o mesmo diagrama.</p>`,
      },
      {
        h2: 'Qual nível escolher',
        html: `<ul><li><a href="${u('/caca-palavras/facil/')}">Fácil</a>: 1º e 2º ano, crianças em alfabetização.</li><li>Médio: do 2º ao 4º ano.</li><li><a href="${u('/caca-palavras/dificil/')}">Difícil</a>: 4º e 5º ano, adolescentes e adultos.</li><li><a href="${u('/caca-palavras/para-idosos/')}">Para idosos</a> e <a href="${u('/caca-palavras/letras-grandes/')}">letras grandes</a>: diagrama ampliado para quem tem dificuldade de enxergar.</li></ul><p class="nota">As faixas de ano são só uma sugestão nossa: quem conhece a turma é você.</p>`,
      },
    ],
    grupos: [
      ...blocosTemas,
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
    faq: FAQ_CP,
    migalhas: [],
  });

  // Coleções por versão
  const COLECOES = {
    facil: {
      v: 'facil',
      tema: 'animais',
      h1: 'Caça-palavras fácil para imprimir',
      titulo: 'Caça-palavras fácil para imprimir (1º e 2º ano)',
      descricao:
        'Caça-palavras fáceis para imprimir: 8 palavras só na horizontal e na vertical, em diagrama 10 × 10 com letras bem legíveis. Dezenas de temas, com gabarito.',
      intro:
        'Caça-palavras para quem está começando a ler: poucas palavras, diagrama pequeno e nada de diagonais ou palavras invertidas. Escolha um tema e imprima.',
      texto:
        'No nível fácil, todas as palavras são lidas da esquerda para a direita ou de cima para baixo, como em um texto. Isso ajuda a criança a treinar a varredura visual sem se frustrar. Se ainda estiver difícil, experimente a versão de letras grandes do mesmo tema.',
    },
    dificil: {
      v: 'dificil',
      tema: 'paises',
      h1: 'Caça-palavras difícil para imprimir',
      titulo: 'Caça-palavras difícil para imprimir (todas as direções)',
      descricao:
        'Caça-palavras difíceis para imprimir: 16 palavras em todas as direções, inclusive de trás para frente, em diagrama 15 × 15. Dezenas de temas, com gabarito.',
      intro:
        'Para quem já tira de letra os níveis anteriores: diagrama de 15 × 15, 16 palavras e todas as oito direções possíveis, inclusive de trás para frente.',
      texto:
        'Uma boa estratégia para o nível difícil é procurar primeiro as letras menos comuns de cada palavra (como X, Z, Q e J) e, a partir delas, testar as oito direções. Para um desafio maior, use no gerador o tamanho 18 × 18.',
    },
    'para-idosos': {
      v: 'idosos',
      tema: 'flores',
      h1: 'Caça-palavras para idosos',
      titulo: 'Caça-palavras para idosos para imprimir (letras grandes)',
      descricao:
        'Caça-palavras para idosos com letras grandes e em negrito, sem diagonais nem palavras invertidas. Temas como flores, receitas, músicas e coisas de antigamente. Com gabarito.',
      intro:
        'Diagramas com letras grandes e em negrito, sem diagonais e sem palavras de trás para frente, em temas que puxam conversa e lembranças: flores, comidas, ritmos brasileiros, coisas de antigamente.',
      texto:
        'Para familiares e cuidadores: prefira um lugar bem iluminado, lápis macio ou marca-texto e nenhum relógio por perto. O passatempo funciona melhor como momento agradável e de conversa do que como teste. Este material é recreativo e não substitui a orientação de profissionais de saúde.',
    },
    'letras-grandes': {
      v: 'letras-grandes',
      tema: 'frutas',
      h1: 'Caça-palavras com letras grandes',
      titulo: 'Caça-palavras com letras grandes para imprimir',
      descricao:
        'Caça-palavras de letras grandes para imprimir: diagrama 10 × 10 que ocupa a folha A4 inteira, com letras de cerca de 1 cm. Para baixa visão, idosos e crianças pequenas.',
      intro:
        'O diagrama ocupa a largura toda da folha A4 e cada letra fica com cerca de 1 cm de altura. São 8 palavras por folha, com lista também ampliada.',
      texto:
        'Além de ajudar quem tem baixa visão, as letras grandes são ótimas para a educação infantil e para atividades coletivas: a folha pode ser colada no quadro ou ampliada na copiadora sem perder a nitidez.',
    },
  };
  for (const [slugColecao, c] of Object.entries(COLECOES)) {
    if (!temas[c.tema]) throw new Error(`/caca-palavras/${slugColecao}/: tema inexistente "${c.tema}"`);
    const lista = slugs.filter(s => temVersao(temas[s], c.v));
    const preferidos =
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
    const ordenada = [...preferidos.filter(s => lista.includes(s)), ...lista.filter(s => !preferidos.includes(s))];
    paginas.push({
      caminho: `/caca-palavras/${slugColecao}/`,
      cor: 'caca',
      og: 'caca-palavras',
      titulo: c.titulo,
      descricao: c.descricao,
      h1: c.h1,
      intro: c.intro,
      atividade: { tipo: 'caca-palavras', params: VERSOES_CP[c.v].params, temaSlug: c.tema },
      secoes: [
        {
          h2: 'Dicas de uso',
          html: `<p>${esc(c.texto)}</p><p>A folha acima usa o tema ${esc(temas[c.tema].titulo)}. Escolha outro tema na lista abaixo ou troque as palavras pelas suas no campo de opções.</p>`,
        },
      ],
      grupos: [
        {
          h2: `Todos os temas nesta versão (${ordenada.length})`,
          links: ordenada.map(s => [caminhoCP(s, c.v), temas[s].titulo]),
          colunas: true,
        },
        {
          h2: 'Veja também',
          links: [
            ['/caca-palavras/', 'Gerador com as suas palavras'],
            ...Object.keys(COLECOES)
              .filter(k => k !== slugColecao)
              .map(k => [`/caca-palavras/${k}/`, COLECOES[k].h1]),
            ...(c.v === 'idosos' ? [['/atividades/para-idosos/', 'Mais atividades para idosos']] : []),
          ],
        },
      ],
      migalhas: [['Caça-palavras', '/caca-palavras/']],
    });
  }
  return paginas;
}
