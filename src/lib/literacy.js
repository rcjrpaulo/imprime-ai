// Literacy exercises assembled from the word bank (content/literacy.json).
import { createRng } from './rng.js';

export const TYPES = {
  vogais: {
    label: 'Complete com as vogais',
    instruction: 'Olhe a figura e complete a palavra com as vogais que faltam.',
    perSheet: 8,
  },
  silaba: {
    label: 'Complete com a sílaba que falta',
    instruction: 'Olhe a figura e escreva a sílaba que falta para completar a palavra.',
    perSheet: 8,
  },
  ordenar: {
    label: 'Sílabas embaralhadas',
    instruction: 'As sílabas estão fora de ordem. Olhe a figura e escreva a palavra certa.',
    perSheet: 8,
  },
  inicial: {
    label: 'Letra inicial',
    instruction: 'Fale o nome de cada figura e escreva a letra com que ele começa.',
    perSheet: 12,
  },
  ligue: {
    label: 'Ligue a palavra à figura',
    instruction: 'Leia cada palavra e ligue com um traço à figura certa.',
    perSheet: 6,
  },
  separar: {
    label: 'Separe as sílabas',
    instruction: 'Separe as sílabas de cada palavra, uma em cada quadrinho, e escreva quantas são.',
    perSheet: 10,
  },
  escreva: { label: 'Escreva o nome da figura', instruction: 'Escreva o nome de cada figura.', perSheet: 8 },
};

const VOWELS = 'AEIOUÁÀÂÃÉÊÍÓÔÕÚ';
export const isVowel = letter => VOWELS.includes(letter);

/**
 * @param {object} o
 * @param {keyof TYPES} o.type
 * @param {{word:string, syllables:string[], figure?:string}[]} o.wordBank
 * @param {number} [o.quantity]
 * @param {string} o.seed
 */
export function generateLiteracy({ type, wordBank, quantity, seed = 'a' }) {
  const def = TYPES[type] || TYPES.vogais;
  const rng = createRng(`alfa:${seed}:${type}`);
  const n = quantity || def.perSheet;
  let pool = wordBank.filter(p => p.figure || type === 'separar');
  if (type === 'silaba' || type === 'ordenar')
    pool = pool.filter(p => p.syllables.length >= 2 && !p.word.includes('-'));
  if (type === 'vogais') pool = pool.filter(p => !p.word.includes('-') && p.word.length >= 3 && p.word.length <= 6);
  if (type === 'separar') pool = pool.filter(p => !p.word.includes('-'));
  let chosen = rng.shuffle(pool);
  if (type === 'inicial') {
    // Varied initial letters: at most two figures per letter
    const count = {};
    chosen = chosen.filter(p => (count[p.word[0]] = (count[p.word[0]] || 0) + 1) <= 2);
  }
  chosen = chosen.slice(0, n);

  const items = chosen.map(p => {
    const base = { word: p.word, syllables: p.syllables, figure: p.figure || null };
    if (type === 'vogais') {
      return { ...base, letters: p.word.split('').map(letter => ({ letter, hidden: isVowel(letter) })) };
    }
    if (type === 'silaba') {
      return { ...base, missing: rng.int(p.syllables.length) };
    }
    if (type === 'ordenar') {
      let order = rng.shuffle(p.syllables.map((_, i) => i));
      // It cannot come out in the right order (nor form the same word)
      for (let t = 0; t < 12 && order.map(i => p.syllables[i]).join('') === p.word; t++) order = rng.shuffle(order);
      if (order.map(i => p.syllables[i]).join('') === p.word) order.reverse();
      return { ...base, shuffled: order.map(i => p.syllables[i]) };
    }
    return base;
  });
  const result = { type, label: def.label, instruction: def.instruction, items };
  if (type === 'ligue') {
    let order = rng.shuffle(items.map((_, i) => i));
    // No figure can end up right in front of its own word
    for (let k = 0; k < items.length && order.some((v, i) => v === i); k++) order = [...order.slice(1), order[0]];
    result.figureOrder = order;
  }
  return result;
}
