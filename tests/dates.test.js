import test from 'node:test';
import assert from 'node:assert/strict';
import { easter, ruleDate, nextOccurrence, longDate, recordDay, currentStreak } from '../src/lib/dates.js';

const iso = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

test('Easter in known years', () => {
  assert.equal(iso(easter(2024)), '2024-03-31');
  assert.equal(iso(easter(2025)), '2025-04-20');
  assert.equal(iso(easter(2026)), '2026-04-05');
  assert.equal(iso(easter(2027)), '2027-03-28');
  assert.equal(iso(easter(2028)), '2028-04-16');
});

test("Carnival, Mother's Day and Father's Day", () => {
  assert.equal(iso(ruleDate({ type: 'easter', days: -47 }, 2026)), '2026-02-17');
  assert.equal(iso(ruleDate({ type: 'easter', days: -47 }, 2027)), '2027-02-09');
  assert.equal(iso(ruleDate({ type: 'sunday', n: 2, month: 5 }, 2026)), '2026-05-10');
  assert.equal(iso(ruleDate({ type: 'sunday', n: 2, month: 5 }, 2027)), '2027-05-09');
  assert.equal(iso(ruleDate({ type: 'sunday', n: 2, month: 8 }, 2026)), '2026-08-09');
  assert.equal(iso(ruleDate({ type: 'sunday', n: 2, month: 8 }, 2027)), '2027-08-08');
  assert.equal(iso(ruleDate({ type: 'fixed', day: 12, month: 10 }, 2027)), '2027-10-12');
});

test('the next occurrence moves to the next year when the date has passed', () => {
  const today = new Date(2026, 11, 30);
  assert.equal(iso(nextOccurrence({ type: 'fixed', day: 25, month: 12 }, today)), '2027-12-25');
  assert.equal(iso(nextOccurrence({ type: 'fixed', day: 31, month: 12 }, today)), '2026-12-31');
  assert.equal(iso(nextOccurrence({ type: 'fixed', day: 30, month: 12 }, today)), '2026-12-30');
  assert.equal(iso(nextOccurrence({ type: 'easter', days: 0 }, today)), '2027-03-28');
  assert.equal(longDate(new Date(2027, 2, 28)), '28 de março de 2027');
  assert.equal(longDate(new Date(2027, 0, 1), false), '1º de janeiro');
});

test('streak of days of the daily challenge', () => {
  let e = recordDay(null, '2026-12-30');
  assert.deepEqual(e, { last: '2026-12-30', days: 1, best: 1 });
  assert.deepEqual(recordDay(e, '2026-12-30'), e, 'repeating on the same day does not count again');
  e = recordDay(e, '2026-12-31');
  e = recordDay(e, '2027-01-01');
  assert.deepEqual(e, { last: '2027-01-01', days: 3, best: 3 }, 'crosses the turn of the year');
  assert.equal(currentStreak(e, '2027-01-01'), 3);
  assert.equal(currentStreak(e, '2027-01-02'), 3, 'there is still time to play today');
  assert.equal(currentStreak(e, '2027-01-03'), 0, 'skipped a day: back to zero');
  e = recordDay(e, '2027-01-05');
  assert.deepEqual(e, { last: '2027-01-05', days: 1, best: 3 });
  assert.equal(currentStreak(null, '2027-01-05'), 0);
});
