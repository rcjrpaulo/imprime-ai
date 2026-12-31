// Labirinto: opções, sorteio e folhas.
import * as lb from '../labirinto.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

export const labirinto = {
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
