// Validation of everything that comes from outside the code: the # of the address, the localStorage and the
// data files. Project rule: none of it reaches the page without going through here (size limit, format) and,
// when it becomes HTML, through the single escaper `escapeHtml` in text.js.

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** Maximum size of the free text fields. The keys are the parameter names in the links. */
export const LIMITS = { titulo: 60, lista: 1800, texto: 400 };

/** Sheet code (seed): letters, numbers and hyphen, up to 40 characters. */
export function cleanSeed(value, fallback = '') {
  const s = typeof value === 'string' ? value.trim() : '';
  return /^[A-Za-z0-9-]{1,40}$/.test(s) ? s : fallback;
}

/** Theme identifier used in addresses and file names (never accepts "/", "." or "%"). */
export function cleanSlug(value, fallback = '') {
  const s = typeof value === 'string' ? value : '';
  return s.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) ? s : fallback;
}

/** Option value (level, size, quantity, list of tables): short and without symbols. */
export function cleanCode(value, fallback = '') {
  const s = typeof value === 'string' ? value : '';
  // "constructor", "toString" etc. exist in every object and would pass for a real option in the tables.
  return /^[A-Za-z0-9,-]{1,24}$/.test(s) && !(s in Object.prototype) ? s : fallback;
}

/** Free text: removes control characters (except line breaks) and direction marks, and cuts at the limit. */
export function cleanText(value, max = 400) {
  if (typeof value !== 'string') return '';
  return (
    value
      .replace(/\r\n?/g, '\n')
      // eslint-disable-next-line no-control-regex -- removing control characters is the goal
      .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '')
      .slice(0, max)
  );
}

/**
 * Reads "a=1&b=2" (the part after the # of the address) into an object without a prototype.
 * Only accepts short lowercase keys, ignores repeated ones and discards giant inputs.
 */
export function parseParams(text, { maxKeys = 16, maxSize = 8000 } = {}) {
  const output = Object.create(null);
  if (typeof text !== 'string' || text.length > maxSize) return output;
  let n = 0;
  for (const [k, v] of new URLSearchParams(text)) {
    if (!/^[a-z]{1,12}$/.test(k) || DANGEROUS_KEYS.has(k) || k in output) continue;
    if (++n > maxKeys) break;
    output[k] = v;
  }
  return output;
}

/** JSON from the localStorage: never throws. */
export function parseJson(text) {
  if (typeof text !== 'string' || text.length > 20000) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Streak of days stored on the device: returns a new, clean object, or null. */
export function validStreak(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  const last = Object.hasOwn(state, 'last') ? state.last : null;
  if (typeof last !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(last)) return null;
  const integer = v => (Number.isInteger(v) && v >= 0 && v < 100000 ? v : 0);
  const days = integer(Object.hasOwn(state, 'days') ? state.days : 0);
  const best = Math.max(days, integer(Object.hasOwn(state, 'best') ? state.best : 0));
  return { last, days, best };
}

/** Consent choice stored on the device. Anything out of format counts as "no choice". */
export function validConsent(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  if (state.v !== 1 || typeof state.ads !== 'boolean' || typeof state.statistics !== 'boolean') return null;
  return { v: 1, ads: state.ads, statistics: state.statistics };
}

/** Google identifiers accepted in the configuration (avoids injecting an arbitrary script address). */
export const validAdsenseId = v => typeof v === 'string' && /^ca-pub-\d{10,20}$/.test(v);
export const validGa4Id = v => typeof v === 'string' && /^G-[A-Z0-9]{4,20}$/.test(v);

/** Only accepts an absolute http(s) address (affiliate links from the configuration). */
export function safeExternalUrl(value) {
  if (typeof value !== 'string' || value.length > 500) return '';
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}
