// Times table pages.

export function timesTablePages({ u }) {
  const P = [];
  const base = def => ({ color: 'times', og: 'tabuada', breadcrumbs: [['Tabuada', '/tabuada/']], ...def });
  const numberLinks = Array.from({ length: 10 }, (_, i) => [`/tabuada/do-${i + 1}/`, `Tabuada do ${i + 1}`]);
  const otherLinks = [
    ['/tabuada/tabela-completa/', 'Tabela completa do 1 ao 10'],
    ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
    ['/tabuada/para-preencher/', 'Tabela de multiplicação para preencher'],
    ['/jogar/tabuada/', 'Treino de tabuada online'],
    ['/bingo/tabuada/', 'Bingo da tabuada'],
  ];
  const TIPS = {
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
        path: `/tabuada/do-${n}/`,
        title: `Tabuada do ${n} para imprimir, com exercícios e gabarito`,
        description: `Tabuada do ${n} para imprimir: a tabela para ler, exercícios em ordem e embaralhados e a sequência de ${n} em ${n}. Folha A4 com gabarito, grátis.`,
        h1: `Tabuada do ${n} para imprimir`,
        intro: `Uma folha completa para estudar a tabuada do ${n}: primeiro ler, depois completar na ordem, depois fora de ordem e, por fim, a sequência de ${n} em ${n}.`,
        activity: { type: 'tabuada', params: { modo: 'estudo', n: String(n) } },
        sections: [
          {
            h2: `Dica para a tabuada do ${n}`,
            html: `<p>${TIPS[n]}</p><p>A folha segue quatro passos: <b>ler em voz alta</b>, <b>completar na ordem</b>, <b>completar fora de ordem</b> e <b>completar a sequência</b>. Dobre a folha para esconder a primeira coluna na hora dos exercícios. O bloco embaralhado muda a cada vez que você toca em "Gerar outra".</p><p>Depois do papel, o <a href="${u('/jogar/tabuada/')}#tab=${n}&amp;s=treino${n}">treino online da tabuada do ${n}</a> ajuda a ganhar velocidade.</p>`,
          },
        ],
        groups: [
          { h2: 'Outras tabuadas', links: numberLinks.filter(([c]) => c !== `/tabuada/do-${n}/`) },
          { h2: 'Mais sobre tabuada', links: otherLinks },
        ],
      })
    );
  }
  P.push(
    base({
      path: '/tabuada/tabela-completa/',
      title: 'Tabuada completa do 1 ao 10 para imprimir',
      description:
        "Tabuada completa do 1 ao 10 em uma única folha A4, limpa e legível, para colar no caderno, na parede ou plastificar. Grátis, sem marca-d'água.",
      h1: 'Tabuada completa do 1 ao 10',
      intro:
        'As dez tabuadas em uma só folha, para consulta. Imprima, cole no caderno ou plastifique e deixe na mesa de estudo.',
      activity: { type: 'tabuada', params: { modo: 'tabela' } },
      sections: [
        {
          h2: 'Como usar a tabela',
          html: '<p>A tabela de consulta não substitui o treino, mas tira o medo: a criança confere, erra menos e, de tanto olhar, acaba memorizando. Uma boa rotina é estudar uma tabuada por semana, com a folha de exercícios de cada número.</p><p>Esta folha não tem gabarito porque já traz todos os resultados.</p>',
        },
      ],
      groups: [
        { h2: 'Exercícios por tabuada', links: numberLinks },
        { h2: 'Mais sobre tabuada', links: otherLinks.filter(([c]) => c !== '/tabuada/tabela-completa/') },
      ],
    })
  );
  P.push(
    base({
      path: '/tabuada/embaralhada/',
      title: 'Tabuada embaralhada para imprimir, com gabarito',
      description:
        'Tabuada embaralhada (salteada) para imprimir: multiplicações fora de ordem, das tabuadas que você escolher. Folha A4 com gabarito, nova a cada clique.',
      h1: 'Tabuada embaralhada para imprimir',
      intro:
        'Multiplicações fora de ordem, misturando as tabuadas que você escolher. É o teste de quem já estudou cada tabuada separadamente.',
      activity: { type: 'tabuada', params: { modo: 'embaralhada', de: '2', ate: '9' } },
      sections: [
        {
          h2: 'Como usar',
          html: '<p>Também chamada de tabuada salteada. Escolha no campo de opções de qual até qual tabuada quer misturar (por exemplo, só do 2 ao 5, ou só a do 7). Marque o tempo com um relógio e anote no alto da folha: na semana seguinte, a meta é baixar o próprio tempo, não ganhar do colega.</p>',
        },
      ],
      groups: [
        { h2: 'Exercícios por tabuada', links: numberLinks },
        { h2: 'Mais sobre tabuada', links: otherLinks.filter(([c]) => c !== '/tabuada/embaralhada/') },
      ],
    })
  );
  P.push(
    base({
      path: '/tabuada/para-preencher/',
      title: 'Tabela de multiplicação para preencher (tabela pitagórica)',
      description:
        'Tabela pitagórica em branco para imprimir e preencher: 10 × 10 quadrinhos com os resultados da multiplicação. Folha A4 com gabarito.',
      h1: 'Tabela de multiplicação para preencher',
      intro:
        'A tabela de dupla entrada (também chamada de tabela pitagórica) em branco: a criança multiplica o número da linha pelo da coluna e preenche os 100 quadrinhos.',
      activity: { type: 'tabuada', params: { modo: 'pitagoras' } },
      sections: [
        {
          h2: 'O que observar na tabela',
          html: '<p>Depois de preenchida, a tabela mostra padrões interessantes: a diagonal traz os quadrados (1, 4, 9, 16…), e os dois lados da diagonal são espelhados, porque 3 × 7 dá o mesmo que 7 × 3. Isso quer dizer que, na prática, há bem menos resultados para decorar do que parece.</p>',
        },
      ],
      groups: [
        { h2: 'Exercícios por tabuada', links: numberLinks },
        { h2: 'Mais sobre tabuada', links: otherLinks.filter(([c]) => c !== '/tabuada/para-preencher/') },
      ],
    })
  );
  P.push(
    base({
      path: '/tabuada/',
      breadcrumbs: [],
      title: 'Tabuada para imprimir do 1 ao 10, com exercícios e gabarito',
      description:
        'Tabuada para imprimir: folha de estudo de cada número do 1 ao 10, tabela completa, tabuada embaralhada e tabela para preencher, com gabarito. E treino online cronometrado.',
      h1: 'Tabuada para imprimir',
      intro:
        'Folhas para estudar cada tabuada, a tabela completa para consulta, exercícios embaralhados e um treino online cronometrado. Tudo em A4, com gabarito.',
      activity: { type: 'tabuada', params: { modo: 'estudo', n: '2' } },
      sections: [
        {
          h2: 'Um caminho para aprender a tabuada',
          html: `<ol><li><b>Entender antes de decorar:</b> mostrar que 3 × 4 são três grupos de quatro, com desenhos ou tampinhas.</li><li><b>Uma tabuada por vez:</b> comece por 2, 5 e 10, que têm padrões fáceis; depois 3, 4, 6; por fim 7, 8 e 9.</li><li><b>Ordem e fora de ordem:</b> a folha de cada número traz as duas etapas.</li><li><b>Misturar:</b> quando duas ou três tabuadas estiverem firmes, use a <a href="${u('/tabuada/embaralhada/')}">tabuada embaralhada</a>.</li><li><b>Ganhar velocidade:</b> poucos minutos por dia no <a href="${u('/jogar/tabuada/')}">treino online</a> rendem mais do que uma hora na véspera da prova.</li></ol>`,
        },
      ],
      groups: [
        { h2: 'Tabuada de cada número', links: numberLinks, columns: true },
        { h2: 'Mais folhas e jogos', links: otherLinks },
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
