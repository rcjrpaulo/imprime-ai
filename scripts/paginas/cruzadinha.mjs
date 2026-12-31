// Páginas de cruzadinha.
import { esc } from '../util.mjs';

export function paginasCruzadinha({ temas }) {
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
