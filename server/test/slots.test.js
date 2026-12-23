import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSlots, availableDatesForMonth, weekdayOf, zonedToUtc } from '../src/services/slots.js';

const weekly = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  day,
  enabled: day >= 2 && day <= 6, // Tue-Sat
  start: '10:00',
  end: '18:00',
}));

const settings = {
  timezone: 'America/New_York', // EST = UTC-5 in January
  weekly,
  stepMinutes: 60,
  bufferMinutes: 30,
  minNoticeHours: 48,
  maxAdvanceDays: 120,
  maxPerDay: 2,
};

const now = new Date('2027-01-01T09:00:00Z');
// 2027-01-06 is a Wednesday
const WED = '2027-01-06';

test('weekday helper', () => {
  assert.equal(weekdayOf('2027-01-06'), 3);
  assert.equal(weekdayOf('2027-01-04'), 1);
});

test('studio-local time converts to the right UTC instant', () => {
  // 10:00 in New York (UTC-5) is 15:00Z
  assert.equal(zonedToUtc(WED, 600, 'America/New_York').toISOString(), '2027-01-06T15:00:00.000Z');
});

test('2h service on an open day gets starts that fit before closing', () => {
  const slots = generateSlots({ dateStr: WED, settings, durationMinutes: 120, now });
  assert.equal(slots[0].startAt, '2027-01-06T15:00:00.000Z'); // 10:00 New York
  assert.equal(slots.at(-1).startAt, '2027-01-06T21:00:00.000Z'); // 16:00 New York, ends 18:00
  assert.equal(slots.length, 7);
});

test('closed weekdays have no slots', () => {
  assert.deepEqual(generateSlots({ dateStr: '2027-01-04', settings, durationMinutes: 60, now }), []); // Monday
});

test('blocked dates have no slots', () => {
  const slots = generateSlots({
    dateStr: WED,
    settings,
    durationMinutes: 60,
    blocked: [{ start: '2027-01-05', end: '2027-01-08' }],
    now,
  });
  assert.equal(slots.length, 0);
});

test('minimum notice hides slots that are too soon', () => {
  // now = Jan 5 12:00Z; with 48h notice the earliest start is Jan 7 12:00Z, so the first slot is 10:00 New York (15:00Z)
  const n = new Date('2027-01-05T12:00:00Z');
  const slots = generateSlots({ dateStr: '2027-01-07', settings, durationMinutes: 60, now: n });
  assert.equal(slots[0].startAt, '2027-01-07T15:00:00.000Z');
});

test('past dates and dates beyond the advance window are empty', () => {
  assert.equal(generateSlots({ dateStr: '2026-12-29', settings, durationMinutes: 60, now }).length, 0);
  assert.equal(generateSlots({ dateStr: '2027-09-01', settings, durationMinutes: 60, now }).length, 0);
});

test('an existing booking removes overlapping slots including the buffer', () => {
  const bookings = [{ startAt: '2027-01-06T17:00:00.000Z', endAt: '2027-01-06T19:00:00.000Z' }]; // 12:00-14:00 New York
  const slots = generateSlots({ dateStr: WED, settings, durationMinutes: 60, bookings, now }).map((s) => s.startAt);
  // 10:00 (15Z) ends 16Z, buffer to 16:30Z, booking starts 17Z -> ok
  assert.ok(slots.includes('2027-01-06T15:00:00.000Z'));
  // 11:00 New York (16Z) ends 11Z, +30min buffer overlaps the booking -> removed
  assert.ok(!slots.includes('2027-01-06T16:00:00.000Z'));
  // inside and right after the booking are removed (19Z + 30min buffer)
  assert.ok(!slots.includes('2027-01-06T17:00:00.000Z'));
  assert.ok(!slots.includes('2027-01-06T18:00:00.000Z'));
  assert.ok(!slots.includes('2027-01-06T19:00:00.000Z'));
  // 15:00 New York (20Z) is clear
  assert.ok(slots.includes('2027-01-06T20:00:00.000Z'));
});

test('daily cap closes the day', () => {
  const bookings = [
    { startAt: '2027-01-06T15:00:00.000Z', endAt: '2027-01-06T16:00:00.000Z' },
    { startAt: '2027-01-06T19:00:00.000Z', endAt: '2027-01-06T20:00:00.000Z' },
  ];
  assert.equal(generateSlots({ dateStr: WED, settings, durationMinutes: 60, bookings, now }).length, 0);
});

test('month view lists only days with open slots', () => {
  const dates = availableDatesForMonth({ monthStr: '2027-01', settings, durationMinutes: 60, bookings: [], blocked: [], now });
  assert.ok(dates.includes('2027-01-06'));
  assert.ok(!dates.includes('2027-01-04')); // Monday
  assert.ok(!dates.includes('2027-01-02')); // inside 48h notice window / Saturday before notice cut-off
});
