// Constraint no. 1 of AGENTS.md: the same seed generates the same sheet forever. The code printed in the footer
// and the shared links depend on it. If one of these values changes, the sheets already printed stop reopening
// the same: the error is in the change to the generator, not here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { ACTIVITIES } from '../src/lib/activities.js';

const SEEDS = ['teste01', 'abc234', 'dia-2027-01-05'];
const FINGERPRINTS = {
  'caca-palavras': 'c4acef008df0',
  cruzadinha: '03838f787f75',
  sudoku: '63b513d547d9',
  labirinto: 'e05a56fe88cf',
  continhas: 'a87405ebb769',
  bingo: 'b19db52b54af',
};

// The fingerprints were recorded when the fields of the generators had Portuguese names. They are the proof that
// the sheets are still the same, so the fields get those names back before the comparison.
const RECORDED_NAMES = {
  across: 'horizontais',
  blank: 'lacuna',
  cards: 'cartelas',
  cells: 'casas',
  clean: 'limpa',
  clue: 'dica',
  columns: 'colunas',
  crossword: 'cruz',
  down: 'verticais',
  draw: 'sorteio',
  end: 'fim',
  format: 'formato',
  game: 'jogo',
  givens: 'pistas',
  grade: 'ano',
  grid: 'grade',
  header: 'cabecalho',
  key: 'chave',
  label: 'rotulo',
  leftOut: 'fora',
  letter: 'letra',
  level: 'nivel',
  maze: 'lab',
  mix: 'mistura',
  name: 'nome',
  number: 'numero',
  perSheet: 'porFolha',
  puzzle: 'enunciado',
  quantity: 'quantidade',
  remainder: 'resto',
  result: 'resultado',
  rows: 'linhas',
  settings: 'nv',
  sign: 'sinal',
  size: 'tamanho',
  solution: 'solucao',
  squares: 'celulas',
  start: 'inicio',
  sums: 'contas',
  text: 'texto',
  type: 'tipo',
  words: 'palavras',
};
const OWN_LIST = { 'caca-palavras': 'proprias', cruzadinha: 'proprios' };

function asRecorded(value, names) {
  if (value instanceof Set || value instanceof Map || Array.isArray(value))
    return [...value].map(v => asRecorded(v, names));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [names[k] ?? k, asRecorded(v, names)]));
}

function fingerprint(type) {
  const { defaults } = ACTIVITIES[type];
  const names = { ...RECORDED_NAMES, own: OWN_LIST[type] };
  const hash = createHash('sha1');
  for (const s of SEEDS)
    hash.update(JSON.stringify(asRecorded(ACTIVITIES[type].generate({ ...defaults, s }, {}), names)));
  return hash.digest('hex').slice(0, 12);
}

for (const [type, expected] of Object.entries(FINGERPRINTS)) {
  test(`${type}: each seed keeps generating exactly the same sheet`, () => {
    assert.equal(fingerprint(type), expected);
  });
}

test('every activity with its own draw has its sheet protected here', () => {
  const withDraw = Object.keys(ACTIVITIES).filter(type => ACTIVITIES[type].generate);
  assert.deepEqual(withDraw.sort(), Object.keys(FINGERPRINTS).sort());
});

test('shuffled times tables: the order of the sums of each seed is fixed', () => {
  const { defaults, render } = ACTIVITIES.tabuada;
  const site = { name: 'Imprime Aí', address: 'exemplo.test' };
  const { sheets } = render.call(ACTIVITIES.tabuada, { ...defaults, modo: 'embaralhada', s: 'teste01' }, { site });
  const text = sheets.join(' ').replace(/<[^>]+>/g, ' ');
  const sums = [...text.matchAll(/(\d+)\s*×\s*(\d+)/g)].slice(0, 8).map(m => `${m[1]}x${m[2]}`);
  assert.deepEqual(sums, ['4x6', '6x9', '6x7', '9x10', '4x2', '4x7', '7x9', '5x9']);
});
