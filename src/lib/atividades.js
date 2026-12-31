// Registro das atividades: opções (controles), parâmetros padrão e montagem das folhas.
// Usado pelo build (HTML estático) e pelo navegador (gerar outra, mudar opções).
import { separarLista, separarDicas, chavePalavra, escapar } from './texto.js';
import { limparSemente, limparCodigo, limparTexto, LIMITES } from './seguro.js';
import * as cp from './caca-palavras.js';
import { gerarCruzadinha } from './cruzadinha.js';
import * as sd from './sudoku.js';
import * as lb from './labirinto.js';
import * as ct from './continhas.js';
import * as bg from './bingo.js';
import * as al from './alfabetizacao.js';
import * as d from './desenho.js';

const SIM_NAO = [
  ['1', 'Sim'],
  ['0', 'Não'],
];
const CAB = { id: 'cab', rotulo: 'Linha de Nome, Data e Turma', opcoes: SIM_NAO };
const TITULO = { id: 'titulo', rotulo: 'Título da folha (opcional)', tipo: 'texto', maximo: 60 };
const comuns = { s: 'a', cab: '1', titulo: '' };
const base = (p, dados, extra = {}) => ({ dados, semente: p.s, cabecalho: p.cab !== '0', ...extra });
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// ---------------------------------------------------------------- caça-palavras
const cacaPalavras = {
  nome: 'Caça-palavras',
  jogo: 'caca-palavras',
  padrao: { ...comuns, nivel: 'medio', tam: 'm', letras: 'normal', lista: '' },
  controles: (p, dados) => [
    {
      id: 'nivel',
      rotulo: 'Nível',
      opcoes: Object.entries(cp.NIVEIS).map(([k, v]) => [k, `${v.rotulo}: ${v.descricao}`]),
    },
    { id: 'tam', rotulo: 'Tamanho', opcoes: Object.entries(cp.TAMANHOS).map(([k, v]) => [k, v.rotulo]) },
    {
      id: 'letras',
      rotulo: 'Letras',
      opcoes: [
        ['normal', 'Tamanho normal'],
        ['grandes', 'Letras grandes (idosos e baixa visão)'],
      ],
    },
    {
      id: 'lista',
      rotulo: dados.tema ? 'Trocar as palavras (opcional)' : 'Suas palavras',
      tipo: 'area',
      dica: 'Separe por vírgula ou uma por linha. Mínimo de 4 palavras.',
      maximo: 900,
    },
    TITULO,
    CAB,
  ],
  palavras(p, dados) {
    const proprias = separarLista(p.lista).filter(x => chavePalavra(x).length >= 2);
    if (proprias.length >= 4) return { palavras: proprias, proprias: true };
    return { palavras: dados.tema ? dados.tema.palavras : PALAVRAS_EXEMPLO, proprias: false };
  },
  gerar(p, dados) {
    const tam = cp.TAMANHOS[p.tam] || cp.TAMANHOS.m;
    const { palavras, proprias } = this.palavras(p, dados);
    const jogo = cp.gerarCacaPalavras({
      palavras,
      linhas: tam.linhas,
      colunas: tam.colunas,
      nivel: p.nivel,
      maxPalavras: tam.palavras,
      semente: p.s,
    });
    return { jogo, proprias };
  },
  montar(p, dados) {
    const { jogo, proprias } = this.gerar(p, dados);
    const nivel = cp.NIVEIS[p.nivel] || cp.NIVEIS.medio;
    const grande = p.letras === 'grandes';
    const titulo = p.titulo || (dados.tema && !proprias ? `Caça-palavras: ${dados.tema.titulo}` : 'Caça-palavras');
    const temAcento = jogo.palavras.some(x => x.texto !== x.chave);
    const instrucao = `Encontre ${plural(jogo.palavras.length, 'palavra', 'palavras')} no diagrama: ${nivel.descricao}.${temAcento ? ' No diagrama elas aparecem sem acento, sem espaço e sem hífen.' : ''}`;
    const b = base(p, dados, { titulo, classe: grande ? 'folha-grande' : '' });
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao, miolo: d.htmlCacaPalavras(jogo, { grande }) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlCacaPalavras(jogo, { grande, gabarito: true }) })],
      aviso: jogo.fora.length ? `Não coube no diagrama: ${jogo.fora.join(', ')}. Escolha um tamanho maior.` : '',
    };
  },
};

const PALAVRAS_EXEMPLO = [
  'ESCOLA',
  'CADERNO',
  'LÁPIS',
  'BORRACHA',
  'LIVRO',
  'RECREIO',
  'AMIGO',
  'LEITURA',
  'MOCHILA',
  'PROFESSORA',
  'QUADRO',
  'TESOURA',
  'COLA',
  'ESTOJO',
  'RÉGUA',
  'LANCHE',
  'TAREFA',
  'DESENHO',
  'PINTURA',
  'MÚSICA',
];

// ---------------------------------------------------------------- cruzadinha
const cruzadinha = {
  nome: 'Cruzadinha',
  jogo: 'cruzadinha',
  padrao: { ...comuns, q: '10', banco: '0', lista: '' },
  controles: (p, dados) => [
    {
      id: 'q',
      rotulo: 'Quantidade de palavras',
      opcoes: [
        ['6', 'Até 6'],
        ['8', 'Até 8'],
        ['10', 'Até 10'],
        ['12', 'Até 12'],
        ['15', 'Até 15'],
      ],
    },
    {
      id: 'banco',
      rotulo: 'Banco de palavras na folha',
      opcoes: [
        ['0', 'Não (só as dicas)'],
        ['1', 'Sim (ajuda quem está começando)'],
      ],
    },
    {
      id: 'lista',
      rotulo: dados.tema ? 'Trocar palavras e dicas (opcional)' : 'Suas palavras e dicas',
      tipo: 'area',
      dica: 'Uma por linha, no formato palavra = dica. Mínimo de 4 linhas.',
      maximo: 1800,
    },
    TITULO,
    CAB,
  ],
  itens(p, dados) {
    const proprios = separarDicas(p.lista).filter(x => chavePalavra(x.palavra).length >= 2);
    if (proprios.length >= 4) return { itens: proprios, proprios: true };
    const dicas = dados.tema ? dados.tema.dicas : DICAS_EXEMPLO;
    if (!dicas) throw new Error('Este tema não tem dicas para cruzadinha. Escolha outro tema.');
    return { itens: Object.entries(dicas).map(([palavra, dica]) => ({ palavra, dica })), proprios: false };
  },
  gerar(p, dados) {
    const { itens, proprios } = this.itens(p, dados);
    const cruz = gerarCruzadinha({ itens, semente: p.s, maxPalavras: Number(p.q) || 10 });
    if (!cruz.linhas) throw new Error('Nenhuma palavra coube na cruzadinha. Use palavras de 2 a 15 letras.');
    return { cruz, proprios };
  },
  montar(p, dados) {
    const { cruz, proprios } = this.gerar(p, dados);
    const titulo = p.titulo || (dados.tema && !proprios ? `Cruzadinha: ${dados.tema.titulo}` : 'Cruzadinha');
    const instrucao =
      'Leia as dicas e escreva uma letra em cada quadrinho, sem acento. O número entre parênteses é a quantidade de letras.';
    const b = base(p, dados, { titulo });
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao, miolo: d.htmlCruzadinha(cruz, { banco: p.banco === '1' }) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlCruzadinha(cruz, { gabarito: true }) })],
      aviso: cruz.fora.length ? `Não deu para encaixar: ${cruz.fora.join(', ')}. Gere outra ou troque a palavra.` : '',
    };
  },
};

const DICAS_EXEMPLO = {
  ESCOLA: 'Lugar onde a turma estuda',
  LIVRO: 'Tem capa, páginas e histórias',
  LÁPIS: 'Serve para escrever e pode ser apontado',
  RECREIO: 'Hora de lanchar e brincar no pátio',
  MOCHILA: 'Leva o material nas costas',
  CADERNO: 'Tem folhas com linhas para escrever',
  BORRACHA: 'Apaga o que foi escrito a lápis',
  QUADRO: 'Onde a professora escreve para a turma',
  TESOURA: 'Corta papel',
  AMIGO: 'Quem brinca e conversa com você',
  LEITURA: 'O que fazemos com os olhos em um texto',
  RÉGUA: 'Mede e ajuda a traçar linhas retas',
};

// ---------------------------------------------------------------- sudoku
const POR_FOLHA_SD = { 1: 78, 2: 56, 4: 100, 6: 82 };
const sudoku = {
  nome: 'Sudoku',
  jogo: 'sudoku',
  padrao: { ...comuns, tam: '9', nivel: 'facil', q: '2' },
  controles: () => [
    { id: 'tam', rotulo: 'Formato', opcoes: Object.entries(sd.FORMATOS).map(([k, v]) => [k, v.rotulo]) },
    { id: 'nivel', rotulo: 'Nível', opcoes: Object.entries(sd.ROTULOS_NIVEL) },
    {
      id: 'q',
      rotulo: 'Sudokus por folha',
      opcoes: [
        ['1', '1 (bem grande)'],
        ['2', '2'],
        ['4', '4'],
        ['6', '6'],
      ],
    },
    TITULO,
    CAB,
  ],
  gerar(p) {
    const q = [1, 2, 4, 6].includes(Number(p.q)) ? Number(p.q) : 2;
    const tamanho = sd.FORMATOS[p.tam] ? Number(p.tam) : 9;
    return Array.from({ length: q }, (_, i) =>
      sd.gerarSudoku({ tamanho, nivel: p.nivel, semente: i ? `${p.s}-${i + 1}` : p.s })
    );
  },
  montar(p, dados) {
    const jogos = this.gerar(p);
    const n = jogos[0].n;
    const rot = sd.ROTULOS_NIVEL[jogos[0].nivel];
    const titulo = p.titulo || `Sudoku ${n} × ${n}: nível ${rot.toLowerCase()}`;
    const bloco = n === 9 ? 'cada quadrado 3 × 3' : n === 6 ? 'cada retângulo 2 × 3' : 'cada quadrado 2 × 2';
    const instrucao = `Complete com os números de 1 a ${n}. Cada linha, cada coluna e ${bloco} deve ter todos os números, sem repetir.`;
    const grade = gab =>
      `<div class="sd sd-${jogos.length} w-${POR_FOLHA_SD[jogos.length]}">${jogos.map((j, i) => `<figure>${d.svgSudoku(j, { gabarito: gab })}${jogos.length > 1 ? `<figcaption>${i + 1}</figcaption>` : ''}</figure>`).join('')}</div>`;
    const b = base(p, dados, { titulo });
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao, miolo: grade(false) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: grade(true) })],
    };
  },
};

// ---------------------------------------------------------------- labirinto
const labirinto = {
  nome: 'Labirinto',
  jogo: 'labirinto',
  padrao: { ...comuns, nivel: 'medio' },
  controles: () => [
    {
      id: 'nivel',
      rotulo: 'Nível',
      opcoes: Object.entries(lb.NIVEIS).map(([k, v]) => [k, `${v.rotulo} (${v.colunas} × ${v.linhas} casas)`]),
    },
    TITULO,
    CAB,
  ],
  gerar(p) {
    const nv = lb.NIVEIS[p.nivel] || lb.NIVEIS.medio;
    return { lab: lb.gerarLabirinto({ linhas: nv.linhas, colunas: nv.colunas, semente: p.s }), nv };
  },
  montar(p, dados) {
    const { lab, nv } = this.gerar(p);
    const titulo = p.titulo || `Labirinto: nível ${nv.rotulo.toLowerCase()}`;
    const instrucao = 'Trace com o lápis o caminho do início até a chegada, sem atravessar as paredes.';
    const b = base(p, dados, { titulo });
    const miolo = gab => `<div class="lb">${d.svgLabirinto(lab, { gabarito: gab })}</div>`;
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao, miolo: miolo(false) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: miolo(true) })],
    };
  },
};

// ---------------------------------------------------------------- continhas
const CONTEUDOS = [
  ...Object.entries(ct.OPERACOES).map(([k, v]) => [k, v.rotulo]),
  ...Object.entries(ct.ANOS).map(([k, v]) => [`ano${k}`, `Mistura do ${v.rotulo}`]),
];
const continhas = {
  nome: 'Continhas',
  padrao: { ...comuns, op: 'adicao', n: '3', f: 'armada', r: 'tanto', q: 'auto' },
  controles: p => {
    const lista = [{ id: 'op', rotulo: 'Conteúdo', opcoes: CONTEUDOS }];
    const mistura = p.op.startsWith('ano');
    if (!mistura) {
      lista.push({
        id: 'n',
        rotulo: 'Dificuldade',
        opcoes: Object.entries(ct.NIVEIS[p.op] || ct.NIVEIS.adicao).map(([k, v]) => [k, `${k}. ${v.rotulo}`]),
      });
    }
    lista.push({
      id: 'f',
      rotulo: 'Formato',
      opcoes: [
        ['armada', 'Conta armada (na vertical)'],
        ['linha', 'Em linha (12 + 7 = ___)'],
        ['lacuna', 'Com lacuna (12 + ___ = 19)'],
      ],
    });
    const def = !mistura && (ct.NIVEIS[p.op] || {})[p.n];
    if (mistura || (def && def.reagrupa)) {
      lista.push({
        id: 'r',
        rotulo: 'Reagrupamento ("vai um" e "pedir emprestado")',
        opcoes: [
          ['tanto', 'Com e sem, misturado'],
          ['com', 'Só contas com reagrupamento'],
          ['sem', 'Só contas sem reagrupamento'],
        ],
      });
    }
    lista.push({
      id: 'q',
      rotulo: 'Quantidade de contas',
      opcoes: [
        ['auto', 'Automática'],
        ['8', '8'],
        ['12', '12'],
        ['16', '16'],
        ['20', '20'],
        ['24', '24'],
        ['30', '30'],
      ],
    });
    lista.push(TITULO, CAB);
    return lista;
  },
  plano(p) {
    const ano = p.op.startsWith('ano') ? ct.ANOS[p.op.slice(3)] : null;
    const op = ct.OPERACOES[p.op] ? p.op : 'adicao';
    const nivel = ct.NIVEIS[op][p.n] ? Number(p.n) : 3;
    const mistura = ano ? ano.mistura : [[op, nivel]];
    const formato = ['armada', 'linha', 'lacuna'].includes(p.f) ? p.f : 'armada';
    // Espaço na folha: contas grandes e divisões armadas pedem mais área para o rascunho
    const pesado = mistura.some(([o, n]) => (o === 'divisao' && n >= 3) || (o === 'multiplicacao' && n >= 5));
    const longo = mistura.some(([, n]) => n >= 5) || mistura.some(([o, n]) => o === 'multiplicacao' && n >= 4);
    let colunas, quantidade;
    if (formato === 'armada') {
      colunas = pesado ? 3 : longo ? 3 : 4;
      quantidade = pesado ? 9 : longo ? 12 : 20;
    } else {
      colunas = longo || pesado ? 2 : 3;
      quantidade = colunas * 10;
    }
    if (p.q !== 'auto' && Number(p.q) > 0) quantidade = Math.min(30, Number(p.q));
    if (formato === 'armada' && quantidade > 24) colunas = Math.max(colunas, 5);
    return { ano, op, nivel, mistura, formato, colunas, quantidade };
  },
  gerar(p) {
    const pl = this.plano(p);
    const contas = ct.gerarContinhas({
      mistura: pl.mistura,
      reagrupamento: p.r,
      quantidade: pl.quantidade,
      lacuna: pl.formato === 'lacuna',
      semente: p.s,
    });
    return { ...pl, contas };
  },
  montar(p, dados) {
    const g = this.gerar(p);
    const nomeConteudo = g.ano
      ? `Continhas do ${g.ano.rotulo}`
      : `${ct.OPERACOES[g.op].rotulo}: ${ct.NIVEIS[g.op][g.nivel].rotulo}`;
    const titulo = p.titulo || nomeConteudo;
    const instrucao =
      g.formato === 'lacuna'
        ? 'Descubra o número que falta em cada conta.'
        : g.formato === 'armada'
          ? 'Resolva as contas. Use o espaço em branco para o rascunho.'
          : 'Resolva as contas e escreva o resultado.';
    const b = base(p, dados, { titulo });
    const miolo = gab =>
      d.htmlContinhas(g.contas, {
        formato: g.formato === 'armada' ? 'armada' : 'linha',
        gabarito: gab,
        colunas: g.colunas,
      });
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao, miolo: miolo(false) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: miolo(true) })],
    };
  },
};

// ---------------------------------------------------------------- tabuada
/** Número de tabuada vindo das opções: sempre de 1 a 10. */
const lim = (v, pad) => Math.min(10, Math.max(1, Number(v) || pad));
const UM_A_DEZ = Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)]);
const tabuada = {
  nome: 'Tabuada',
  jogo: 'tabuada',
  padrao: { ...comuns, modo: 'estudo', n: '2', de: '2', ate: '9' },
  controles: p => {
    const lista = [
      {
        id: 'modo',
        rotulo: 'Tipo de folha',
        opcoes: [
          ['estudo', 'Tabuada de um número (ler e completar)'],
          ['embaralhada', 'Tabuada embaralhada (várias)'],
          ['tabela', 'Tabela completa do 1 ao 10 (consulta)'],
          ['pitagoras', 'Tabela de multiplicação para preencher'],
        ],
      },
    ];
    if (p.modo === 'estudo') lista.push({ id: 'n', rotulo: 'Tabuada do', opcoes: UM_A_DEZ });
    if (p.modo === 'embaralhada')
      lista.push(
        { id: 'de', rotulo: 'Da tabuada do', opcoes: UM_A_DEZ },
        { id: 'ate', rotulo: 'Até a tabuada do', opcoes: UM_A_DEZ }
      );
    lista.push(TITULO, CAB);
    return lista;
  },
  montar(p, dados) {
    if (p.modo === 'tabela') {
      const titulo = p.titulo || 'Tabuada completa do 1 ao 10';
      return {
        titulo,
        folhas: [
          d.folha({
            ...base(p, dados, { titulo }),
            instrucao: 'Tabela para consultar, colar no caderno ou deixar na parede.',
            miolo: d.htmlTabuadaTabela(),
            cabecalho: false,
          }),
        ],
        gabaritos: [],
      };
    }
    if (p.modo === 'pitagoras') {
      const titulo = p.titulo || 'Tabela de multiplicação (tabela pitagórica)';
      const b = base(p, dados, { titulo });
      return {
        titulo,
        folhas: [
          d.folha({
            ...b,
            instrucao: 'Multiplique o número da linha pelo número da coluna e escreva o resultado em cada quadrinho.',
            miolo: d.htmlPitagoras(false),
          }),
        ],
        gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlPitagoras(true) })],
      };
    }
    if (p.modo === 'embaralhada') {
      const a = lim(p.de, 2),
        z = lim(p.ate, 9);
      const tabs = Array.from({ length: Math.abs(z - a) + 1 }, (_, i) => Math.min(a, z) + i);
      const fatos = ct.gerarTabuada({ tabuadas: tabs, modo: 'embaralhada', quantidade: 45, semente: p.s });
      const titulo =
        p.titulo ||
        (tabs.length === 1
          ? `Tabuada do ${tabs[0]} embaralhada`
          : `Tabuada embaralhada do ${tabs[0]} ao ${tabs[tabs.length - 1]}`);
      const b = base(p, dados, { titulo });
      return {
        titulo,
        folhas: [
          d.folha({
            ...b,
            instrucao: 'Resolva as multiplicações. Marque o tempo e tente melhorar na próxima folha.',
            miolo: d.htmlTabuadaEmbaralhada(fatos, false),
          }),
        ],
        gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlTabuadaEmbaralhada(fatos, true) })],
      };
    }
    const n = lim(p.n, 2);
    const ordem = ct.gerarTabuada({ tabuadas: [n], modo: 'ordem' });
    const emb = ct.gerarTabuada({ tabuadas: [n], modo: 'embaralhada', quantidade: 10, semente: p.s });
    const titulo = p.titulo || `Tabuada do ${n}`;
    const b = base(p, dados, { titulo });
    return {
      titulo,
      folhas: [
        d.folha({
          ...b,
          instrucao: `Estude a tabuada do ${n} e depois complete sem olhar.`,
          miolo: d.htmlTabuadaEstudo(n, ordem, emb, false),
        }),
      ],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlTabuadaEstudo(n, ordem, emb, true) })],
    };
  },
};

// ---------------------------------------------------------------- bingo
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
const bingo = {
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
    const s = p.s;
    if (tipo === '75') {
      return {
        tipo,
        porFolha: 4,
        cabecalho: ['B', 'I', 'N', 'G', 'O'],
        cartelas: bg.gerarCartelas75({ quantidade, semente: s }),
        sorteio: Array.from({ length: 75 }, (_, i) => i + 1),
        nome: 'Bingo de números',
      };
    }
    if (tipo === '50' || tipo === '30') {
      const max = Number(tipo),
        lado = tipo === '50' ? 4 : 3;
      const itens = Array.from({ length: max }, (_, i) => i + 1);
      return {
        tipo,
        porFolha: lado === 4 ? 4 : 6,
        cartelas: bg.gerarCartelas({ itens, linhas: lado, colunas: lado, quantidade, ordenar: true, semente: s }),
        sorteio: itens,
        nome: `Bingo de números até ${max}`,
      };
    }
    if (tipo === 'letras') {
      const itens = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      return {
        tipo,
        porFolha: 6,
        cartelas: bg.gerarCartelas({ itens, quantidade, semente: s }),
        sorteio: itens,
        nome: 'Bingo de letras',
      };
    }
    if (tipo === 'silabas') {
      return {
        tipo,
        porFolha: 4,
        cartelas: bg.gerarCartelas({ itens: SILABAS_BINGO, linhas: 4, colunas: 4, quantidade, semente: s }),
        sorteio: SILABAS_BINGO,
        nome: 'Bingo de sílabas',
      };
    }
    if (tipo === 'tabuada') {
      const a = lim(p.de, 2),
        z = lim(p.ate, 5);
      let tabs = Array.from({ length: Math.abs(z - a) + 1 }, (_, i) => Math.min(a, z) + i);
      let itens = bg.itensBingoTabuada(tabs);
      while (itens.length < 20 && tabs[tabs.length - 1] < 10) {
        tabs = [...tabs, tabs[tabs.length - 1] + 1];
        itens = bg.itensBingoTabuada(tabs);
      }
      while (itens.length < 20 && tabs[0] > 1) {
        tabs = [tabs[0] - 1, ...tabs];
        itens = bg.itensBingoTabuada(tabs);
      }
      return {
        tipo,
        porFolha: 4,
        cartelas: bg.gerarCartelas({
          itens: itens.map(x => x.resultado),
          linhas: 4,
          colunas: 4,
          quantidade,
          ordenar: true,
          semente: s,
        }),
        sorteio: itens.map(x => x.resultado),
        perguntas: itens.map(x => x.pergunta),
        nome: `Bingo da tabuada do ${tabs[0]} ao ${tabs[tabs.length - 1]}`,
      };
    }
    const proprias = [...new Set(separarLista(p.lista).map(x => x.toUpperCase()))];
    const usarProprias = proprias.length >= 12;
    const itens = usarProprias
      ? proprias
      : [...new Set((dados.tema ? dados.tema.palavras : PALAVRAS_EXEMPLO).filter(x => x.length <= 12))];
    return {
      tipo,
      porFolha: 6,
      cartelas: bg.gerarCartelas({ itens, quantidade, semente: s }),
      sorteio: itens.slice().sort((a, b) => a.localeCompare(b, 'pt-BR')),
      nome: dados.tema && !usarProprias ? `Bingo de palavras: ${dados.tema.titulo}` : 'Bingo de palavras',
    };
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

// ---------------------------------------------------------------- alfabetização
const alfabetizacao = {
  nome: 'Alfabetização',
  padrao: { ...comuns, tipo: 'vogais' },
  controles: () => [
    { id: 'tipo', rotulo: 'Exercício', opcoes: Object.entries(al.TIPOS).map(([k, v]) => [k, v.rotulo]) },
    TITULO,
    CAB,
  ],
  montar(p, dados) {
    const ex = al.gerarAlfabetizacao({ tipo: al.TIPOS[p.tipo] ? p.tipo : 'vogais', banco: dados.banco, semente: p.s });
    const titulo = p.titulo || ex.rotulo;
    const b = base(p, dados, { titulo, classe: 'folha-alfa' });
    return {
      titulo,
      folhas: [d.folha({ ...b, instrucao: ex.instrucao, miolo: d.htmlAlfabetizacao(ex, false) })],
      gabaritos: [d.folha({ ...b, gabarito: true, miolo: d.htmlAlfabetizacao(ex, true) })],
    };
  },
};

// ---------------------------------------------------------------- caligrafia
const ALTURAS = { cursiva: { g: 62, m: 48, p: 36 }, bastao: { g: 105, m: 78, p: 56 } };
const caligrafia = {
  nome: 'Caligrafia',
  padrao: {
    ...comuns,
    estilo: 'cursiva',
    tam: 'm',
    modo: 'misto',
    traco: 'pontilhado',
    texto: 'Aa\nabelha\namigo\nAna',
  },
  controles: p => {
    const lista = [
      {
        id: 'texto',
        rotulo: 'O que treinar',
        tipo: 'area',
        dica: 'Letras, sílabas, o nome da criança ou frases curtas. Cada linha do campo vira uma linha de treino.',
        maximo: 400,
      },
      {
        id: 'estilo',
        rotulo: 'Tipo de letra',
        opcoes: [
          ['cursiva', 'Cursiva (letra de mão)'],
          ['bastao', 'Bastão pontilhada (letra de forma)'],
        ],
      },
      {
        id: 'tam',
        rotulo: 'Tamanho da pauta',
        opcoes: [
          ['g', 'Grande (educação infantil)'],
          ['m', 'Média'],
          ['p', 'Pequena (como no caderno)'],
        ],
      },
      {
        id: 'modo',
        rotulo: 'Linhas',
        opcoes: [
          ['misto', 'Uma para cobrir, uma para copiar'],
          ['tracejar', 'Todas para cobrir'],
          ['copiar', 'Só o modelo no começo da linha'],
        ],
      },
    ];
    if (p.estilo !== 'bastao')
      lista.push({
        id: 'traco',
        rotulo: 'Letras para cobrir',
        opcoes: [
          ['pontilhado', 'Pontilhadas'],
          ['cinza', 'Cinza claro'],
        ],
      });
    lista.push(TITULO, CAB);
    return lista;
  },
  linhas(p, dados) {
    const estilo = p.estilo === 'bastao' ? 'bastao' : 'cursiva';
    const tam = ALTURAS[estilo][p.tam] ? p.tam : 'm';
    const alturaX =
      estilo === 'bastao'
        ? (ALTURAS.bastao[tam] * dados.metricas.bastao.xAltura) / dados.metricas.bastao.maiuscula
        : ALTURAS.cursiva[tam];
    const textos = String(p.texto || '')
      .split('\n')
      .map(x => x.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 14);
    if (!textos.length) textos.push('Aa');
    const total = d.linhasPorFolha({
      estilo,
      alturaX,
      metricas: dados.metricas,
      alturaUtil: p.cab === '0' ? 2330 : 2200,
    });
    const linhas = [];
    let i = 0;
    while (linhas.length < total) {
      const texto = textos[i % textos.length];
      if (p.modo === 'tracejar') linhas.push({ texto, tipo: 'tracejar' });
      else if (p.modo === 'copiar') linhas.push({ texto, tipo: 'copiar' });
      else {
        linhas.push({ texto, tipo: 'tracejar' });
        if (linhas.length < total) linhas.push({ texto: '', tipo: 'vazia' });
      }
      i++;
    }
    return { linhas: linhas.slice(0, total), estilo, alturaX };
  },
  montar(p, dados) {
    const { linhas, estilo, alturaX } = this.linhas(p, dados);
    const titulo = p.titulo || `Caligrafia: letra ${estilo === 'bastao' ? 'bastão' : 'cursiva'}`;
    const instrucao =
      p.modo === 'copiar'
        ? 'Observe o modelo e copie até o fim da linha, com capricho.'
        : 'Cubra as letras pontilhadas com o lápis e depois escreva sozinho na linha de baixo.';
    const miolo = `<div class="cg">${d.svgCaligrafia(linhas, { estilo, alturaX, traco: p.traco, metricas: dados.metricas })}</div>`;
    return { titulo, folhas: [d.folha({ ...base(p, dados, { titulo }), instrucao, miolo })], gabaritos: [] };
  },
};

export const ATIVIDADES = {
  'caca-palavras': cacaPalavras,
  cruzadinha,
  sudoku,
  labirinto,
  continhas,
  tabuada,
  bingo,
  alfabetizacao,
  caligrafia,
};

/**
 * Junta padrão do tipo + padrão da página + o que veio do endereço (entrada não confiável).
 * Só aceita chaves conhecidas; a semente e as opções têm formato fixo e os textos livres têm limite.
 */
export function resolverParametros(tipo, daPagina = {}, doEndereco = {}) {
  const padrao = ATIVIDADES[tipo].padrao;
  const p = { ...padrao, ...daPagina };
  for (const k of Object.keys(padrao)) {
    if (!Object.hasOwn(doEndereco, k) || typeof doEndereco[k] !== 'string') continue;
    const v = doEndereco[k];
    if (k === 's') p.s = limparSemente(v, p.s);
    else if (k in LIMITES) p[k] = limparTexto(v, LIMITES[k]);
    else p[k] = limparCodigo(v, p[k]);
  }
  return p;
}

/** Parte depois do # do link "Jogar online" equivalente à folha atual (mesma semente, mesmo jogo). */
export function hashJogar(tipo, p, temaSlug) {
  const q = new URLSearchParams();
  q.set('s', p.s);
  if (tipo === 'tabuada') {
    if (p.modo === 'estudo') q.set('tab', p.n);
    else if (p.modo === 'embaralhada') {
      const a = Math.min(lim(p.de, 2), lim(p.ate, 9)),
        z = Math.max(lim(p.de, 2), lim(p.ate, 9));
      q.set('tab', Array.from({ length: z - a + 1 }, (_, i) => a + i).join(','));
    }
    return q.toString();
  }
  const usaLista = 'lista' in ATIVIDADES[tipo].padrao && p.lista;
  if (temaSlug && !usaLista) q.set('tema', temaSlug);
  for (const k of ['nivel', 'tam']) if (k in ATIVIDADES[tipo].padrao) q.set(k, p[k]);
  if (tipo === 'cruzadinha') q.set('q', p.q);
  if (usaLista) q.set('lista', p.lista);
  return q.toString();
}

export function montarAtividade(tipo, p, dados) {
  return ATIVIDADES[tipo].montar(p, dados);
}

/** HTML do formulário de opções. */
export function htmlControles(tipo, p, dados) {
  const esc = escapar;
  return ATIVIDADES[tipo]
    .controles(p, dados)
    .map(c => {
      const id = `op-${c.id}`;
      const dica = c.dica ? `<small id="${id}-dica">${esc(c.dica)}</small>` : '';
      const descr = c.dica ? ` aria-describedby="${id}-dica"` : '';
      let campo;
      if (c.tipo === 'area')
        campo = `<textarea id="${id}" name="${c.id}" rows="4" maxlength="${c.maximo}"${descr}>${esc(p[c.id] || '')}</textarea>`;
      else if (c.tipo === 'texto')
        campo = `<input id="${id}" name="${c.id}" type="text" maxlength="${c.maximo}" value="${esc(p[c.id] || '')}"${descr}>`;
      else
        campo = `<select id="${id}" name="${c.id}"${descr}>${c.opcoes.map(([v, r]) => `<option value="${esc(v)}"${String(p[c.id]) === String(v) ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
      return `<div class="campo campo-${c.tipo || 'select'}"><label for="${id}">${esc(c.rotulo)}</label>${campo}${dica}</div>`;
    })
    .join('');
}
