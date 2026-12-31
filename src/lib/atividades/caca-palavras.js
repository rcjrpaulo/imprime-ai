// Caça-palavras: opções, sorteio e folhas.
import * as cp from '../caca-palavras.js';
import { chavePalavra, separarLista } from '../texto.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, PALAVRAS_EXEMPLO, TITULO } from './comum.js';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const cacaPalavras = {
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
