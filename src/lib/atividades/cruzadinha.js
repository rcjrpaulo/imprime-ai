// Cruzadinha: opções, sorteio e folhas.
import { gerarCruzadinha } from '../cruzadinha.js';
import { chavePalavra, separarDicas } from '../texto.js';
import * as d from '../desenho.js';
import { base, CAB, comuns, TITULO } from './comum.js';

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

export const cruzadinha = {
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
