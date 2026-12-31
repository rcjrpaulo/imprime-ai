// Alfabetização: opções, sorteio e folhas.
import * as al from '../alfabetizacao.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

export const alfabetizacao = {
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
