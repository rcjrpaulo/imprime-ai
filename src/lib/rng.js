// Deterministic pseudorandom number generator: the same seed (sheet code)
// always produces the same activity, in the build (Node) and in the browser.
//
// The prefixes of the seeds ('pagina:', 'dia-', 'caca:', 'lab:'…), here and in the generators, are part of the
// draw: changing one letter changes every sheet already printed or shared. That is why they stay in Portuguese.

/** Hash of a text into a 32-bit integer (xmur3). */
export function hashText(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Creates a generator (mulberry32) from a text seed. */
export function createRng(seed) {
  let a = hashText(String(seed));
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = n => Math.floor(next() * n);
  return {
    next,
    /** integer in [0, n) */
    int,
    /** integer in [min, max] (inclusive) */
    between: (min, max) => min + int(max - min + 1),
    pick: list => list[int(list.length)],
    chance: p => next() < p,
    /** returns a shuffled copy (Fisher-Yates) */
    shuffle: list => {
      const r = list.slice();
      for (let i = r.length - 1; i > 0; i--) {
        const j = int(i + 1);
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    },
  };
}

const SEED_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'; // without 0/o, 1/l/i, which are easy to confuse when read out loud

/** New sheet code (6 characters). The only place where real randomness comes in. */
export function newSeed(random = Math.random) {
  let s = '';
  for (let i = 0; i < 6; i++) s += SEED_ALPHABET[Math.floor(random() * SEED_ALPHABET.length)];
  return s;
}

/** Fixed seed of a site address: the static page always shows the same sheet. */
export function pageSeed(path) {
  const rng = createRng('pagina:' + path);
  return newSeed(rng.next);
}

/** Local date in the format YYYY-MM-DD. */
export function localDate(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Seed of a game's daily challenge. */
export function dailySeed(date, game) {
  return `dia-${date}-${game}`;
}
