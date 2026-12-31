// Tabuada: opções, sorteio e folhas.
import * as ct from '../continhas.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, intervalo, lim, TITULO, UM_A_DEZ } from './comum.js';

export const tabuada = {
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
      const tabs = intervalo(a, z);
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
