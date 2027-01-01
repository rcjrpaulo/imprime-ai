// Shared text utilities.

/** Removes accents, keeping the Ç (which Brazilian puzzles treat as a letter of its own). */
export function stripAccents(text) {
  return text
    .replace(/ç/g, '\u0001')
    .replace(/Ç/g, '\u0002')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('\u0001', 'ç')
    .replaceAll('\u0002', 'Ç');
}

/** Form used inside the diagrams: uppercase, without accents, spaces or hyphens. */
export function wordKey(text) {
  return stripAccents(String(text).toUpperCase()).replace(/[^A-ZÇ]/g, '');
}

/** Display form: uppercase, with accents, single spaces. */
export function displayWord(text) {
  return String(text).trim().replace(/\s+/g, ' ').toUpperCase();
}

/** Splits a text typed by the user (comma, semicolon or line) into a list of words. */
export function splitList(text) {
  return String(text || '')
    .split(/[\n,;]+/)
    .map(p => p.trim())
    .filter(Boolean);
}

/** Splits lines "word = clue" (or "word: clue") into crossword items. */
export function splitClues(text) {
  return String(text || '')
    .split(/\n+/)
    .map(row => {
      const m = row.match(/^\s*([^=:]+?)\s*[=:]\s*(.+?)\s*$/);
      return m ? { word: m[1], clue: m[2] } : null;
    })
    .filter(Boolean);
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Words that cannot appear by chance among the letters of a word search for children. */
export const FORBIDDEN_WORDS = [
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
