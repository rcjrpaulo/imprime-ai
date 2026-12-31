// Páginas de continhas, tabuada, caligrafia, bingo e alfabetização.
import { esc } from './util.mjs';
import * as ct from '../src/lib/continhas.js';
import * as al from '../src/lib/alfabetizacao.js';

const AVISO_ANO =
  '<p class="nota">A distribuição por ano escolar é uma sugestão do site, feita a partir do que costuma ser trabalhado em cada etapa. Ela não é um documento oficial: ajuste a dificuldade ao ritmo da sua turma ou do seu filho.</p>';

// ------------------------------------------------------------------ continhas
export function paginasContinhas({ u }) {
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

// ------------------------------------------------------------------ tabuada
export function paginasTabuada({ u }) {
  const P = [];
  const base = def => ({ cor: 'tab', og: 'tabuada', migalhas: [['Tabuada', '/tabuada/']], ...def });
  const linksNum = Array.from({ length: 10 }, (_, i) => [`/tabuada/do-${i + 1}/`, `Tabuada do ${i + 1}`]);
  const linksOutros = [
    ['/tabuada/tabela-completa/', 'Tabela completa do 1 ao 10'],
    ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
    ['/tabuada/para-preencher/', 'Tabela de multiplicação para preencher'],
    ['/jogar/tabuada/', 'Treino de tabuada online'],
    ['/bingo/tabuada/', 'Bingo da tabuada'],
  ];
  const DICAS = {
    1: 'Qualquer número multiplicado por 1 continua igual. É a tabuada que mostra o que "vezes" quer dizer: 1 × 7 é "uma vez o 7".',
    2: 'É a tabuada do dobro: somar o número com ele mesmo. Todos os resultados são números pares.',
    3: 'Os resultados andam de 3 em 3. Um truque para conferir: somando os algarismos de qualquer resultado, o total é sempre 3, 6 ou 9 (em 3 × 8 = 24, 2 + 4 = 6).',
    4: 'É o dobro do dobro: para fazer 4 × 7, dobre o 7 (14) e dobre de novo (28).',
    5: 'Todos os resultados terminam em 0 ou em 5, como os minutos do relógio. Multiplicar por 5 é o mesmo que achar a metade de dez vezes o número.',
    6: 'Dá para usar a tabuada do 3 e dobrar: 6 × 7 é o dobro de 3 × 7 (21), ou seja, 42.',
    7: 'Costuma ser a mais difícil de decorar, porque tem poucos padrões. Vale treinar primeiro os fatos que a criança já conhece das outras tabuadas (7 × 2, 7 × 5, 7 × 10) e guardar os restantes aos poucos.',
    8: 'É o dobro do dobro do dobro: para 8 × 6, dobre o 6 três vezes (12, 24, 48).',
    9: 'Nos resultados até 9 × 10, a soma dos algarismos dá sempre 9 (9 × 7 = 63, e 6 + 3 = 9), e a dezena é sempre um a menos que o número multiplicado.',
    10: 'Basta acrescentar um zero ao número: 10 × 6 = 60. É a base para entender o sistema decimal.',
  };
  for (let n = 1; n <= 10; n++) {
    P.push(
      base({
        caminho: `/tabuada/do-${n}/`,
        titulo: `Tabuada do ${n} para imprimir, com exercícios e gabarito`,
        descricao: `Tabuada do ${n} para imprimir: a tabela para ler, exercícios em ordem e embaralhados e a sequência de ${n} em ${n}. Folha A4 com gabarito, grátis.`,
        h1: `Tabuada do ${n} para imprimir`,
        intro: `Uma folha completa para estudar a tabuada do ${n}: primeiro ler, depois completar na ordem, depois fora de ordem e, por fim, a sequência de ${n} em ${n}.`,
        atividade: { tipo: 'tabuada', params: { modo: 'estudo', n: String(n) } },
        secoes: [
          {
            h2: `Dica para a tabuada do ${n}`,
            html: `<p>${DICAS[n]}</p><p>A folha segue quatro passos: <b>ler em voz alta</b>, <b>completar na ordem</b>, <b>completar fora de ordem</b> e <b>completar a sequência</b>. Dobre a folha para esconder a primeira coluna na hora dos exercícios. O bloco embaralhado muda a cada vez que você toca em "Gerar outra".</p><p>Depois do papel, o <a href="${u('/jogar/tabuada/')}#tab=${n}&amp;s=treino${n}">treino online da tabuada do ${n}</a> ajuda a ganhar velocidade.</p>`,
          },
        ],
        grupos: [
          { h2: 'Outras tabuadas', links: linksNum.filter(([c]) => c !== `/tabuada/do-${n}/`) },
          { h2: 'Mais sobre tabuada', links: linksOutros },
        ],
      })
    );
  }
  P.push(
    base({
      caminho: '/tabuada/tabela-completa/',
      titulo: 'Tabuada completa do 1 ao 10 para imprimir',
      descricao:
        "Tabuada completa do 1 ao 10 em uma única folha A4, limpa e legível, para colar no caderno, na parede ou plastificar. Grátis, sem marca-d'água.",
      h1: 'Tabuada completa do 1 ao 10',
      intro:
        'As dez tabuadas em uma só folha, para consulta. Imprima, cole no caderno ou plastifique e deixe na mesa de estudo.',
      atividade: { tipo: 'tabuada', params: { modo: 'tabela' } },
      secoes: [
        {
          h2: 'Como usar a tabela',
          html: '<p>A tabela de consulta não substitui o treino, mas tira o medo: a criança confere, erra menos e, de tanto olhar, acaba memorizando. Uma boa rotina é estudar uma tabuada por semana, com a folha de exercícios de cada número.</p><p>Esta folha não tem gabarito porque já traz todos os resultados.</p>',
        },
      ],
      grupos: [
        { h2: 'Exercícios por tabuada', links: linksNum },
        { h2: 'Mais sobre tabuada', links: linksOutros.filter(([c]) => c !== '/tabuada/tabela-completa/') },
      ],
    })
  );
  P.push(
    base({
      caminho: '/tabuada/embaralhada/',
      titulo: 'Tabuada embaralhada para imprimir, com gabarito',
      descricao:
        'Tabuada embaralhada (salteada) para imprimir: multiplicações fora de ordem, das tabuadas que você escolher. Folha A4 com gabarito, nova a cada clique.',
      h1: 'Tabuada embaralhada para imprimir',
      intro:
        'Multiplicações fora de ordem, misturando as tabuadas que você escolher. É o teste de quem já estudou cada tabuada separadamente.',
      atividade: { tipo: 'tabuada', params: { modo: 'embaralhada', de: '2', ate: '9' } },
      secoes: [
        {
          h2: 'Como usar',
          html: '<p>Também chamada de tabuada salteada. Escolha no campo de opções de qual até qual tabuada quer misturar (por exemplo, só do 2 ao 5, ou só a do 7). Marque o tempo com um relógio e anote no alto da folha: na semana seguinte, a meta é baixar o próprio tempo, não ganhar do colega.</p>',
        },
      ],
      grupos: [
        { h2: 'Exercícios por tabuada', links: linksNum },
        { h2: 'Mais sobre tabuada', links: linksOutros.filter(([c]) => c !== '/tabuada/embaralhada/') },
      ],
    })
  );
  P.push(
    base({
      caminho: '/tabuada/para-preencher/',
      titulo: 'Tabela de multiplicação para preencher (tabela pitagórica)',
      descricao:
        'Tabela pitagórica em branco para imprimir e preencher: 10 × 10 quadrinhos com os resultados da multiplicação. Folha A4 com gabarito.',
      h1: 'Tabela de multiplicação para preencher',
      intro:
        'A tabela de dupla entrada (também chamada de tabela pitagórica) em branco: a criança multiplica o número da linha pelo da coluna e preenche os 100 quadrinhos.',
      atividade: { tipo: 'tabuada', params: { modo: 'pitagoras' } },
      secoes: [
        {
          h2: 'O que observar na tabela',
          html: '<p>Depois de preenchida, a tabela mostra padrões interessantes: a diagonal traz os quadrados (1, 4, 9, 16…), e os dois lados da diagonal são espelhados, porque 3 × 7 dá o mesmo que 7 × 3. Isso quer dizer que, na prática, há bem menos resultados para decorar do que parece.</p>',
        },
      ],
      grupos: [
        { h2: 'Exercícios por tabuada', links: linksNum },
        { h2: 'Mais sobre tabuada', links: linksOutros.filter(([c]) => c !== '/tabuada/para-preencher/') },
      ],
    })
  );
  P.push(
    base({
      caminho: '/tabuada/',
      migalhas: [],
      titulo: 'Tabuada para imprimir do 1 ao 10, com exercícios e gabarito',
      descricao:
        'Tabuada para imprimir: folha de estudo de cada número do 1 ao 10, tabela completa, tabuada embaralhada e tabela para preencher, com gabarito. E treino online cronometrado.',
      h1: 'Tabuada para imprimir',
      intro:
        'Folhas para estudar cada tabuada, a tabela completa para consulta, exercícios embaralhados e um treino online cronometrado. Tudo em A4, com gabarito.',
      atividade: { tipo: 'tabuada', params: { modo: 'estudo', n: '2' } },
      secoes: [
        {
          h2: 'Um caminho para aprender a tabuada',
          html: `<ol><li><b>Entender antes de decorar:</b> mostrar que 3 × 4 são três grupos de quatro, com desenhos ou tampinhas.</li><li><b>Uma tabuada por vez:</b> comece por 2, 5 e 10, que têm padrões fáceis; depois 3, 4, 6; por fim 7, 8 e 9.</li><li><b>Ordem e fora de ordem:</b> a folha de cada número traz as duas etapas.</li><li><b>Misturar:</b> quando duas ou três tabuadas estiverem firmes, use a <a href="${u('/tabuada/embaralhada/')}">tabuada embaralhada</a>.</li><li><b>Ganhar velocidade:</b> poucos minutos por dia no <a href="${u('/jogar/tabuada/')}">treino online</a> rendem mais do que uma hora na véspera da prova.</li></ol>`,
        },
      ],
      grupos: [
        { h2: 'Tabuada de cada número', links: linksNum, colunas: true },
        { h2: 'Mais folhas e jogos', links: linksOutros },
        {
          h2: 'Veja também',
          links: [
            ['/continhas/multiplicacao/', 'Continhas de multiplicação'],
            ['/continhas/divisao/', 'Continhas de divisão'],
          ],
        },
      ],
      faq: [
        [
          'Em que ano se aprende a tabuada?',
          'Varia de escola para escola. É comum as primeiras multiplicações aparecerem no 2º ano e as tabuadas até 10 serem consolidadas entre o 3º e o 4º ano. Confirme com a professora o que a turma está estudando.',
        ],
        [
          'Decorar tabuada ainda é necessário?',
          'Entender vem primeiro, mas ter os resultados na ponta da língua libera a atenção para problemas mais complexos, como divisões e frações. O ideal é combinar compreensão com treino curto e frequente.',
        ],
        [
          'O treino online guarda minhas respostas?',
          'Só o seu melhor tempo fica salvo, e apenas no seu aparelho (no armazenamento do navegador). Nada é enviado para o site.',
        ],
      ],
    })
  );
  return P;
}

// ------------------------------------------------------------------ caligrafia
const LETRAS = {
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
const SILABAS = {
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

export function paginasCaligrafia({ u }) {
  const P = [];
  const base = def => ({ cor: 'cali', og: 'caligrafia', migalhas: [['Caligrafia', '/caligrafia/']], ...def });
  const linksLetras = Object.keys(LETRAS).map(l => [`/caligrafia/letra-${l}/`, `Letra ${l.toUpperCase()}`]);
  const linksSilabas = Object.keys(SILABAS).map(s => [`/caligrafia/silabas-${s}/`, `Sílabas com ${s.toUpperCase()}`]);
  const especiais = [
    ['/caligrafia/vogais/', 'Vogais'],
    ['/caligrafia/alfabeto-cursivo/', 'Alfabeto cursivo'],
    ['/caligrafia/letra-bastao/', 'Alfabeto em letra bastão'],
    ['/caligrafia/numeros/', 'Números de 0 a 9'],
    ['/caligrafia/nome-da-crianca/', 'Nome da criança'],
    ['/caligrafia/frases/', 'Frases curtas'],
  ];
  const FONTE =
    '<p>A letra cursiva é a <b>Playwrite BR</b>, fonte de licença aberta (OFL) da família Playwrite, criada pela TypeTogether a partir dos modelos de escrita ensinados nas escolas de cada país. A letra bastão pontilhada é a <b>Raleway Dots</b>, também de licença aberta. Se a sua escola adota um traçado diferente para alguma letra, vale combinar com a criança qual modelo seguir.</p>';

  for (const [l, [p1, p2, nome]] of Object.entries(LETRAS)) {
    const L = l.toUpperCase();
    const rara = 'kwy'.includes(l);
    P.push(
      base({
        caminho: `/caligrafia/letra-${l}/`,
        titulo: `Caligrafia da letra ${L} para imprimir (cursiva e bastão)`,
        descricao: `Folha de caligrafia da letra ${L}: maiúscula e minúscula pontilhadas para cobrir, palavras com ${L} e linhas para copiar. Letra cursiva ou bastão, em pauta, para imprimir em A4.`,
        h1: `Caligrafia: letra ${L}`,
        intro: `Treino da letra ${L} em pauta: a letra maiúscula e a minúscula para cobrir, palavras ${rara ? 'e nomes ' : ''}com ${L} e uma linha em branco depois de cada modelo para escrever sozinho.`,
        atividade: {
          tipo: 'caligrafia',
          params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: `${L}${l}\n${p1}\n${p2}\n${nome}` },
        },
        secoes: [
          {
            h2: 'Como usar',
            html: `<p>Mostre primeiro o movimento da letra no ar e na mesa, com o dedo. Depois a criança cobre as letras pontilhadas e, na linha de baixo, escreve sem apoio. ${rara ? `As letras K, W e Y aparecem principalmente em nomes próprios e palavras de origem estrangeira, por isso os exemplos são nomes.` : `As palavras de treino são ${esc(p1)}, ${esc(p2)} e o nome ${esc(nome)}.`} Você pode trocar tudo no campo "O que treinar".</p><p>Para a educação infantil, mude o tipo de letra para <b>bastão</b> e a pauta para <b>grande</b>.</p>${FONTE}`,
          },
        ],
        grupos: [
          { h2: 'Outras letras', links: linksLetras.filter(([c]) => c !== `/caligrafia/letra-${l}/`), colunas: true },
          {
            h2: 'Mais caligrafia',
            links: [...especiais, ...(SILABAS[l] ? [[`/caligrafia/silabas-${l}/`, `Sílabas com ${L}`]] : [])],
          },
        ],
      })
    );
  }
  for (const [s, linhas] of Object.entries(SILABAS)) {
    const S = s.toUpperCase();
    P.push(
      base({
        caminho: `/caligrafia/silabas-${s}/`,
        titulo: `Caligrafia das sílabas com ${S} (${linhas[0].split(' ').join(', ')}) para imprimir`,
        descricao: `Folha de caligrafia com a família silábica do ${S}: ${linhas[0].split(' ').join(', ')} e palavras como ${linhas.slice(1, 4).join(', ')}. Pontilhado para cobrir e linhas para copiar, em A4.`,
        h1: `Caligrafia: sílabas com ${S}`,
        intro: `A família silábica ${linhas[0].split(' ').join(', ')} em pauta, seguida de palavras para cobrir e copiar: ${linhas.slice(1).join(', ')}.`,
        atividade: {
          tipo: 'caligrafia',
          params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: linhas.slice(0, 5).join('\n') },
        },
        secoes: [
          {
            h2: 'Como usar',
            html: `<p>Leia as sílabas em voz alta com a criança antes de escrever e peça que ela diga outras palavras com o mesmo som. ${s === 'c' ? 'Nesta folha entram só <b>ca, co, cu</b>: em <b>ce</b> e <b>ci</b> a letra C tem outro som. ' : ''}${s === 'g' ? 'Nesta folha entram só <b>ga, go, gu</b>: em <b>ge</b> e <b>gi</b> a letra G tem outro som. ' : ''}Depois de cobrir o pontilhado, a linha em branco serve para a escrita sem apoio.</p>${FONTE}`,
          },
        ],
        grupos: [
          {
            h2: 'Outras famílias silábicas',
            links: linksSilabas.filter(([c]) => c !== `/caligrafia/silabas-${s}/`),
            colunas: true,
          },
          {
            h2: 'Mais para alfabetizar',
            links: [
              ['/alfabetizacao/silaba-que-falta/', 'Complete com a sílaba que falta'],
              ['/alfabetizacao/silabas-embaralhadas/', 'Sílabas embaralhadas'],
              ['/bingo/silabas/', 'Bingo de sílabas'],
              ...especiais.slice(0, 2),
            ],
          },
        ],
      })
    );
  }
  const ESP = [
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
  for (const [slug, titulo, h1, intro, params, dica] of ESP) {
    P.push(
      base({
        caminho: `/caligrafia/${slug}/`,
        titulo,
        descricao: `${intro.replace(/\.$/, '')}. Folha A4 para imprimir, grátis e sem cadastro.`.slice(0, 165),
        h1,
        intro,
        atividade: { tipo: 'caligrafia', params: { estilo: 'cursiva', tam: 'm', modo: 'misto', ...params } },
        secoes: [{ h2: 'Como usar', html: `<p>${dica}</p>${FONTE}` }],
        grupos: [
          { h2: 'Mais caligrafia', links: especiais.filter(([c]) => c !== `/caligrafia/${slug}/`) },
          { h2: 'Letra por letra', links: linksLetras, colunas: true },
        ],
      })
    );
  }
  P.push(
    base({
      caminho: '/caligrafia/',
      migalhas: [],
      titulo: 'Caligrafia para imprimir: letras pontilhadas, cursiva e bastão',
      descricao:
        'Gerador de folhas de caligrafia: letras, sílabas, o nome da criança ou frases em pontilhado para cobrir, com pauta. Letra cursiva e bastão, três tamanhos, A4, grátis.',
      h1: 'Caligrafia para imprimir',
      intro:
        'Escreva o que a criança vai treinar (uma letra, sílabas, o próprio nome, uma frase) e a folha pautada sai pronta, com modelo pontilhado para cobrir e linha para copiar.',
      atividade: {
        tipo: 'caligrafia',
        params: { estilo: 'cursiva', tam: 'm', modo: 'misto', texto: 'Aa\nabelha\namigo\nAna' },
      },
      secoes: [
        {
          h2: 'Como montar a folha',
          html: '<ol><li>No campo <b>O que treinar</b>, cada linha que você escreve vira uma linha de treino. Uma letra sozinha é repetida até o fim da linha.</li><li>Escolha <b>cursiva</b> (letra de mão) ou <b>bastão</b> (letra de forma pontilhada).</li><li>Escolha o tamanho da pauta: grande para a educação infantil, média para o 1º e 2º ano, pequena para quem já escreve no caderno.</li><li>Decida se quer todas as linhas pontilhadas ou uma linha para cobrir seguida de uma em branco.</li></ol>',
        },
        {
          h2: 'Sobre a pauta e as letras',
          html: `<p>A pauta tem quatro linhas: a de base, onde a letra "senta"; a tracejada, que marca a altura das letras pequenas (a, e, o); a de cima, para as hastes altas (l, b, t) e as maiúsculas; e a de baixo, para as pernas de g, j e p.</p>${FONTE}`,
        },
      ],
      grupos: [
        { h2: 'Folhas prontas', links: especiais },
        { h2: 'Letra por letra', links: linksLetras, colunas: true },
        { h2: 'Famílias silábicas', links: linksSilabas, colunas: true },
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

// ------------------------------------------------------------------ bingo
export function paginasBingo({ temas, u }) {
  const P = [];
  const base = def => ({ cor: 'bingo', og: 'bingo', migalhas: [['Bingo', '/bingo/']], ...def });
  const temasBingo = [
    'animais',
    'frutas',
    'cores',
    'material-escolar',
    'natal',
    'festa-junina',
    'pascoa',
    'ingles-animais',
  ].filter(s => temas[s]);
  const prontos = [
    ['/bingo/numeros/', 'Bingo de números (1 a 75)'],
    ['/bingo/numeros-ate-50/', 'Bingo de números até 50'],
    ['/bingo/numeros-ate-30/', 'Bingo de números até 30'],
    ['/bingo/letras/', 'Bingo de letras'],
    ['/bingo/silabas/', 'Bingo de sílabas'],
    ['/bingo/tabuada/', 'Bingo da tabuada'],
  ];
  const linksTemas = temasBingo.map(s => [`/bingo/palavras-${s}/`, `Bingo de palavras: ${temas[s].titulo}`]);
  const COMO =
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
  for (const [slug, titulo, h1, intro, params, dica] of defs) {
    P.push(
      base({
        caminho: `/bingo/${slug}/`,
        titulo,
        descricao:
          `${intro} Cartelas diferentes entre si, em folhas A4 prontas para recortar. Grátis e sem cadastro.`.slice(
            0,
            170
          ),
        h1,
        intro,
        atividade: { tipo: 'bingo', params },
        secoes: [{ h2: 'Como usar', html: `<p>${dica}</p>${COMO}` }],
        grupos: [
          {
            h2: 'Outros bingos',
            links: [...prontos.filter(([c]) => c !== `/bingo/${slug}/`), ...linksTemas.slice(0, 4)],
          },
        ],
      })
    );
  }
  for (const s of temasBingo) {
    const t = temas[s];
    P.push(
      base({
        caminho: `/bingo/palavras-${s}/`,
        titulo: `Bingo de palavras ${t.titulo} para imprimir`,
        descricao: `Bingo de palavras com o tema ${t.titulo}: cartelas 3 × 3 diferentes entre si e fichas para o sorteio, em folhas A4 para recortar. Grátis e sem cadastro.`,
        h1: `Bingo de palavras: ${t.titulo}`,
        intro: `${t.descricao} Aqui elas viram cartelas de bingo: a turma lê, procura e marca.`,
        atividade: { tipo: 'bingo', params: { tipo: 'palavras', q: '12' }, temaSlug: s },
        secoes: [
          {
            h2: 'Como usar',
            html: `<p>O bingo de palavras treina a leitura rápida. ${s.startsWith('ingles') ? 'Fale a palavra em português e peça que marquem a tradução em inglês, ou o contrário.' : 'Para alunos que ainda não leem com autonomia, mostre a ficha enquanto fala a palavra.'} Quer usar as palavras da sua aula? Escreva pelo menos 12 no campo de palavras das opções.</p>${COMO}`,
          },
        ],
        grupos: [
          {
            h2: `Mais atividades de ${t.titulo}`,
            links: [
              [`/caca-palavras/${s}/`, 'Caça-palavras do tema'],
              ...(t.dicas ? [[`/cruzadinha/${s}/`, 'Cruzadinha do tema']] : []),
            ],
          },
          { h2: 'Outros bingos', links: [...linksTemas.filter(([c]) => c !== `/bingo/palavras-${s}/`), ...prontos] },
        ],
      })
    );
  }
  P.push(
    base({
      caminho: '/bingo/',
      migalhas: [],
      titulo: 'Bingo para imprimir: cartelas de números, letras, palavras e tabuada',
      descricao:
        'Gerador de cartelas de bingo para imprimir: números (1 a 75, até 50, até 30), letras, sílabas, tabuada e palavras. Cartelas todas diferentes, com fichas de sorteio. Grátis.',
      h1: 'Bingo para imprimir',
      intro:
        'Escolha o tipo de bingo e a quantidade de cartelas. Todas saem diferentes entre si, várias por folha A4, junto com as fichas para recortar e sortear.',
      atividade: { tipo: 'bingo', params: { tipo: '75', q: '8' } },
      secoes: [
        {
          h2: 'Tipos de bingo',
          html: `<ul><li><b>Números de 1 a 75:</b> o bingo clássico, com colunas B-I-N-G-O.</li><li><b>Números até 50 e até 30:</b> cartelas menores, para a sala de aula.</li><li><b>Letras e sílabas:</b> para a alfabetização.</li><li><b>Tabuada:</b> a cartela tem os resultados e o sorteio traz as contas.</li><li><b>Palavras:</b> com as suas palavras ou com um tema pronto.</li></ul>${COMO}<p class="nota">Material para uso recreativo e pedagógico, sem apostas.</p>`,
        },
      ],
      grupos: [
        { h2: 'Bingos prontos', links: prontos },
        { h2: 'Bingos de palavras por tema', links: linksTemas },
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

// ------------------------------------------------------------------ alfabetização
export function paginasAlfabetizacao({ banco, u }) {
  const P = [];
  const base = def => ({ cor: 'alfa', og: 'alfabetizacao', migalhas: [['Alfabetização', '/alfabetizacao/']], ...def });
  const SLUGS = {
    vogais: 'complete-com-as-vogais',
    silaba: 'silaba-que-falta',
    ordenar: 'silabas-embaralhadas',
    inicial: 'letra-inicial',
    ligue: 'ligue-palavra-e-figura',
    separar: 'separe-as-silabas',
    escreva: 'escreva-o-nome-da-figura',
  };
  const TEXTOS = {
    vogais: [
      'A criança olha a figura, fala o nome em voz alta e completa os quadrinhos com as vogais que faltam. As consoantes já estão escritas e servem de apoio.',
      'Trabalha a percepção de que toda sílaba tem vogal. Peça que a criança fale a palavra devagar, esticando os sons: "boooo-laaaa".',
    ],
    silaba: [
      'Cada palavra aparece separada em sílabas, com uma delas em branco. A figura ajuda a descobrir qual é a palavra.',
      'Bom para quem já reconhece sílabas simples. Depois de completar, a criança pode copiar a palavra inteira no caderno.',
    ],
    ordenar: [
      'As sílabas de cada palavra estão fora de ordem. Com a ajuda da figura, a criança escreve a palavra do jeito certo na linha.',
      'Se quiser tornar a atividade concreta, recorte as sílabas em papel e deixe a criança mover as fichas antes de escrever.',
    ],
    inicial: [
      'A criança fala o nome de cada figura e escreve no quadrinho a letra com que ele começa.',
      'Indicado para o início da alfabetização. Vale aceitar a discussão: se a criança chamar a figura por outro nome coerente (por exemplo, "presente" para a caixa), a letra inicial desse nome também está certa.',
    ],
    ligue: [
      'Palavras de um lado, figuras do outro: a criança lê e liga cada palavra à sua figura com um traço.',
      'Para quem está começando a ler palavras inteiras. As figuras são desenhos de traço simples do próprio site e também podem ser coloridas.',
    ],
    separar: [
      'A criança separa cada palavra em sílabas, uma em cada quadrinho, e escreve quantas sílabas encontrou.',
      'Bater palmas a cada sílaba ajuda a contar. A separação do gabarito segue a divisão silábica usual ensinada nos anos iniciais.',
    ],
    escreva: [
      'Figuras com uma linha ao lado de cada uma, para a criança escrever o nome sem modelo.',
      'Serve como sondagem de escrita: mais do que corrigir, observe como a criança representa os sons. O gabarito traz a grafia convencional de cada palavra.',
    ],
  };
  const links = Object.entries(SLUGS).map(([k, s]) => [`/alfabetizacao/${s}/`, al.TIPOS[k].rotulo]);
  const nFig = banco.filter(p => p.figura).length;
  for (const [tipo, slug] of Object.entries(SLUGS)) {
    const nome = al.TIPOS[tipo].rotulo;
    P.push(
      base({
        caminho: `/alfabetizacao/${slug}/`,
        titulo: `${nome}: atividade de alfabetização para imprimir`,
        descricao:
          `${nome}: atividade de alfabetização com figuras, para imprimir em A4 com gabarito. ${TEXTOS[tipo][0]}`.slice(
            0,
            168
          ),
        h1: nome,
        intro: TEXTOS[tipo][0],
        atividade: { tipo: 'alfabetizacao', params: { tipo } },
        secoes: [
          {
            h2: 'Como usar',
            html: `<p>${TEXTOS[tipo][1]}</p><p>Cada clique em <b>Gerar outra</b> sorteia novas palavras entre as ${banco.length} do banco do site (${nFig} delas com figura). Todas as figuras são desenhos próprios, em traço simples, que imprimem bem em preto e branco.</p>`,
          },
        ],
        grupos: [
          { h2: 'Outras atividades de alfabetização', links: links.filter(([c]) => c !== `/alfabetizacao/${slug}/`) },
          {
            h2: 'Veja também',
            links: [
              ['/caligrafia/', 'Caligrafia'],
              ['/bingo/letras/', 'Bingo de letras'],
              ['/bingo/silabas/', 'Bingo de sílabas'],
              ['/caca-palavras/facil/', 'Caça-palavras fácil'],
            ],
          },
        ],
      })
    );
  }
  P.push(
    base({
      caminho: '/alfabetizacao/',
      migalhas: [],
      titulo: 'Atividades de alfabetização para imprimir, com figuras e gabarito',
      descricao:
        'Atividades de alfabetização para imprimir: complete com vogais, sílaba que falta, sílabas embaralhadas, letra inicial, ligue palavra e figura. Folhas A4 com gabarito, grátis.',
      h1: 'Atividades de alfabetização para imprimir',
      intro:
        'Sete tipos de exercício com figuras, gerados na hora: vogais, sílabas, letra inicial, ligar palavra e figura e escrita espontânea. Folha A4 com gabarito.',
      atividade: { tipo: 'alfabetizacao', params: { tipo: 'vogais' } },
      secoes: [
        {
          h2: 'Os exercícios',
          html: `<ul>${Object.entries(SLUGS)
            .map(
              ([k, s]) => `<li><a href="${u(`/alfabetizacao/${s}/`)}">${al.TIPOS[k].rotulo}</a>: ${TEXTOS[k][0]}</li>`
            )
            .join('')}</ul>`,
        },
        {
          h2: 'Sobre as palavras e as figuras',
          html: `<p>O banco tem ${banco.length} palavras do vocabulário infantil, com a separação silábica conferida uma a uma. ${nFig} delas têm figura: desenhos de traço simples feitos para o site, sem imagens de terceiros, que a criança também pode colorir.</p><p class="nota">Estas atividades são material de apoio. Elas não seguem um método específico nem substituem o planejamento da professora; escolha as que combinam com o momento de cada criança.</p>`,
        },
      ],
      grupos: [
        { h2: 'Exercícios', links },
        {
          h2: 'Veja também',
          links: [
            ['/caligrafia/', 'Caligrafia: letras e sílabas pontilhadas'],
            ['/bingo/letras/', 'Bingo de letras'],
            ['/bingo/silabas/', 'Bingo de sílabas'],
            ['/caca-palavras/facil/', 'Caça-palavras fácil'],
            ['/atividades/1-ano/', 'Atividades para o 1º ano'],
          ],
        },
      ],
      faq: [
        [
          'As figuras podem ser usadas livremente?',
          'Sim, nas folhas impressas para uso em casa e na escola. Os desenhos foram feitos para o site e não vêm de bancos de imagens de terceiros.',
        ],
        [
          'Por que as palavras estão em letra maiúscula?',
          'A letra bastão maiúscula é a mais usada no início da alfabetização, por ter traços simples e letras bem diferentes entre si.',
        ],
        [
          'Tem gabarito?',
          'Tem. Ele sai em uma página separada, que você pode deixar de imprimir desmarcando a opção ao lado do botão de imprimir.',
        ],
      ],
    })
  );
  return P;
}
