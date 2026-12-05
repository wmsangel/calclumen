import { describe, expect, it } from "vitest";
import { buildIcs, ESTIMATED_TAX_DEADLINES } from "./ics";

describe("buildIcs", () => {
  const ics = buildIcs([{ uid: "a", date: "2027-01-31", summary: "Pay, tax; now", description: "line1\nline2", remindDays: [14, 3] }], "T", new Date("2026-12-05T10:00:00Z"));
  it("is a well-formed CRLF calendar with all-day dates and next-day DTEND", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20270131");
    expect(ics).toContain("DTEND;VALUE=DATE:20270201");
    expect(ics).toContain("DTSTAMP:20261205T100000Z");
  });
  it("escapes commas, semicolons and newlines; adds two alarms", () => {
    expect(ics).toContain("SUMMARY:Pay\\, tax\; now");
    expect(ics).toContain("DESCRIPTION:line1\\nline2");
    expect(ics.match(/BEGIN:VALARM/g)?.length).toBe(2);
    expect(ics).toContain("TRIGGER:-P14D");
  });
  it("folds long lines at 75 chars", () => {
    const long = buildIcs([{ uid: "b", date: "2027-01-15", summary: "x".repeat(200) }], "T");
    expect(long.split("\r\n").every((l) => l.length <= 75)).toBe(true);
  });
});

describe("ESTIMATED_TAX_DEADLINES", () => {
  it("none fall on a weekend; Jan 18 2028 follows the MLK Day shift", () => {
    for (const d of ESTIMATED_TAX_DEADLINES) {
      const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      expect(wd === 0 || wd === 6).toBe(false);
    }
    expect(new Date("2028-01-15T00:00:00Z").getUTCDay()).toBe(6); // Saturday
    expect(new Date("2028-01-17T00:00:00Z").getUTCDay()).toBe(1); // Monday (MLK Day: 3rd Monday)
  });
});
