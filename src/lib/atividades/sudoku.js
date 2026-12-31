// Sudoku: opções, sorteio e folhas.
import * as sd from '../sudoku.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

const POR_FOLHA_SD = { 1: 78, 2: 56, 4: 100, 6: 82 };
export const sudoku = {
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
