// Validates the content files (content/themes/*.json and content/literacy.json).
// Usage: npm run validate            (exits with code 1 if there is an error)
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { wordKey } from '../src/lib/text.js';
import { FIGURES } from '../src/lib/figures.js';

export const GROUPS = ['nature', 'school', 'everyday', 'brazil-and-world', 'dates', 'english', 'culture'];
export const RULES = {
  minWords: 16,
  maxWords: 40,
  minLetters: 3,
  maxLetters: 16,
  minClues: 10,
  minClue: 8,
  maxClue: 95,
};

// CONTENT_DIR exists so that the tests can build the site with content that is wrong on purpose.
export const CONTENT_FOLDER = process.env.CONTENT_DIR
  ? pathToFileURL(`${process.env.CONTENT_DIR}/`)
  : new URL('../content/', import.meta.url);
const root = CONTENT_FOLDER;

function checkFields(slug, theme, knownDates, error) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) error('file name must be lowercase, without accents, with hyphens');
  for (const field of ['title', 'description', 'howToUse']) {
    if (typeof theme[field] !== 'string' || theme[field].trim().length < 3) error(`missing field "${field}"`);
  }
  if (theme.description && theme.description.length > 220) error('description longer than 220 characters');
  if (theme.description && theme.description.length < 40) error('description too short (minimum 40 characters)');
  if (theme.howToUse && theme.howToUse.length < 60) error('howToUse too short (minimum 60 characters)');
  if (!GROUPS.includes(theme.group)) error(`unknown group "${theme.group}" (use: ${GROUPS.join(', ')})`);
  if (theme.date && knownDates && !knownDates.includes(theme.date))
    error(`date "${theme.date}" does not exist in content/dates.json`);
}

function checkWord(p, seen, error) {
  if (typeof p !== 'string') return error('word that is not text');
  if (p !== p.trim() || /\s{2,}/.test(p)) error(`"${p}": extra spaces`);
  if (p !== p.toUpperCase()) error(`"${p}": must be in uppercase`);
  if (!/^[A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ]+([ -][A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ]+)*$/.test(p))
    error(`"${p}": character not allowed (only letters, space and hyphen)`);
  if (p.normalize('NFC') !== p) error(`"${p}": accents outside the NFC form`);
  const key = wordKey(p);
  if (key.length < RULES.minLetters) error(`"${p}": fewer than ${RULES.minLetters} letters`);
  if (key.length > RULES.maxLetters) error(`"${p}": more than ${RULES.maxLetters} letters`);
  if (seen.has(key)) error(`"${p}" repeats "${seen.get(key)}" (they are the same without accents)`);
  seen.set(key, p);
}

/** Checks the list and returns the words by key (the form that goes into the diagram). */
function checkWords(words, error) {
  if (words.length < RULES.minWords || words.length > RULES.maxWords)
    error(`has ${words.length} words (allowed: ${RULES.minWords} to ${RULES.maxWords})`);
  const seen = new Map();
  for (const p of words) checkWord(p, seen, error);
  const short = [...seen.keys()].filter(c => c.length <= 10).length;
  if (short < 10) error(`only ${short} words with up to 10 letters (the small diagram needs at least 10)`);
  return seen;
}

function warnContainedWords(seen, notice) {
  for (const [a, textA] of seen)
    for (const [b, textB] of seen) {
      if (a !== b && b.includes(a) && a.length >= 4)
        notice(`"${textA}" is inside "${textB}" (they never come out together on the same sheet)`);
    }
}

const stripAccentsKeepSpaces = t =>
  t
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-ZÇ]+/g, ' ');

function checkClue(word, clue, words, error) {
  if (!words.includes(word)) error(`clue for "${word}", which is not in words`);
  if (typeof clue !== 'string' || clue.trim().length < RULES.minClue)
    return error(`clue missing or too short for "${word}"`);
  if (clue.length > RULES.maxClue) error(`clue of "${word}" with more than ${RULES.maxClue} characters`);
  if (/[.]$/.test(clue)) error(`clue of "${word}" must not end with a period`);
  const text = wordKey(clue) ? stripAccentsKeepSpaces(clue) : ''; // without any letter there is nothing to compare
  if (` ${text} `.includes(` ${stripAccentsKeepSpaces(word)} `)) error(`the clue of "${word}" gives the answer away`);
}

function checkClues(theme, words, error, notice) {
  const clues = theme.clues && typeof theme.clues === 'object' ? Object.entries(theme.clues) : [];
  if (clues.length < RULES.minClues)
    error(`has ${clues.length} clues (minimum ${RULES.minClues} to generate the crossword)`);
  for (const [word, clue] of clues) checkClue(word, clue, words, error);
  const withoutClue = words.filter(p => !clues.some(([word]) => word === p));
  if (withoutClue.length)
    notice(`${withoutClue.length} word(s) without a clue (only in the word search): ${withoutClue.join(', ')}`);
}

export function validateTheme(slug, theme, knownDates = null) {
  const errors = [],
    warnings = [];
  const error = m => errors.push(`${slug}: ${m}`);
  const notice = m => warnings.push(`${slug}: ${m}`);
  const words = Array.isArray(theme.words) ? theme.words : [];
  checkFields(slug, theme, knownDates, error);
  warnContainedWords(checkWords(words, error), notice);
  if (theme.clues !== undefined) checkClues(theme, words, error, notice);
  return { errors, warnings };
}

export function loadThemes() {
  const folder = new URL('themes/', root);
  const themes = {};
  for (const file of readdirSync(folder)
    .filter(a => a.endsWith('.json'))
    .sort()) {
    themes[file.replace(/\.json$/, '')] = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  }
  return themes;
}

export function validateAll() {
  const errors = [],
    warnings = [];
  let dates = null;
  try {
    dates = Object.keys(JSON.parse(readFileSync(new URL('dates.json', root), 'utf8')).dates);
  } catch {
    /* does not exist yet */
  }
  let themes;
  try {
    themes = loadThemes();
  } catch (e) {
    return { errors: [`Invalid JSON in content/themes: ${e.message}`], warnings, total: 0, withClues: 0 };
  }
  for (const [slug, theme] of Object.entries(themes)) {
    const r = validateTheme(slug, theme, dates);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  const titles = new Map();
  for (const [slug, theme] of Object.entries(themes)) {
    if (titles.has(theme.title)) errors.push(`${slug}: title repeated from ${titles.get(theme.title)}`);
    titles.set(theme.title, slug);
  }
  // Literacy word bank
  const wordBank = JSON.parse(readFileSync(new URL('literacy.json', root), 'utf8')).words;
  const seen = new Set();
  for (const p of wordBank) {
    if (p.syllables.join('') !== p.word.replace(/-/g, ''))
      errors.push(`literacy: syllables of "${p.word}" do not form the word`);
    if (seen.has(p.word)) errors.push(`literacy: "${p.word}" is repeated`);
    seen.add(p.word);
    if (p.figure && !FIGURES[p.figure])
      errors.push(`literacy: figure "${p.figure}" does not exist in src/lib/figures.js`);
  }
  return {
    errors,
    warnings,
    total: Object.keys(themes).length,
    withClues: Object.values(themes).filter(t => t.clues).length,
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const r = validateAll();
  if (process.argv.includes('--warnings')) for (const a of r.warnings) console.log('warning:', a);
  for (const e of r.errors) console.error('ERROR:', e);
  console.log(
    `${r.total} themes (${r.withClues} with clues for the crossword), ${r.errors.length} error(s), ${r.warnings.length} warning(s)${process.argv.includes('--warnings') ? '' : ' (use --warnings to see them)'}`
  );
  process.exit(r.errors.length ? 1 : 0);
}
