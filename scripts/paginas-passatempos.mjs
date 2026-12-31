// Páginas de caça-palavras, cruzadinha, sudoku e labirinto.
import { esc } from './util.mjs';
import { chavePalavra } from '../src/lib/texto.js';
import * as sd from '../src/lib/sudoku.js';
import * as lb from '../src/lib/labirinto.js';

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

// ------------------------------------------------------------------ cruzadinha
export function paginasCruzadinha({ temas, u }) {
  const comDicas = Object.keys(temas).filter(s => temas[s].dicas);
  const paginas = comDicas.map((slug, i) => {
    const tema = temas[slug];
    const n = Object.keys(tema.dicas).length;
    const outros = Array.from({ length: 8 }, (_, k) => comDicas[(i + 1 + k) % comDicas.length]);
    return {
      caminho: `/cruzadinha/${slug}/`,
      cor: 'cruz',
      og: 'cruzadinha',
      titulo: `Cruzadinha ${tema.titulo}: para imprimir com gabarito`,
      descricao: `Cruzadinha (palavras cruzadas) com o tema ${tema.titulo}, com dicas claras e gabarito. Imprima em A4, gere outra versão com um clique ou resolva online.`,
      h1: `Cruzadinha: ${tema.titulo}`,
      intro: `${tema.descricao} Leia as dicas, descubra as palavras e preencha os quadrinhos: a folha sai pronta em A4, com o gabarito em página separada.`,
      atividade: { tipo: 'cruzadinha', params: { q: '10' }, temaSlug: slug },
      secoes: [
        {
          h2: 'Como usar em sala ou em casa',
          html: `<p>${esc(tema.comoUsar)}</p><p>Este tema tem ${n} palavras com dica; cada folha sorteia até 10 e monta um diagrama novo. Para crianças no começo da alfabetização, ligue a opção <b>Banco de palavras na folha</b>: as respostas aparecem embaralhadas e a tarefa passa a ser descobrir onde cada uma se encaixa.</p><p>As palavras são escritas sem acento e sem espaço. O Ç ocupa um quadrinho próprio.</p>`,
        },
      ],
      grupos: [
        {
          h2: `Mais atividades de ${tema.titulo}`,
          links: [
            [`/caca-palavras/${slug}/`, 'Caça-palavras do tema'],
            [`/caca-palavras/${slug}/facil/`, 'Caça-palavras fácil'],
            [`/jogar/cruzadinha/#tema=${slug}&s=${slug}`, 'Resolver uma cruzadinha deste tema online'],
          ],
        },
        {
          h2: 'Outras cruzadinhas',
          links: [...outros.map(s => [`/cruzadinha/${s}/`, temas[s].titulo]), ['/cruzadinha/', 'Todas as cruzadinhas']],
        },
      ],
      migalhas: [['Cruzadinha', '/cruzadinha/']],
    };
  });
  paginas.push({
    caminho: '/cruzadinha/',
    cor: 'cruz',
    og: 'cruzadinha',
    titulo: 'Gerador de cruzadinha para imprimir, com gabarito',
    descricao: `Monte cruzadinhas com as suas palavras e dicas ou escolha entre ${comDicas.length} temas prontos. O encaixe e a numeração são automáticos. Folha A4 com gabarito, grátis.`,
    h1: 'Cruzadinha para imprimir',
    intro: `Escreva as palavras e as dicas (ou escolha um dos ${comDicas.length} temas prontos) e o gerador encaixa tudo sozinho, numera as casas e monta a folha com gabarito.`,
    atividade: { tipo: 'cruzadinha', params: { q: '10' } },
    secoes: [
      {
        h2: 'Como criar a sua cruzadinha',
        html: `<ol><li>No campo <b>Suas palavras e dicas</b>, escreva uma linha para cada palavra, no formato <code>palavra = dica</code>. Exemplo: <code>abelha = Inseto que faz mel</code>.</li><li>Coloque pelo menos 4 linhas; com 8 a 12 o diagrama fica mais bonito.</li><li>Se alguma palavra não encaixar (por não ter letra em comum com as outras), o gerador avisa. Toque em <b>Gerar outra</b> ou troque a palavra.</li></ol><p>Boas dicas são curtas, têm uma única resposta possível e não repetem a própria palavra. Para revisão de conteúdo, use definições da matéria; para alfabetização, características simples do objeto.</p>`,
      },
      {
        h2: 'Regras do diagrama',
        html: '<p>As palavras entram sem acento e sem espaço, e o Ç é tratado como letra própria. Duas palavras só se cruzam em letras iguais e nunca ficam encostadas lado a lado, de modo que toda sequência de quadrinhos corresponde a uma dica. A numeração segue o padrão dos passatempos de banca: da esquerda para a direita, de cima para baixo.</p>',
      },
    ],
    grupos: [
      {
        h2: 'Cruzadinhas prontas por tema',
        links: comDicas.map(s => [`/cruzadinha/${s}/`, temas[s].titulo]),
        colunas: true,
      },
      {
        h2: 'Passatempos parecidos',
        links: [
          ['/caca-palavras/', 'Caça-palavras'],
          ['/sudoku/', 'Sudoku'],
          ['/alfabetizacao/', 'Alfabetização'],
          ['/jogar/cruzadinha/', 'Jogar cruzadinha online'],
        ],
      },
    ],
    faq: [
      [
        'Quantas palavras cabem em uma cruzadinha?',
        'Até 15 por folha. Com 8 a 12 palavras o diagrama fica equilibrado e as dicas cabem com letra confortável na mesma página.',
      ],
      [
        'Por que uma palavra ficou de fora?',
        'Para entrar, a palavra precisa cruzar com outra em uma letra igual sem encostar nas vizinhas. Se não houver posição válida, ela fica de fora e o site avisa. Gerar outra versão muda a ordem de encaixe e muitas vezes resolve.',
      ],
      [
        'Posso deixar as respostas na folha para ajudar?',
        'Sim. Ligue a opção "Banco de palavras na folha": as respostas aparecem em ordem alfabética acima das dicas, o que ajuda crianças menores.',
      ],
    ],
    migalhas: [],
  });
  return paginas;
}

// ------------------------------------------------------------------ sudoku
export function paginasSudoku({ u }) {
  const base = def => ({ cor: 'sudoku', og: 'sudoku', migalhas: [['Sudoku', '/sudoku/']], ...def });
  const veja = atual => ({
    h2: 'Outros sudokus',
    links: [
      ['/sudoku/facil/', 'Sudoku fácil'],
      ['/sudoku/medio/', 'Sudoku médio'],
      ['/sudoku/dificil/', 'Sudoku difícil'],
      ['/sudoku/4x4/', 'Sudoku 4 × 4'],
      ['/sudoku/6x6/', 'Sudoku 6 × 6'],
      ['/sudoku/infantil/', 'Sudoku infantil'],
      ['/sudoku/para-idosos/', 'Sudoku para idosos'],
      ['/jogar/sudoku/', 'Jogar sudoku online'],
    ].filter(([c]) => c !== atual),
  });
  const regras =
    '<p><b>Regra única:</b> cada linha, cada coluna e cada bloco destacado deve conter todos os números, sem repetir nenhum.</p>';
  const unica =
    '<p>Todos os sudokus do site passam por um verificador que garante <b>uma única solução</b>. Se dois caminhos parecerem possíveis, um deles vai gerar repetição mais adiante.</p>';
  const P = [];
  for (const [nivel, t] of Object.entries({
    facil: {
      nome: 'fácil',
      extra: `Cada sudoku fácil tem cerca de ${sd.NIVEIS[9].facil.pistas} números já preenchidos e pode ser resolvido só com as duas técnicas básicas: procurar a casa onde só cabe um número e procurar o único lugar possível para um número em uma linha, coluna ou bloco. Não é preciso chutar.`,
      q: '2',
    },
    medio: {
      nome: 'médio',
      extra: `O nível médio traz cerca de ${sd.NIVEIS[9].medio.pistas} números preenchidos. Ainda dá para resolver sem chute, mas é preciso olhar várias linhas, colunas e blocos ao mesmo tempo antes de escrever cada número. Anotar os candidatos a lápis no canto das casas ajuda bastante.`,
      q: '2',
    },
    dificil: {
      nome: 'difícil',
      extra: `No nível difícil ficam só entre ${sd.NIVEIS[9].dificil.pistas} e 30 números preenchidos. A solução continua sendo única, mas costuma exigir técnicas mais avançadas (pares, eliminação por bloco) ou testar hipóteses a lápis. Reserve tempo e uma boa borracha.`,
      q: '2',
    },
  })) {
    P.push(
      base({
        caminho: `/sudoku/${nivel}/`,
        titulo: `Sudoku ${t.nome} para imprimir, com gabarito`,
        descricao: `Sudoku ${t.nome} 9 × 9 para imprimir em A4, com solução única garantida e gabarito. Escolha 1, 2, 4 ou 6 por folha, gere novos jogos sem limite ou resolva online.`,
        h1: `Sudoku ${t.nome} para imprimir`,
        intro: `Sudokus 9 × 9 de nível ${t.nome}, gerados na hora e sempre com solução única. Imprima dois por folha (ou escolha 1, 4 ou 6) com o gabarito em página separada.`,
        atividade: { tipo: 'sudoku', params: { tam: '9', nivel, q: t.q } },
        secoes: [{ h2: `Como é o sudoku ${t.nome}`, html: `${regras}<p>${t.extra}</p>${unica}` }],
        grupos: [veja(`/sudoku/${nivel}/`)],
      })
    );
  }
  P.push(
    base({
      caminho: '/sudoku/4x4/',
      titulo: 'Sudoku 4 × 4 para imprimir (infantil), com gabarito',
      descricao:
        'Sudoku 4 × 4 para crianças: números de 1 a 4, quatro ou seis jogos por folha A4, com gabarito. Primeiro contato com o raciocínio lógico, a partir de 5 ou 6 anos.',
      h1: 'Sudoku 4 × 4 para imprimir',
      intro:
        'O primeiro sudoku: só os números de 1 a 4, em um quadro pequeno com quatro blocos de 2 × 2. Quatro jogos por folha, com gabarito.',
      atividade: { tipo: 'sudoku', params: { tam: '4', nivel: 'facil', q: '4' } },
      secoes: [
        {
          h2: 'Como apresentar às crianças',
          html:
            '<p>Explique com uma única frase: "em cada linha, em cada coluna e em cada quadrado pequeno, os números 1, 2, 3 e 4 aparecem uma vez só". Resolva o primeiro junto, perguntando "qual número está faltando nesta linha?".</p><p>Para quem ainda não escreve os números com segurança, recorte fichas de papel com 1, 2, 3 e 4 e deixe a criança colocar e trocar de lugar antes de escrever. Quando o 4 × 4 ficar fácil, passe para o <a href="' +
            u('/sudoku/6x6/') +
            '">6 × 6</a>.</p>' +
            unica,
        },
      ],
      grupos: [veja('/sudoku/4x4/')],
    })
  );
  P.push(
    base({
      caminho: '/sudoku/6x6/',
      titulo: 'Sudoku 6 × 6 para imprimir, com gabarito',
      descricao:
        'Sudoku 6 × 6 para imprimir: números de 1 a 6 em blocos de 2 × 3, quatro jogos por folha A4, com gabarito. Passo intermediário entre o infantil e o clássico.',
      h1: 'Sudoku 6 × 6 para imprimir',
      intro:
        'Números de 1 a 6 em um quadro com seis blocos retangulares de 2 × 3. É o degrau entre o sudoku infantil e o clássico de 9 × 9.',
      atividade: { tipo: 'sudoku', params: { tam: '6', nivel: 'facil', q: '4' } },
      secoes: [
        {
          h2: 'Para quem é',
          html:
            '<p>Costuma funcionar bem a partir do 2º ou 3º ano e também para adultos que querem um passatempo rápido. Os blocos são retângulos deitados (2 linhas por 3 colunas), o que pede atenção no começo.</p>' +
            regras +
            unica,
        },
      ],
      grupos: [veja('/sudoku/6x6/')],
    })
  );
  P.push(
    base({
      caminho: '/sudoku/infantil/',
      titulo: 'Sudoku infantil para imprimir (4 × 4 e 6 × 6)',
      descricao:
        'Sudoku infantil para imprimir: quadros 4 × 4 e 6 × 6 com números grandes, vários por folha e gabarito. Para educação infantil e primeiros anos do fundamental.',
      h1: 'Sudoku infantil para imprimir',
      intro:
        'Sudokus pequenos, com números grandes e poucos espaços vazios, para as crianças aprenderem a regra brincando. A folha abaixo traz seis jogos 4 × 4.',
      atividade: { tipo: 'sudoku', params: { tam: '4', nivel: 'facil', q: '6' } },
      secoes: [
        {
          h2: 'Como usar',
          html:
            '<p>Comece pelo 4 × 4 fácil e só aumente a dificuldade quando a criança terminar uma folha sem ajuda. No campo de opções dá para trocar para 6 × 6 e para os níveis médio e difícil, que deixam menos números preenchidos.</p><p>Seis jogos por folha permitem usar a mesma página em vários dias, ou recortar e distribuir um jogo para cada dupla.</p>' +
            unica,
        },
      ],
      grupos: [
        veja('/sudoku/infantil/'),
        {
          h2: 'Mais para os pequenos',
          links: [
            ['/labirinto/facil/', 'Labirinto fácil'],
            ['/caca-palavras/facil/', 'Caça-palavras fácil'],
            ['/atividades/1-ano/', 'Atividades para o 1º ano'],
          ],
        },
      ],
    })
  );
  P.push(
    base({
      caminho: '/sudoku/para-idosos/',
      titulo: 'Sudoku para idosos para imprimir (números grandes)',
      descricao:
        'Sudoku fácil com números bem grandes, um por folha A4, para idosos e pessoas com baixa visão. Solução única garantida e gabarito em página separada.',
      h1: 'Sudoku para idosos',
      intro:
        'Um sudoku fácil por folha, ocupando quase a página inteira: números grandes, casas largas para escrever e gabarito separado.',
      atividade: { tipo: 'sudoku', params: { tam: '9', nivel: 'facil', q: '1' } },
      secoes: [
        {
          h2: 'Dicas para quem acompanha',
          html:
            '<p>Use lápis macio e borracha, em um lugar bem iluminado. Se o 9 × 9 parecer demais, troque o formato para 6 × 6 no campo de opções: a lógica é a mesma, com menos casas.</p><p>O sudoku é um passatempo. Não há comprovação de que, sozinho, previna doenças; o que vale é ser um momento agradável e desafiador na medida certa.</p>' +
            regras +
            unica,
        },
      ],
      grupos: [
        veja('/sudoku/para-idosos/'),
        {
          h2: 'Mais para idosos',
          links: [
            ['/caca-palavras/para-idosos/', 'Caça-palavras para idosos'],
            ['/atividades/para-idosos/', 'Todas as atividades para idosos'],
          ],
        },
      ],
    })
  );
  P.push(
    base({
      caminho: '/sudoku/',
      migalhas: [],
      titulo: 'Sudoku para imprimir: fácil, médio, difícil e infantil',
      descricao:
        'Gerador de sudoku para imprimir em A4: 9 × 9 em três níveis, 6 × 6 e 4 × 4 infantis. Solução única garantida, gabarito e até 6 jogos por folha. Grátis, sem cadastro.',
      h1: 'Sudoku para imprimir',
      intro:
        'Escolha o formato (4 × 4, 6 × 6 ou 9 × 9), o nível e quantos jogos quer na folha. Cada sudoku é criado na hora e conferido para ter uma única solução.',
      atividade: { tipo: 'sudoku', params: { tam: '9', nivel: 'facil', q: '2' } },
      secoes: [
        {
          h2: 'Como jogar',
          html: `${regras}<p>No 9 × 9 usam-se os números de 1 a 9 e os blocos são quadrados de 3 × 3. No 6 × 6, números de 1 a 6 e blocos de 2 × 3. No 4 × 4, números de 1 a 4 e blocos de 2 × 2.</p><p>Comece pelas linhas, colunas e blocos mais cheios: é onde fica mais fácil descobrir o que falta.</p>`,
        },
        {
          h2: 'Sobre os níveis',
          html: `<ul><li><b>Fácil:</b> cerca de ${sd.NIVEIS[9].facil.pistas} números preenchidos, resolve só com lógica básica.</li><li><b>Médio:</b> cerca de ${sd.NIVEIS[9].medio.pistas} números, ainda sem necessidade de chute.</li><li><b>Difícil:</b> de ${sd.NIVEIS[9].dificil.pistas} a 30 números, pode pedir técnicas avançadas.</li></ul>${unica}`,
        },
      ],
      grupos: [
        veja('/sudoku/'),
        {
          h2: 'Passatempos parecidos',
          links: [
            ['/labirinto/', 'Labirintos'],
            ['/caca-palavras/', 'Caça-palavras'],
            ['/cruzadinha/', 'Cruzadinhas'],
          ],
        },
      ],
      faq: [
        [
          'Os sudokus têm mesmo uma única solução?',
          'Sim. Depois de montar cada jogo, o gerador roda um verificador que conta as soluções possíveis e só aceita o sudoku quando existe exatamente uma. Há testes automáticos no projeto para isso.',
        ],
        [
          'Posso imprimir vários sudokus diferentes de uma vez?',
          'Pode escolher até 6 por folha. Para mais folhas, toque em "Gerar outra" e imprima de novo: cada código gera jogos diferentes.',
        ],
        [
          'Dá para resolver no celular o mesmo sudoku que imprimi?',
          'Sim. O botão "Jogar online" abre o primeiro sudoku da folha no jogo do site, com teclado numérico na tela.',
        ],
      ],
    })
  );
  return P;
}

// ------------------------------------------------------------------ labirinto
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
