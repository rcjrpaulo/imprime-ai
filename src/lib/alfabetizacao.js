// Exercícios de alfabetização montados a partir do banco de palavras (conteudo/alfabetizacao.json).
import { criarRng } from './rng.js';

export const TIPOS = {
  vogais: {
    rotulo: 'Complete com as vogais',
    instrucao: 'Olhe a figura e complete a palavra com as vogais que faltam.',
    porFolha: 8,
  },
  silaba: {
    rotulo: 'Complete com a sílaba que falta',
    instrucao: 'Olhe a figura e escreva a sílaba que falta para completar a palavra.',
    porFolha: 8,
  },
  ordenar: {
    rotulo: 'Sílabas embaralhadas',
    instrucao: 'As sílabas estão fora de ordem. Olhe a figura e escreva a palavra certa.',
    porFolha: 8,
  },
  inicial: {
    rotulo: 'Letra inicial',
    instrucao: 'Fale o nome de cada figura e escreva a letra com que ele começa.',
    porFolha: 12,
  },
  ligue: {
    rotulo: 'Ligue a palavra à figura',
    instrucao: 'Leia cada palavra e ligue com um traço à figura certa.',
    porFolha: 6,
  },
  separar: {
    rotulo: 'Separe as sílabas',
    instrucao: 'Separe as sílabas de cada palavra, uma em cada quadrinho, e escreva quantas são.',
    porFolha: 10,
  },
  escreva: { rotulo: 'Escreva o nome da figura', instrucao: 'Escreva o nome de cada figura.', porFolha: 8 },
};

const VOGAIS = 'AEIOUÁÀÂÃÉÊÍÓÔÕÚ';
export const ehVogal = letra => VOGAIS.includes(letra);

/**
 * @param {object} o
 * @param {keyof TIPOS} o.tipo
 * @param {{palavra:string, silabas:string[], figura?:string}[]} o.banco
 * @param {number} [o.quantidade]
 * @param {string} o.semente
 */
export function gerarAlfabetizacao({ tipo, banco, quantidade, semente = 'a' }) {
  const def = TIPOS[tipo] || TIPOS.vogais;
  const rng = criarRng(`alfa:${semente}:${tipo}`);
  const n = quantidade || def.porFolha;
  let fonte = banco.filter(p => p.figura || tipo === 'separar');
  if (tipo === 'silaba' || tipo === 'ordenar')
    fonte = fonte.filter(p => p.silabas.length >= 2 && !p.palavra.includes('-'));
  if (tipo === 'vogais')
    fonte = fonte.filter(p => !p.palavra.includes('-') && p.palavra.length >= 3 && p.palavra.length <= 6);
  if (tipo === 'separar') fonte = fonte.filter(p => !p.palavra.includes('-'));
  let escolhidas = rng.embaralhar(fonte);
  if (tipo === 'inicial') {
    // Letras iniciais variadas: no máximo duas figuras por letra
    const conta = {};
    escolhidas = escolhidas.filter(p => (conta[p.palavra[0]] = (conta[p.palavra[0]] || 0) + 1) <= 2);
  }
  escolhidas = escolhidas.slice(0, n);

  const itens = escolhidas.map(p => {
    const base = { palavra: p.palavra, silabas: p.silabas, figura: p.figura || null };
    if (tipo === 'vogais') {
      return { ...base, letras: p.palavra.split('').map(letra => ({ letra, oculta: ehVogal(letra) })) };
    }
    if (tipo === 'silaba') {
      return { ...base, falta: rng.int(p.silabas.length) };
    }
    if (tipo === 'ordenar') {
      let ordem = rng.embaralhar(p.silabas.map((_, i) => i));
      // Não pode sair na ordem certa (nem formando a mesma palavra)
      for (let t = 0; t < 12 && ordem.map(i => p.silabas[i]).join('') === p.palavra; t++) ordem = rng.embaralhar(ordem);
      if (ordem.map(i => p.silabas[i]).join('') === p.palavra) ordem.reverse();
      return { ...base, embaralhadas: ordem.map(i => p.silabas[i]) };
    }
    return base;
  });
  const resultado = { tipo, rotulo: def.rotulo, instrucao: def.instrucao, itens };
  if (tipo === 'ligue') {
    let ordem = rng.embaralhar(itens.map((_, i) => i));
    // Nenhuma figura pode ficar bem na frente da própria palavra
    for (let k = 0; k < itens.length && ordem.some((v, i) => v === i); k++) ordem = [...ordem.slice(1), ordem[0]];
    resultado.ordemFiguras = ordem;
  }
  return resultado;
}
