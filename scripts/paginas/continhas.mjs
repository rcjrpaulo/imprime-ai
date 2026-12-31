// Páginas de continhas.
import { esc } from '../util.mjs';
import * as ct from '../../src/lib/continhas.js';
import { AVISO_ANO } from './comum.mjs';

export function paginasContinhas() {
  const P = [];
  const base = def => ({ cor: 'contas', og: 'continhas', migalhas: [['Continhas', '/continhas/']], ...def });
  const linksOps = [
    ['/continhas/adicao/', 'Adição'],
    ['/continhas/subtracao/', 'Subtração'],
    ['/continhas/multiplicacao/', 'Multiplicação'],
    ['/continhas/divisao/', 'Divisão'],
  ];
  const linksAnos = [1, 2, 3, 4, 5].map(a => [`/continhas/${a}-ano/`, `Continhas do ${a}º ano`]);
  const outros = {
    h2: 'Veja também',
    links: [
      ['/tabuada/', 'Tabuada para imprimir'],
      ['/jogar/tabuada/', 'Treino de tabuada online'],
      ['/bingo/tabuada/', 'Bingo da tabuada'],
      ['/continhas/', 'Gerador de continhas'],
    ],
  };

  const ANOS = {
    1: {
      resumo: 'adição e subtração com números até 20, em linha',
      texto:
        'No 1º ano o foco costuma ser juntar e tirar quantidades pequenas. As contas vêm em linha (7 + 5 = ___), com números até 20, para a criança resolver contando nos dedos, com tampinhas ou na reta numérica.',
      dica: 'Deixe material de contagem por perto. Se quiser trabalhar o pensamento inverso, troque o formato para "com lacuna" (7 + ___ = 12).',
    },
    2: {
      resumo: 'adição e subtração com dezenas e as primeiras multiplicações',
      texto:
        'No 2º ano entram as contas armadas com números de dois algarismos, com e sem reagrupamento ("vai um" e "pedir emprestado"), e as primeiras multiplicações, pelas tabuadas do 2, do 5 e do 10.',
      dica: 'Se a turma ainda não viu reagrupamento, escolha "só contas sem reagrupamento" nas opções. Quando o assunto for introduzido, troque para "só com".',
    },
    3: {
      resumo: 'números até 999, tabuadas do 2 ao 10 e divisão exata',
      texto:
        'No 3º ano as contas de adição e subtração chegam às centenas, a multiplicação cobre as tabuadas até o 10 e aparece a divisão exata, dentro da tabuada.',
      dica: 'Para a divisão, lembre a criança de que dividir é procurar na tabuada: 42 ÷ 6 é o mesmo que perguntar "6 vezes quanto dá 42?".',
    },
    4: {
      resumo: 'números grandes, multiplicação por um algarismo e divisão armada',
      texto:
        'No 4º ano os números passam do milhar, a multiplicação é feita com um fator de dois ou três algarismos e a divisão por um algarismo é resolvida na chave.',
      dica: 'Divisões e multiplicações longas pedem espaço: por isso a folha traz menos contas, com área de rascunho maior.',
    },
    5: {
      resumo: 'multiplicação e divisão por dois algarismos',
      texto:
        'No 5º ano a mistura privilegia as operações mais trabalhosas: multiplicação por dois algarismos e divisão com divisor de dois algarismos, além de subtrações com números grandes.',
      dica: 'Peça que os alunos façam a prova real: multiplicar o quociente pelo divisor e somar o resto precisa devolver o dividendo.',
    },
  };
  for (const [ano, t] of Object.entries(ANOS)) {
    P.push(
      base({
        caminho: `/continhas/${ano}-ano/`,
        titulo: `Continhas para o ${ano}º ano para imprimir, com gabarito`,
        descricao: `Folha de continhas para o ${ano}º ano: ${t.resumo}. Em A4, com gabarito. Gere folhas novas sem limite.`,
        h1: `Continhas para o ${ano}º ano`,
        intro: `Folha com ${t.resumo}. Cada clique em "Gerar outra" cria contas novas, e o gabarito sai em página separada.`,
        atividade: { tipo: 'continhas', params: { op: `ano${ano}`, f: ct.ANOS[ano].formato } },
        secoes: [{ h2: `O que entra na folha do ${ano}º ano`, html: `<p>${t.texto}</p><p>${t.dica}</p>${AVISO_ANO}` }],
        grupos: [
          { h2: 'Outros anos', links: linksAnos.filter(([c]) => c !== `/continhas/${ano}-ano/`) },
          { h2: 'Por operação', links: linksOps },
          {
            h2: `Mais para o ${ano}º ano`,
            links: [[`/atividades/${ano}-ano/`, `Todas as atividades para o ${ano}º ano`], ...outros.links.slice(0, 2)],
          },
        ],
      })
    );
  }

  const OPS = {
    adicao: {
      nome: 'adição',
      n: '3',
      texto:
        'Contas de somar em cinco níveis: somas até 10, somas até 20, números de dois algarismos, de três e de quatro ou cinco. A partir do terceiro nível dá para escolher se as contas terão ou não reagrupamento, o famoso "vai um".',
      extra: [
        ['/continhas/adicao-ate-10/', 'Adição até 10'],
        ['/continhas/adicao-ate-20/', 'Adição até 20'],
        ['/continhas/adicao-sem-reagrupamento/', 'Adição sem reagrupamento'],
        ['/continhas/adicao-com-reagrupamento/', 'Adição com reagrupamento'],
      ],
    },
    subtracao: {
      nome: 'subtração',
      n: '3',
      texto:
        'Contas de subtrair em cinco níveis, sempre com resultado maior ou igual a zero. A partir dos números de dois algarismos você escolhe se quer contas com ou sem reagrupamento ("pedir emprestado", também chamado de recurso ou desagrupamento).',
      extra: [
        ['/continhas/subtracao-ate-10/', 'Subtração até 10'],
        ['/continhas/subtracao-ate-20/', 'Subtração até 20'],
        ['/continhas/subtracao-sem-reagrupamento/', 'Subtração sem reagrupamento'],
        ['/continhas/subtracao-com-reagrupamento/', 'Subtração com reagrupamento'],
      ],
    },
    multiplicacao: {
      nome: 'multiplicação',
      n: '3',
      texto:
        'Da tabuada do 2 até a multiplicação por dois algarismos. Os três primeiros níveis treinam os fatos da tabuada; os dois últimos são contas armadas com vários passos.',
      extra: [
        ['/continhas/multiplicacao-por-2-algarismos/', 'Multiplicação por 2 algarismos'],
        ['/tabuada/', 'Tabuada para imprimir'],
      ],
    },
    divisao: {
      nome: 'divisão',
      n: '2',
      texto:
        'Da divisão dentro da tabuada até a divisão por dois algarismos. As contas armadas usam o método da chave, como se ensina no Brasil: dividendo à esquerda, divisor dentro da chave e quociente embaixo.',
      extra: [
        ['/continhas/divisao-com-resto/', 'Divisão com resto'],
        ['/continhas/divisao-por-2-algarismos/', 'Divisão por 2 algarismos'],
      ],
    },
  };
  for (const [op, t] of Object.entries(OPS)) {
    P.push(
      base({
        caminho: `/continhas/${op}/`,
        titulo: `Continhas de ${t.nome} para imprimir, com gabarito`,
        descricao: `Contas de ${t.nome} para imprimir em A4, em 5 níveis de dificuldade, armadas ou em linha, com gabarito. Gere folhas novas sem limite, grátis e sem cadastro.`,
        h1: `Continhas de ${t.nome}`,
        intro: `Folhas de ${t.nome} geradas na hora, com gabarito. Escolha a dificuldade, o formato (armada, em linha ou com lacuna) e a quantidade de contas.`,
        atividade: { tipo: 'continhas', params: { op, n: t.n } },
        secoes: [
          {
            h2: `Níveis de ${t.nome}`,
            html: `<p>${t.texto}</p><ol>${Object.values(ct.NIVEIS[op])
              .map(n => `<li>${esc(n.rotulo.charAt(0).toUpperCase() + n.rotulo.slice(1))}</li>`)
              .join('')}</ol>`,
          },
        ],
        grupos: [
          { h2: `Folhas prontas de ${t.nome}`, links: t.extra },
          { h2: 'Outras operações', links: linksOps.filter(([c]) => c !== `/continhas/${op}/`) },
          { h2: 'Por ano escolar', links: linksAnos },
        ],
      })
    );
  }

  const PRONTAS = [
    [
      'adicao-ate-10',
      'Adição até 10',
      { op: 'adicao', n: '1', f: 'linha' },
      'Somas com resultado até 10, em linha. É a primeira folha de continhas: dá para resolver com os dedos, com tampinhas ou desenhando bolinhas ao lado de cada conta.',
    ],
    [
      'adicao-ate-20',
      'Adição até 20',
      { op: 'adicao', n: '2', f: 'linha' },
      'Somas com resultado entre 11 e 20. Boas para treinar a estratégia de "completar dez": em 8 + 5, tirar 2 do 5 para formar 10 e somar os 3 que sobraram.',
    ],
    [
      'adicao-sem-reagrupamento',
      'Adição sem reagrupamento',
      { op: 'adicao', n: '3', r: 'sem' },
      'Contas armadas de dois algarismos em que a soma de cada coluna nunca passa de 9. Servem para ensinar o alinhamento de unidades e dezenas antes de apresentar o "vai um".',
    ],
    [
      'adicao-com-reagrupamento',
      'Adição com reagrupamento',
      { op: 'adicao', n: '3', r: 'com' },
      'Todas as contas desta folha têm pelo menos um "vai um": a soma de uma coluna passa de 9 e uma dezena precisa ser levada para a coluna seguinte. Também é chamada de adição com reserva.',
    ],
    [
      'subtracao-ate-10',
      'Subtração até 10',
      { op: 'subtracao', n: '1', f: 'linha' },
      'Subtrações com números até 10, em linha. Para os primeiros contatos com a ideia de tirar, comparar e completar.',
    ],
    [
      'subtracao-ate-20',
      'Subtração até 20',
      { op: 'subtracao', n: '2', f: 'linha' },
      'Subtrações com o primeiro número entre 11 e 20. A reta numérica ajuda: a criança volta casas a partir do número maior.',
    ],
    [
      'subtracao-sem-reagrupamento',
      'Subtração sem reagrupamento',
      { op: 'subtracao', n: '3', r: 'sem' },
      'Contas armadas em que cada algarismo de cima é maior ou igual ao de baixo, sem necessidade de "pedir emprestado". Também chamada de subtração sem recurso.',
    ],
    [
      'subtracao-com-reagrupamento',
      'Subtração com reagrupamento',
      { op: 'subtracao', n: '3', r: 'com' },
      'Todas as contas pedem pelo menos uma troca: desmanchar uma dezena em dez unidades para conseguir subtrair. É a subtração com recurso, ou "pedindo emprestado".',
    ],
    [
      'multiplicacao-por-2-algarismos',
      'Multiplicação por 2 algarismos',
      { op: 'multiplicacao', n: '5' },
      'Contas armadas em que o segundo fator tem dois algarismos. A folha traz menos contas porque cada uma precisa de espaço para os dois produtos parciais e a soma final.',
    ],
    [
      'divisao-com-resto',
      'Divisão com resto',
      { op: 'divisao', n: '4' },
      'Divisões por um algarismo que não são exatas: sempre sobra um resto maior que zero e menor que o divisor. O gabarito mostra o quociente e o resto.',
    ],
    [
      'divisao-por-2-algarismos',
      'Divisão por 2 algarismos',
      { op: 'divisao', n: '5' },
      'Divisões com divisor de dois algarismos, exatas e com resto, para resolver pelo método da chave. É o tipo de conta que costuma aparecer no 5º ano.',
    ],
    [
      'contas-com-lacuna',
      'Contas com lacuna (termo desconhecido)',
      { op: 'ano1', f: 'lacuna' },
      'Em vez do resultado, falta um dos termos: 7 + ___ = 12 ou ___ − 4 = 9. Esse formato desenvolve o pensamento inverso e prepara para a ideia de valor desconhecido. Troque o conteúdo nas opções para usar com multiplicação e divisão.',
    ],
  ];
  for (const [slug, nome, params, texto] of PRONTAS) {
    P.push(
      base({
        caminho: `/continhas/${slug}/`,
        titulo: `${nome}: continhas para imprimir com gabarito`,
        descricao: `${nome}: folha de contas para imprimir em A4, com gabarito em página separada. Gere quantas folhas diferentes quiser, grátis e sem cadastro.`,
        h1: nome,
        intro: texto,
        atividade: { tipo: 'continhas', params },
        secoes: [
          {
            h2: 'Como usar',
            html: '<p>Imprima uma folha para aplicar e use o gabarito para corrigir, ou entregue o gabarito para a criança conferir sozinha. Para lição de casa da semana, gere cinco folhas diferentes: cada uma tem o seu código no rodapé.</p><p>No campo de opções você muda a quantidade de contas, o formato e a dificuldade sem sair da página.</p>',
          },
        ],
        grupos: [
          {
            h2: 'Outras folhas prontas',
            links: PRONTAS.filter(([s]) => s !== slug).map(([s, n]) => [`/continhas/${s}/`, n]),
          },
          { h2: 'Por operação e por ano', links: [...linksOps, ...linksAnos] },
        ],
      })
    );
  }

  P.push(
    base({
      caminho: '/continhas/',
      migalhas: [],
      titulo: 'Continhas para imprimir: adição, subtração, multiplicação e divisão',
      descricao:
        'Gerador de continhas para imprimir do 1º ao 5º ano: contas armadas ou em linha, com e sem reagrupamento, com lacuna e gabarito. Folhas novas a cada clique, grátis.',
      h1: 'Continhas para imprimir',
      intro:
        'Escolha a operação ou o ano escolar, a dificuldade e o formato. A folha sai em A4 com espaço para o rascunho e gabarito em página separada.',
      atividade: { tipo: 'continhas', params: { op: 'adicao', n: '3' } },
      secoes: [
        {
          h2: 'O que dá para ajustar',
          html:
            '<ul><li><b>Conteúdo:</b> uma operação (adição, subtração, multiplicação ou divisão) ou a mistura sugerida para cada ano, do 1º ao 5º.</li><li><b>Dificuldade:</b> cinco níveis por operação, das somas até 10 às contas com números de cinco algarismos.</li><li><b>Formato:</b> conta armada na vertical, em linha (12 + 7 = ___) ou com lacuna (12 + ___ = 19).</li><li><b>Reagrupamento:</b> só com, só sem ou misturado, para adição e subtração.</li><li><b>Quantidade:</b> de 8 a 30 contas por folha.</li></ul>' +
            AVISO_ANO,
        },
      ],
      grupos: [
        { h2: 'Por ano escolar', links: linksAnos },
        { h2: 'Por operação', links: linksOps },
        { h2: 'Folhas prontas', links: PRONTAS.map(([s, n]) => [`/continhas/${s}/`, n]), colunas: true },
        outros,
      ],
      faq: [
        [
          'O que é reagrupamento?',
          'É a troca entre ordens do número. Na adição, quando a soma de uma coluna passa de 9, uma dezena "vai" para a coluna seguinte. Na subtração, quando o algarismo de cima é menor que o de baixo, é preciso desmanchar uma dezena ("pedir emprestado"). Também se usam os nomes reserva e recurso.',
        ],
        [
          'As contas de subtração podem dar resultado negativo?',
          'Não. O primeiro número é sempre maior ou igual ao segundo.',
        ],
        [
          'Como é a conta de divisão armada?',
          'Pelo método da chave, usado nas escolas brasileiras: o dividendo fica à esquerda, o divisor dentro da chave e o quociente embaixo dele. O gabarito mostra o quociente e, quando houver, o resto.',
        ],
        [
          'Posso gerar folhas diferentes para cada aluno?',
          'Sim. Cada clique em "Gerar outra" cria uma folha nova, com código próprio no rodapé e gabarito correspondente.',
        ],
      ],
    })
  );
  return P;
}
