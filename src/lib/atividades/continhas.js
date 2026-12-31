// Continhas: opções, sorteio e folhas.
import * as ct from '../continhas.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

const CONTEUDOS = [
  ...Object.entries(ct.OPERACOES).map(([k, v]) => [k, v.rotulo]),
  ...Object.entries(ct.ANOS).map(([k, v]) => [`ano${k}`, `Mistura do ${v.rotulo}`]),
];

/** Quantas contas cabem e em quantas colunas: contas grandes e divisões armadas pedem mais área para o rascunho. */
function espacoNaFolha(mistura, formato) {
  const pesado = mistura.some(([op, n]) => (op === 'divisao' && n >= 3) || (op === 'multiplicacao' && n >= 5));
  const longo = mistura.some(([op, n]) => n >= 5 || (op === 'multiplicacao' && n >= 4));
  if (formato !== 'armada') return longo || pesado ? { colunas: 2, quantidade: 20 } : { colunas: 3, quantidade: 30 };
  if (pesado) return { colunas: 3, quantidade: 9 };
  return longo ? { colunas: 3, quantidade: 12 } : { colunas: 4, quantidade: 20 };
}

export const continhas = {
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
    let { colunas, quantidade } = espacoNaFolha(mistura, formato);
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
