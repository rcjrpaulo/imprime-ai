// Páginas de sudoku.
import * as sd from '../../src/lib/sudoku.js';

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
