// Utilidades de texto compartilhadas.

/** Tira acentos, mantendo o Ç (que em passatempos brasileiros é tratado como letra própria). */
export function semAcento(texto) {
  return texto
    .replace(/ç/g, '\u0001')
    .replace(/Ç/g, '\u0002')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('\u0001', 'ç')
    .replaceAll('\u0002', 'Ç');
}

/** Forma usada dentro dos diagramas: maiúscula, sem acento, sem espaço nem hífen. */
export function chavePalavra(texto) {
  return semAcento(String(texto).toUpperCase()).replace(/[^A-ZÇ]/g, '');
}

/** Forma de exibição: maiúscula, com acentos, espaços simples. */
export function exibirPalavra(texto) {
  return String(texto).trim().replace(/\s+/g, ' ').toUpperCase();
}

/** Quebra um texto digitado pelo usuário (vírgula, ponto e vírgula ou linha) em lista de palavras. */
export function separarLista(texto) {
  return String(texto || '')
    .split(/[\n,;]+/)
    .map(p => p.trim())
    .filter(Boolean);
}

/** Quebra linhas "palavra = dica" (ou "palavra: dica") em itens de cruzadinha. */
export function separarDicas(texto) {
  return String(texto || '')
    .split(/\n+/)
    .map(linha => {
      const m = linha.match(/^\s*([^=:]+?)\s*[=:]\s*(.+?)\s*$/);
      return m ? { palavra: m[1], dica: m[2] } : null;
    })
    .filter(Boolean);
}

export function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Palavras que não podem aparecer por acaso no meio das letras de um caça-palavras infantil. */
export const PALAVRAS_PROIBIDAS = [
  'MERDA',
  'BOSTA',
  'PORRA',
  'PUTA',
  'PUTO',
  'CARALHO',
  'BUCETA',
  'BOCETA',
  'FODA',
  'FODER',
  'CACETE',
  'VIADO',
  'BICHA',
  'CORNO',
  'PINTO',
  'PIROCA',
  'ROLA',
  'XOTA',
  'XANA',
  'PENIS',
  'VAGINA',
  'ANUS',
  'SEXO',
  'TESAO',
  'CUZAO',
  'BUNDA',
  'PEIDO',
  'IDIOTA',
  'BURRO',
  'OTARIO',
  'DROGA',
  'MACONHA',
];
