import { fromZonedTime, formatInTimeZone } from 'date-fns-tz';

/**
 * Availability engine. Pure functions only (no database), so it is easy to test.
 *
 * Everything is calculated in the STUDIO timezone (settings.timezone). Slots are returned
 * as UTC instants; each visitor's browser then shows them in their own timezone.
 */

const MIN = 60 * 1000;

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** "2027-01-05" + 600 (minutes from midnight) in `tz`  ->  UTC Date */
export function zonedToUtc(dateStr, minutes, tz) {
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return fromZonedTime(`${dateStr}T${hh}:${mm}:00`, tz);
}

/** 0 = Sunday ... 6 = Saturday for a calendar date string (timezone independent). */
export function weekdayOf(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export const dateInTz = (date, tz) => formatInTimeZone(date, tz, 'yyyy-MM-dd');

export function addDaysToDateStr(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function daysInMonth(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export const isBlocked = (dateStr, blocked = []) =>
  blocked.some((b) => dateStr >= b.start && dateStr <= b.end);

/**
 * @param {object} p
 * @param {string} p.dateStr            studio-local calendar date "YYYY-MM-DD"
 * @param {object} p.settings           { timezone, weekly[], stepMinutes, bufferMinutes, minNoticeHours, maxAdvanceDays, maxPerDay }
 * @param {number} p.durationMinutes    length of the chosen service
 * @param {Array}  p.bookings           active bookings: { startAt, endAt } (Date or ISO string)
 * @param {Array}  p.blocked            blocked ranges: { start, end } (YYYY-MM-DD)
 * @param {Date}   [p.now]
 * @returns {Array<{startAt: string, endAt: string}>} ISO UTC strings, ascending
 */
export function generateSlots({ dateStr, settings, durationMinutes, bookings = [], blocked = [], now = new Date() }) {
  const tz = settings.timezone;
  const config = settings.weekly.find((d) => d.day === weekdayOf(dateStr));
  if (!config || !config.enabled) return [];
  if (isBlocked(dateStr, blocked)) return [];

  // Booking window: not too soon, not too far ahead
  const today = dateInTz(now, tz);
  const lastBookable = addDaysToDateStr(today, settings.maxAdvanceDays);
  if (dateStr < today || dateStr > lastBookable) return [];

  const existing = bookings.map((b) => ({
    start: new Date(b.startAt).getTime(),
    end: new Date(b.endAt).getTime(),
  }));

  // Daily cap
  const bookedToday = existing.filter((b) => dateInTz(new Date(b.start), tz) === dateStr).length;
  if (bookedToday >= settings.maxPerDay) return [];

  const buffer = settings.bufferMinutes * MIN;
  const earliest = now.getTime() + settings.minNoticeHours * 60 * MIN;
  const open = toMinutes(config.start);
  const close = toMinutes(config.end);
  const slots = [];

  for (let t = open; t + durationMinutes <= close; t += settings.stepMinutes) {
    const start = zonedToUtc(dateStr, t, tz).getTime();
    const end = start + durationMinutes * MIN;
    if (start < earliest) continue;

    // Overlap check, including the rest/cleanup buffer around every existing booking
    const clash = existing.some((b) => start < b.end + buffer && end + buffer > b.start);
    if (clash) continue;

    slots.push({ startAt: new Date(start).toISOString(), endAt: new Date(end).toISOString() });
  }
  return slots;
}

/** Which dates in a month ("YYYY-MM") have at least one open slot. */
export function availableDatesForMonth({ monthStr, settings, durationMinutes, bookings, blocked, now = new Date() }) {
  const total = daysInMonth(monthStr);
  const dates = [];
  for (let d = 1; d <= total; d += 1) {
    const dateStr = `${monthStr}-${String(d).padStart(2, '0')}`;
    if (generateSlots({ dateStr, settings, durationMinutes, bookings, blocked, now }).length) dates.push(dateStr);
  }
  return dates;
}
