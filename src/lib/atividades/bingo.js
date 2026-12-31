// Bingo: opções, cartelas, fichas do sorteio e folhas.
import * as bg from '../bingo.js';
import { escapar, separarLista } from '../texto.js';
import * as d from '../desenho.js';
import { comuns, intervalo, lim, PALAVRAS_EXEMPLO, TITULO, UM_A_DEZ } from './comum.js';

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const SILABAS_BINGO = [
  'BA',
  'BE',
  'BI',
  'BO',
  'BU',
  'CA',
  'CO',
  'CU',
  'DA',
  'DE',
  'DI',
  'DO',
  'DU',
  'FA',
  'FE',
  'FI',
  'FO',
  'FU',
  'GA',
  'GO',
  'GU',
  'LA',
  'LE',
  'LI',
  'LO',
  'LU',
  'MA',
  'ME',
  'MI',
  'MO',
  'MU',
  'NA',
  'NE',
  'NI',
  'NO',
  'NU',
  'PA',
  'PE',
  'PI',
  'PO',
  'PU',
  'RA',
  'RE',
  'RI',
  'RO',
  'RU',
  'SA',
  'SE',
  'SI',
  'SO',
  'SU',
  'TA',
  'TE',
  'TI',
  'TO',
  'TU',
  'VA',
  'VE',
  'VI',
  'VO',
  'VU',
];
const TIPOS_BINGO = {
  75: 'Números de 1 a 75 (clássico, 5 × 5)',
  50: 'Números de 1 a 50 (4 × 4)',
  30: 'Números de 1 a 30 (3 × 3, educação infantil)',
  letras: 'Letras do alfabeto (3 × 3)',
  silabas: 'Sílabas simples (4 × 4)',
  tabuada: 'Tabuada (resultados, 4 × 4)',
  palavras: 'Palavras (3 × 3)',
};

const ateONumero = (max, lado, porFolha) => (p, dados, quantidade) => {
  const itens = intervalo(1, max);
  return {
    porFolha,
    cartelas: bg.gerarCartelas({ itens, linhas: lado, colunas: lado, quantidade, ordenar: true, semente: p.s }),
    sorteio: itens,
    nome: `Bingo de números até ${max}`,
  };
};

function daTabuada(p, dados, quantidade) {
  let tabs = intervalo(lim(p.de, 2), lim(p.ate, 5));
  let itens = bg.itensBingoTabuada(tabs);
  // Cartela 4 × 4 precisa de 20 resultados diferentes: entram tabuadas vizinhas até completar
  while (itens.length < 20 && tabs[tabs.length - 1] < 10) {
    tabs = [...tabs, tabs[tabs.length - 1] + 1];
    itens = bg.itensBingoTabuada(tabs);
  }
  while (itens.length < 20 && tabs[0] > 1) {
    tabs = [tabs[0] - 1, ...tabs];
    itens = bg.itensBingoTabuada(tabs);
  }
  const resultados = itens.map(x => x.resultado);
  return {
    porFolha: 4,
    cartelas: bg.gerarCartelas({
      itens: resultados,
      linhas: 4,
      colunas: 4,
      quantidade,
      ordenar: true,
      semente: p.s,
    }),
    sorteio: resultados,
    perguntas: itens.map(x => x.pergunta),
    nome: `Bingo da tabuada do ${tabs[0]} ao ${tabs[tabs.length - 1]}`,
  };
}

function dePalavras(p, dados, quantidade) {
  const proprias = [...new Set(separarLista(p.lista).map(x => x.toUpperCase()))];
  const usarProprias = proprias.length >= 12;
  const prontas = dados.tema ? dados.tema.palavras : PALAVRAS_EXEMPLO;
  const itens = usarProprias ? proprias : [...new Set(prontas.filter(x => x.length <= 12))];
  return {
    porFolha: 6,
    cartelas: bg.gerarCartelas({ itens, quantidade, semente: p.s }),
    sorteio: itens.slice().sort((a, b) => a.localeCompare(b, 'pt-BR')),
    nome: dados.tema && !usarProprias ? `Bingo de palavras: ${dados.tema.titulo}` : 'Bingo de palavras',
  };
}

// Cartelas e sorteio de cada tipo de bingo
const SORTEIOS = {
  75: (p, dados, quantidade) => ({
    porFolha: 4,
    cabecalho: ['B', 'I', 'N', 'G', 'O'],
    cartelas: bg.gerarCartelas75({ quantidade, semente: p.s }),
    sorteio: intervalo(1, 75),
    nome: 'Bingo de números',
  }),
  50: ateONumero(50, 4, 4),
  30: ateONumero(30, 3, 6),
  letras: (p, dados, quantidade) => ({
    porFolha: 6,
    cartelas: bg.gerarCartelas({ itens: ALFABETO, quantidade, semente: p.s }),
    sorteio: ALFABETO,
    nome: 'Bingo de letras',
  }),
  silabas: (p, dados, quantidade) => ({
    porFolha: 4,
    cartelas: bg.gerarCartelas({ itens: SILABAS_BINGO, linhas: 4, colunas: 4, quantidade, semente: p.s }),
    sorteio: SILABAS_BINGO,
    nome: 'Bingo de sílabas',
  }),
  tabuada: daTabuada,
  palavras: dePalavras,
};

export const bingo = {
  nome: 'Bingo',
  padrao: { ...comuns, tipo: '75', q: '8', de: '2', ate: '5', lista: '', cab: '0' },
  controles: (p, dados) => {
    const lista = [
      { id: 'tipo', rotulo: 'Tipo de bingo', opcoes: Object.entries(TIPOS_BINGO) },
      {
        id: 'q',
        rotulo: 'Quantidade de cartelas',
        opcoes: ['4', '8', '12', '16', '20', '24', '30', '36'].map(v => [v, v]),
      },
    ];
    if (p.tipo === 'tabuada')
      lista.push(
        { id: 'de', rotulo: 'Da tabuada do', opcoes: UM_A_DEZ },
        { id: 'ate', rotulo: 'Até a tabuada do', opcoes: UM_A_DEZ }
      );
    if (p.tipo === 'palavras')
      lista.push({
        id: 'lista',
        rotulo: dados.tema ? 'Trocar as palavras (opcional)' : 'Suas palavras',
        tipo: 'area',
        dica: 'Separe por vírgula ou uma por linha. Mínimo de 12 palavras.',
        maximo: 900,
      });
    lista.push(TITULO);
    return lista;
  },
  gerar(p, dados) {
    const quantidade = Math.min(36, Math.max(1, Number(p.q) || 8));
    const tipo = TIPOS_BINGO[p.tipo] ? p.tipo : '75';
    return { tipo, ...SORTEIOS[tipo](p, dados, quantidade) };
  },
  montar(p, dados) {
    const g = this.gerar(p, dados);
    const titulo = p.titulo || g.nome;
    const b = { dados, semente: p.s, cabecalho: false, titulo };
    const folhas = [];
    for (let i = 0; i < g.cartelas.length; i += g.porFolha) {
      const grupo = g.cartelas.slice(i, i + g.porFolha);
      folhas.push(
        d.folha({
          ...b,
          classe: 'folha-bingo',
          instrucao:
            'Recorte as cartelas na linha tracejada. Cada jogador marca o que for sorteado; vence quem completar primeiro o combinado (linha, coluna ou cartela cheia).',
          miolo: `<div class="bg bg-por-${g.porFolha}">${grupo.map((c, k) => d.htmlCartela(c, { numero: i + k + 1, cabecalho: g.cabecalho, titulo: titulo.length > 26 ? 'BINGO' : titulo })).join('')}</div>`,
        })
      );
    }
    const instrSorteio = g.perguntas
      ? 'Recorte as fichas, coloque em um saquinho e sorteie. Leia a conta em voz alta: os jogadores marcam o resultado. A lista de respostas está no gabarito.'
      : 'Recorte as fichas, coloque em um saquinho e sorteie uma por vez. Guarde as sorteadas para conferir a cartela vencedora.';
    folhas.push(
      d.folha({
        ...b,
        titulo: `${titulo}: fichas para o sorteio`,
        instrucao: instrSorteio,
        miolo: d.htmlSorteio(g.sorteio, { perguntas: g.perguntas }),
      })
    );
    const gabaritos = g.perguntas
      ? [
          d.folha({
            ...b,
            gabarito: true,
            titulo: `${titulo}: respostas do sorteio`,
            miolo: `<ul class="tb tb-emb">${g.perguntas.map((q, i) => `<li>${escapar(q)} = <b class="res">${escapar(g.sorteio[i])}</b></li>`).join('')}</ul>`,
          }),
        ]
      : [];
    return { titulo, folhas, gabaritos };
  },
};
