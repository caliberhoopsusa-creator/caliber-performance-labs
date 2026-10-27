/**
 * Display a `date` column (YYYY-MM-DD) as the calendar day it stores.
 *
 * `new Date("2026-10-27")` parses as UTC midnight, which is the evening of the
 * 26th anywhere west of UTC, so the Log report showed a game logged on the 27th
 * as 10/26/2026. Building the Date from its parts keeps it local. The reverse
 * direction, a Date to a column value, is `toDateColumn` in shared/age.ts.
 */

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

export function formatCalendarDate(value: unknown, locale?: string): string {
  if (typeof value !== "string") return "";

  const match = CALENDAR_DATE.exec(value);
  if (!match) return "";

  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(locale);
}
