// Literacy pages.
import * as lt from '../../src/lib/literacy.js';

export function literacyPages({ wordBank, u }) {
  const P = [];
  const base = def => ({
    color: 'literacy',
    og: 'alfabetizacao',
    breadcrumbs: [['Alfabetização', '/alfabetizacao/']],
    ...def,
  });
  const SLUGS = {
    vogais: 'complete-com-as-vogais',
    silaba: 'silaba-que-falta',
    ordenar: 'silabas-embaralhadas',
    inicial: 'letra-inicial',
    ligue: 'ligue-palavra-e-figura',
    separar: 'separe-as-silabas',
    escreva: 'escreva-o-nome-da-figura',
  };
  const TEXTS = {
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
  const links = Object.entries(SLUGS).map(([k, s]) => [`/alfabetizacao/${s}/`, lt.TYPES[k].label]);
  const figureCount = wordBank.filter(p => p.figure).length;
  for (const [type, slug] of Object.entries(SLUGS)) {
    const name = lt.TYPES[type].label;
    P.push(
      base({
        path: `/alfabetizacao/${slug}/`,
        title: `${name}: atividade de alfabetização para imprimir`,
        description:
          `${name}: atividade de alfabetização com figuras, para imprimir em A4 com gabarito. ${TEXTS[type][0]}`.slice(
            0,
            168
          ),
        h1: name,
        intro: TEXTS[type][0],
        activity: { type: 'alfabetizacao', params: { tipo: type } },
        sections: [
          {
            h2: 'Como usar',
            html: `<p>${TEXTS[type][1]}</p><p>Cada clique em <b>Gerar outra</b> sorteia novas palavras entre as ${wordBank.length} do banco do site (${figureCount} delas com figura). Todas as figuras são desenhos próprios, em traço simples, que imprimem bem em preto e branco.</p>`,
          },
        ],
        groups: [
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
      path: '/alfabetizacao/',
      breadcrumbs: [],
      title: 'Atividades de alfabetização para imprimir, com figuras e gabarito',
      description:
        'Atividades de alfabetização para imprimir: complete com vogais, sílaba que falta, sílabas embaralhadas, letra inicial, ligue palavra e figura. Folhas A4 com gabarito, grátis.',
      h1: 'Atividades de alfabetização para imprimir',
      intro:
        'Sete tipos de exercício com figuras, gerados na hora: vogais, sílabas, letra inicial, ligar palavra e figura e escrita espontânea. Folha A4 com gabarito.',
      activity: { type: 'alfabetizacao', params: { tipo: 'vogais' } },
      sections: [
        {
          h2: 'Os exercícios',
          html: `<ul>${Object.entries(SLUGS)
            .map(([k, s]) => `<li><a href="${u(`/alfabetizacao/${s}/`)}">${lt.TYPES[k].label}</a>: ${TEXTS[k][0]}</li>`)
            .join('')}</ul>`,
        },
        {
          h2: 'Sobre as palavras e as figuras',
          html: `<p>O banco tem ${wordBank.length} palavras do vocabulário infantil, com a separação silábica conferida uma a uma. ${figureCount} delas têm figura: desenhos de traço simples feitos para o site, sem imagens de terceiros, que a criança também pode colorir.</p><p class="note">Estas atividades são material de apoio. Elas não seguem um método específico nem substituem o planejamento da professora; escolha as que combinam com o momento de cada criança.</p>`,
        },
      ],
      groups: [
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
