// Caligrafia: opções, linhas de treino e folha.
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

const ALTURAS = { cursiva: { g: 62, m: 48, p: 36 }, bastao: { g: 105, m: 78, p: 56 } };
export const caligrafia = {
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
