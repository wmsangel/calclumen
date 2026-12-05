/** Minimal RFC 5545 calendar builder for all-day deadline events with reminders. */
export interface IcsEvent {
  uid: string;
  /** YYYY-MM-DD (all-day) */
  date: string;
  summary: string;
  description?: string;
  /** reminder days before the date, e.g. [14, 3] */
  remindDays?: number[];
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

function fold(line: string): string {
  // Lines longer than 75 octets must be folded (CRLF + space).
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

const compact = (d: string) => d.replace(/-/g, "");

function nextDay(d: string): string {
  const t = new Date(`${d}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}

export function buildIcs(events: IcsEvent[], calName: string, stamp = new Date()): string {
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines: string[] = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CalcLumen//Tax deadlines//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(calName)}`];
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${e.uid}@calclumen.com`, `DTSTAMP:${dtstamp}`, `DTSTART;VALUE=DATE:${compact(e.date)}`, `DTEND;VALUE=DATE:${compact(nextDay(e.date))}`, `SUMMARY:${esc(e.summary)}`);
    if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
    for (const d of e.remindDays ?? []) {
      lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.summary)}`, `TRIGGER:-P${d}D`, "END:VALARM");
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Estimated-tax (1040-ES) due dates after a given year-end; weekend/holiday shifts applied. */
export const ESTIMATED_TAX_DEADLINES = [
  { date: "2027-01-15", label: "Q4 2026 estimated tax payment" },
  { date: "2027-04-15", label: "Q1 2027 estimated tax payment (and 2026 return due)" },
  { date: "2027-06-15", label: "Q2 2027 estimated tax payment" },
  { date: "2027-09-15", label: "Q3 2027 estimated tax payment" },
  // Jan 15, 2028 is a Saturday and Monday Jan 17 is Martin Luther King Jr. Day → Tuesday Jan 18.
  { date: "2028-01-18", label: "Q4 2027 estimated tax payment" },
] as const;
