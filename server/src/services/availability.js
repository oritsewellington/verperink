import { Booking } from '../models/Booking.js';
import { BlockedDate } from '../models/BlockedDate.js';
import {
  addDaysToDateStr,
  availableDatesForMonth,
  daysInMonth,
  generateSlots,
  zonedToUtc,
} from './slots.js';

/** Open slots for one studio-local date, using the live database state. */
export async function slotsForDate({ dateStr, durationMinutes, settings, ignoreBookingId, now }) {
  const tz = settings.timezone;
  const from = zonedToUtc(addDaysToDateStr(dateStr, -1), 0, tz);
  const to = zonedToUtc(addDaysToDateStr(dateStr, 2), 0, tz);

  const bookingQuery = { active: true, startAt: { $gte: from, $lt: to } };
  if (ignoreBookingId) bookingQuery._id = { $ne: ignoreBookingId };

  const [bookings, blocked] = await Promise.all([
    Booking.find(bookingQuery).select('startAt endAt').lean(),
    BlockedDate.find({ start: { $lte: dateStr }, end: { $gte: dateStr } }).lean(),
  ]);
  return generateSlots({ dateStr, settings, durationMinutes, bookings, blocked, now });
}

/** Studio-local dates in a month ("YYYY-MM") that still have a free slot. */
export async function datesForMonth({ monthStr, durationMinutes, settings, now }) {
  const tz = settings.timezone;
  const first = `${monthStr}-01`;
  const last = `${monthStr}-${String(daysInMonth(monthStr)).padStart(2, '0')}`;
  const from = zonedToUtc(addDaysToDateStr(first, -1), 0, tz);
  const to = zonedToUtc(addDaysToDateStr(last, 2), 0, tz);

  const [bookings, blocked] = await Promise.all([
    Booking.find({ active: true, startAt: { $gte: from, $lt: to } }).select('startAt endAt').lean(),
    BlockedDate.find({ start: { $lte: last }, end: { $gte: first } }).lean(),
  ]);
  return availableDatesForMonth({ monthStr, settings, durationMinutes, bookings, blocked, now });
}
