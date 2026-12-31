// Todas as páginas do site, na ordem em que entram no sitemap. Cada página é um objeto com os textos e os
// parâmetros da folha; quem transforma isso em HTML é scripts/site/.
import { paginaCapa } from './capa.mjs';
import { paginasCacaPalavras } from './caca-palavras.mjs';
import { paginasCruzadinha } from './cruzadinha.mjs';
import { paginasSudoku } from './sudoku.mjs';
import { paginasLabirinto } from './labirinto.mjs';
import { paginasContinhas } from './continhas.mjs';
import { paginasTabuada } from './tabuada.mjs';
import { paginasCaligrafia } from './caligrafia.mjs';
import { paginasBingo } from './bingo.mjs';
import { paginasAlfabetizacao } from './alfabetizacao.mjs';
import { paginasJogar } from './jogar.mjs';
import { paginasDatas } from './datas.mjs';
import { paginasAnos } from './anos.mjs';
import { paginasInstitucionais } from './institucionais.mjs';

const GRUPOS = [
  paginasCacaPalavras,
  paginasCruzadinha,
  paginasSudoku,
  paginasLabirinto,
  paginasContinhas,
  paginasTabuada,
  paginasCaligrafia,
  paginasBingo,
  paginasAlfabetizacao,
  paginasJogar,
  paginasDatas,
  paginasAnos,
  paginasInstitucionais,
];

export function todasAsPaginas(ctx) {
  const paginas = GRUPOS.flatMap(grupo => grupo(ctx));
  return [paginaCapa({ ...ctx, contagem: paginas.length }), ...paginas];
}
