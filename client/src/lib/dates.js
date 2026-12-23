import { formatInTimeZone } from 'date-fns-tz';

/**
 * One place for every date/time format on the site.
 *  - Dates: "Wed, 6 Jan 2027"
 *  - Times: "2:30 PM"
 * All functions take an explicit timezone, so the client and the studio can both be shown correctly.
 */
export const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const asDate = (d) => (d instanceof Date ? d : new Date(d));

export const fmtDate = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, 'EEE, d MMM yyyy');
export const fmtLongDate = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, 'EEEE, d MMMM yyyy');
export const fmtTime = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, 'h:mm a');
export const fmtDateTime = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, "EEE, d MMM yyyy 'at' h:mm a");
export const fmtTzName = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, 'zzz');
export const fmtShort = (d, tz = browserTimezone()) => formatInTimeZone(asDate(d), tz, 'd MMM, h:mm a');

/** "New York" from "America/New_York" */
export const cityOfTimezone = (tz = '') => tz.split('/').pop().replace(/_/g, ' ');

let cachedZones;
export function timezoneList() {
  if (cachedZones) return cachedZones;
  try {
    cachedZones = Intl.supportedValuesOf('timeZone');
  } catch {
    cachedZones = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu'];
  }
  if (!cachedZones.includes('UTC')) cachedZones = ['UTC', ...cachedZones];
  return cachedZones;
}

/* ---- chat helpers ---- */
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function chatDayLabel(d) {
  const date = asDate(d);
  const diff = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return formatInTimeZone(date, browserTimezone(), 'EEE, d MMM yyyy');
}

export const chatTime = (d) => fmtTime(d);

export function sameDay(a, b) {
  return startOfDay(asDate(a)) === startOfDay(asDate(b));
}

/** "5 min ago", "2 h ago", or a short date */
export function timeAgo(d) {
  const diff = Date.now() - asDate(d).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'now';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  return formatInTimeZone(asDate(d), browserTimezone(), 'd MMM');
}
