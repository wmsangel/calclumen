// IRS late-filing, late-payment penalties and interest for individual (Form 1040) returns.
// Sources: irs.gov/payments/failure-to-file-penalty, /failure-to-pay-penalty and
// /quarterly-interest-rates (all read 2026-12-15).

export const FTF_MONTHLY = 0.05;
export const FTF_MAX_MONTHS = 5;
export const FTP_MONTHLY = 0.005;
export const FTP_CAP = 0.25;

/** Minimum failure-to-file penalty by the year of the return due date (without extension), >60 days late. */
export const MIN_PENALTY: Record<number, number> = {
  2023: 450,
  2024: 485,
  2025: 510,
  2026: 525,
  2027: 525, // "after 12/31/2025"
};

/** Underpayment interest rate, % a year, by year and quarter (Q1..Q4). */
export const RATES: Record<number, [number, number, number, number]> = {
  2023: [7, 7, 7, 8],
  2024: [8, 8, 8, 8],
  2025: [7, 7, 7, 7],
  2026: [7, 6, 7, 7],
};
export const LAST_RATE_DAY = "2026-12-31";

const DAY = 86_400_000;
const parse = (iso: string): number | null => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return new Date(t).getUTCDate() === +m[3] ? t : null;
};

/** Same day `n` months later, clamped to the end of the month. */
export function addMonths(t: number, n: number): number {
  const d = new Date(t);
  const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate();
  return first + (Math.min(d.getUTCDate(), last) - 1) * DAY;
}

/** Months late, counting any part of a month as a full month. */
export function monthsLate(due: number, done: number): number {
  let m = 0;
  while (addMonths(due, m) < done) m++;
  return m;
}

export function interestOn(amount: number, from: number, to: number): number {
  const end = Math.min(to, parse(LAST_RATE_DAY)!);
  let bal = amount;
  for (let t = from + DAY; t <= end; t += DAY) {
    const d = new Date(t);
    const y = d.getUTCFullYear();
    const rate = RATES[y]?.[Math.floor(d.getUTCMonth() / 3)];
    if (rate === undefined) return NaN;
    const days = y % 4 === 0 ? 366 : 365;
    bal *= 1 + rate / 100 / days;
  }
  return bal - amount;
}

export interface PenaltyInput {
  unpaidTax: number;
  /** Original due date of the return and the payment (no extension). */
  payDue: string;
  /** Filing deadline: the same date, or the extended date if you filed an extension. */
  fileDue: string;
  filed: string;
  paid: string;
}

export interface PenaltyResult {
  filingMonths: number;
  paymentMonths: number;
  failureToFile: number;
  failureToPay: number;
  minimumApplied: boolean;
  interest: number; // NaN if the dates fall outside the published rates
  interestThrough: string; // last day interest was counted
  total: number; // tax + penalties + interest (interest left out when NaN)
}

export function irsPenalty(i: PenaltyInput): PenaltyResult | null {
  const payDue = parse(i.payDue);
  const fileDue = parse(i.fileDue);
  const filed = parse(i.filed);
  const paid = parse(i.paid);
  const tax = i.unpaidTax;
  if (payDue === null || fileDue === null || filed === null || paid === null) return null;
  if (!Number.isFinite(tax) || tax < 0 || fileDue < payDue) return null;
  const minForYear = MIN_PENALTY[new Date(payDue).getUTCFullYear()];
  if (minForYear === undefined) return null;

  const paymentMonths = monthsLate(payDue, paid);
  const filingMonths = monthsLate(fileDue, filed);

  let ftf = 0;
  for (let k = 1; k <= Math.min(filingMonths, FTF_MAX_MONTHS); k++) {
    const alsoLatePaying = paid > addMonths(fileDue, k - 1);
    ftf += tax * (FTF_MONTHLY - (alsoLatePaying ? FTP_MONTHLY : 0));
  }
  let minimumApplied = false;
  if ((filed - fileDue) / DAY > 60) {
    const floor = Math.min(minForYear, tax);
    if (floor > ftf) {
      ftf = floor;
      minimumApplied = true;
    }
  }
  const ftp = tax * Math.min(FTP_CAP, FTP_MONTHLY * paymentMonths);
  const interest = paid > payDue ? interestOn(tax, payDue, paid) : 0;
  const through = new Date(Math.min(paid, parse(LAST_RATE_DAY)!)).toISOString().slice(0, 10);
  return {
    filingMonths,
    paymentMonths,
    failureToFile: ftf,
    failureToPay: ftp,
    minimumApplied,
    interest,
    interestThrough: through,
    total: tax + ftf + ftp + (Number.isFinite(interest) ? interest : 0),
  };
}
