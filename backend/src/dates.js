// Calendar dates are handled as "YYYY-MM-DD" strings and compared in UTC, so
// time zones and clock changes can never move an exam to a different day.
const DAY_MS = 86_400_000;

const toUtc = (isoDate) => Date.parse(`${isoDate}T00:00:00Z`);

export function todayIso(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Whole days from one date to another; negative when `to` is earlier. */
export function daysBetween(from, to) {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

export function addDays(isoDate, days) {
  return new Date(toUtc(isoDate) + days * DAY_MS).toISOString().slice(0, 10);
}

/** "2027-01-15" -> "15 January 2027" */
export function formatDate(isoDate) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(toUtc(isoDate));
}
