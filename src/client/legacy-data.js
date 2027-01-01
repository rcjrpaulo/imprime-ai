// Migration of the data stored by the first version of the site, whose keys and fields were in Portuguese.
// It is the only place that knows the old names. Nothing runs in advance: each key is converted when it is read.
//
//   consentimento {v, anuncios, estatisticas}  ->  consent {v, ads, statistics}
//   sequencia:<game> {ultimo, dias, melhor}    ->  streak:<game> {last, days, best}
//   gabarito "0" | "1"                         ->  answer-key "0" | "1"
//   tabuada:recorde:<tables> number            ->  tabuada:record:<tables> number
//
// The sudoku progress (sudoku:<code>:<size>:<level>) did not change.
import { parseJson, validConsent, validStreak } from '../lib/sanitize.js';

export const PREFIX = 'imprimeai:';

const answerKeyChoice = v => (v === 0 || v === 1 ? v : null);
const recordTime = v => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const latest = old => old;

/** The most recent day counts; on the same day, the longer streak. The best one is never lost. */
function joinStreaks(old, current) {
  const [a, b] = [old, current].sort((x, y) => y.last.localeCompare(x.last) || y.days - x.days);
  return { ...a, best: Math.max(a.best, b.best) };
}

// `rename` converts the old fields, `valid` returns null for garbage and `join` decides when both keys exist.
// An old key that is still there was written after the migration (by a tab that was already open), so for a
// simple choice it is the latest one.
const RULES = [
  {
    from: 'consentimento',
    to: 'consent',
    rename: o => ({ v: o?.v, ads: o?.anuncios, statistics: o?.estatisticas }),
    valid: validConsent,
    join: latest,
  },
  {
    from: 'sequencia:',
    to: 'streak:',
    rename: o => ({ last: o?.ultimo, days: o?.dias, best: o?.melhor }),
    valid: validStreak,
    join: joinStreaks,
  },
  { from: 'gabarito', to: 'answer-key', rename: v => v, valid: answerKeyChoice, join: latest },
  { from: 'tabuada:recorde:', to: 'tabuada:record:', rename: v => v, valid: recordTime, join: Math.min },
];

function legacyOf(key) {
  const rule = RULES.find(r => key.startsWith(PREFIX + r.to));
  return rule && { rule, oldKey: PREFIX + rule.from + key.slice((PREFIX + rule.to).length) };
}

/**
 * Text stored under a key, after bringing in what the old key had. The old key is only removed after the new
 * one was written: if the device is out of space, the value is still returned and nothing is lost.
 */
export function readStored(key) {
  try {
    const current = localStorage.getItem(key);
    const legacy = legacyOf(key);
    const oldText = legacy ? localStorage.getItem(legacy.oldKey) : null;
    if (oldText === null) return current;
    const { rename, valid, join } = legacy.rule;
    const old = valid(rename(parseJson(oldText)));
    if (old === null) return current; // garbage
    const mine = valid(parseJson(current));
    const text = JSON.stringify(mine === null ? old : join(old, mine));
    try {
      localStorage.setItem(key, text);
      localStorage.removeItem(legacy.oldKey);
    } catch {
      /* no space: the old key stays for the next time */
    }
    return text;
  } catch {
    return null; // blocked storage
  }
}

/** A new privacy choice replaces the old one even if it cannot be written: a refusal is never undone. */
export function forgetLegacy(key) {
  try {
    localStorage.removeItem(legacyOf(key).oldKey);
  } catch {
    /* blocked storage */
  }
}
