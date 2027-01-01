// Calculation of commemorative dates (fixed and movable) and of the streak of days of the daily challenge.

/** Easter Sunday by the Meeus/Jones/Butcher algorithm (Gregorian calendar). */
export function easter(year) {
  const a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100;
  const d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31),
    day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Date of a rule in a given year. */
export function ruleDate(rule, year) {
  if (rule.type === 'easter') {
    const p = easter(year);
    return new Date(year, p.getMonth(), p.getDate() + (rule.days || 0));
  }
  if (rule.type === 'sunday') {
    const first = new Date(year, rule.month - 1, 1);
    const untilSunday = (7 - first.getDay()) % 7;
    return new Date(year, rule.month - 1, 1 + untilSunday + 7 * (rule.n - 1));
  }
  return new Date(year, rule.month - 1, rule.day);
}

/** Next occurrence from today on (inclusive). */
export function nextOccurrence(rule, today = new Date()) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const thisYear = ruleDate(rule, base.getFullYear());
  return thisYear >= base ? thisYear : ruleDate(rule, base.getFullYear() + 1);
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export function longDate(date, withYear = true) {
  const day = date.getDate() === 1 ? '1º' : String(date.getDate());
  return `${day} de ${MONTHS[date.getMonth()]}${withYear ? ' de ' + date.getFullYear() : ''}`;
}

const day = text => {
  const [a, m, d] = text.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / 86400000;
};

/**
 * Updates the streak of consecutive days of the daily challenge.
 * @param {{last?:string, days?:number, best?:number}|null} state
 * @param {string} today YYYY-MM-DD
 */
export function recordDay(state, today) {
  const e = state && state.last ? state : { last: '', days: 0, best: 0 };
  if (e.last === today) return { ...e };
  const days = e.last && day(today) - day(e.last) === 1 ? e.days + 1 : 1;
  return { last: today, days, best: Math.max(e.best || 0, days) };
}

/** Streak that still counts today (goes back to zero if the person skipped a day). */
export function currentStreak(state, today) {
  if (!state || !state.last) return 0;
  const distance = day(today) - day(state.last);
  return distance === 0 || distance === 1 ? state.days : 0;
}
