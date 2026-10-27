/**
 * Displaying a `date` column (YYYY-MM-DD) without shifting the day.
 *
 * `new Date("2026-10-27")` parses as UTC midnight, which is the evening of the
 * 26th anywhere west of UTC, so the Log report showed a game logged on the 27th
 * as 10/26/2026. Pinned to Mountain time (where Caliber is built) so the test
 * reproduces the bug on any machine.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { formatCalendarDate } from "@shared/calendarDate";

const originalTz = process.env.TZ;
beforeAll(() => { process.env.TZ = "America/Denver"; });
afterAll(() => { process.env.TZ = originalTz; });

describe("formatCalendarDate", () => {
  it("shows the stored calendar day, not the day before", () => {
    expect(formatCalendarDate("2026-10-27", "en-US")).toBe("10/27/2026");
  });

  it("handles the first of the year without rolling back a year", () => {
    expect(formatCalendarDate("2027-01-01", "en-US")).toBe("1/1/2027");
  });

  it("accepts a full timestamp by using its date part", () => {
    expect(formatCalendarDate("2026-10-27T00:00:00.000Z", "en-US")).toBe("10/27/2026");
  });

  it("returns an empty string for a value it cannot read", () => {
    expect(formatCalendarDate("not a date", "en-US")).toBe("");
    expect(formatCalendarDate(undefined, "en-US")).toBe("");
  });
});
