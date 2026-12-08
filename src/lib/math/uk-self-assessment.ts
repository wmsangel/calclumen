/**
 * UK Self Assessment estimate for a sole trader in England, Wales or Northern
 * Ireland, tax year 2026 to 2027, with payments on account.
 *
 * Sources (read 2026-12-08):
 *  - gov.uk/income-tax-rates: Personal Allowance £12,570, 20% / 40% / 45%,
 *    allowance reduced £1 for every £2 above £100,000.
 *  - gov.uk/self-employed-national-insurance-rates: Class 4 6% on profits over
 *    £12,570 up to £50,270, 2% above; no Class 2 payable at £7,105 or more.
 *  - gov.uk/understand-self-assessment-bill/payments-on-account: each payment is
 *    half of the previous year's bill (including Class 4); not required if that
 *    bill was under £1,000 or more than 80% was collected outside Self
 *    Assessment; capital gains and student loans go in the balancing payment.
 *
 * Not modelled: Scotland, savings and dividend income, capital gains, student
 * loans, pension or Gift Aid relief, Marriage Allowance, High Income Child
 * Benefit Charge, losses and the NIC annual maximum.
 */
export const UK_TAX_YEAR = "2026/27";
export const PERSONAL_ALLOWANCE = 12_570;
export const ALLOWANCE_TAPER_START = 100_000;
export const BASIC_BAND = 37_700; // £12,571 to £50,270 with the standard allowance
export const ADDITIONAL_RATE_THRESHOLD = 125_140;
export const CLASS4_LOWER = 12_570;
export const CLASS4_UPPER = 50_270;
export const CLASS4_MAIN_RATE = 0.06;
export const CLASS4_UPPER_RATE = 0.02;
export const POA_MIN_BILL = 1_000;
export const POA_SOURCE_SHARE = 0.8;

export interface UkSelfAssessmentInput {
  /** Taxable trading profit for the year. */
  profit: number;
  /** Pay from employment taxed under PAYE in the same year. */
  employment: number;
  /** Income Tax already deducted at source (PAYE). */
  taxAtSource: number;
  /** Last year's (2025/26) Self Assessment bill that payments on account are based on. */
  previousBill: number;
}

export interface UkSelfAssessmentResult {
  personalAllowance: number;
  taxableIncome: number;
  incomeTax: number;
  class4: number;
  totalLiability: number;
  /** Liability minus tax already deducted at source; negative means a refund. */
  bill: number;
  /** Each payment on account made towards this year, from last year's bill. */
  currentPoaEach: number;
  /** Balancing payment for this year; negative means HMRC owes you. */
  balancing: number;
  /** Whether payments on account apply for next year. */
  nextPoaRequired: boolean;
  nextPoaReason: "required" | "under-1000" | "collected-at-source";
  nextPoaEach: number;
  /** 31 January 2028: balancing payment plus the first payment on account. */
  january2028: number;
  /** 31 July 2028: the second payment on account. */
  july2028: number;
  /** Lower amount per payment you could ask for with SA303, or null. */
  reducedPoaEach: number | null;
}

const money = (n: number) => Math.round(n * 100) / 100;
const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function personalAllowance(income: number): number {
  const over = Math.max(0, income - ALLOWANCE_TAPER_START);
  return Math.max(0, PERSONAL_ALLOWANCE - Math.floor(over / 2));
}

export function ukIncomeTax(income: number): number {
  const taxable = Math.max(0, income - personalAllowance(income));
  const basic = Math.min(taxable, BASIC_BAND);
  const higher = Math.max(0, Math.min(taxable, ADDITIONAL_RATE_THRESHOLD) - BASIC_BAND);
  const additional = Math.max(0, taxable - ADDITIONAL_RATE_THRESHOLD);
  return money(basic * 0.2 + higher * 0.4 + additional * 0.45);
}

export function class4Nic(profit: number): number {
  const main = Math.max(0, Math.min(profit, CLASS4_UPPER) - CLASS4_LOWER);
  const upper = Math.max(0, profit - CLASS4_UPPER);
  return money(main * CLASS4_MAIN_RATE + upper * CLASS4_UPPER_RATE);
}

export function ukSelfAssessment(input: UkSelfAssessmentInput): UkSelfAssessmentResult {
  const profit = positive(input.profit);
  const employment = positive(input.employment);
  const taxAtSource = positive(input.taxAtSource);
  const previousBill = positive(input.previousBill);

  const income = profit + employment;
  const allowance = personalAllowance(income);
  const incomeTax = ukIncomeTax(income);
  const class4 = class4Nic(profit);
  const totalLiability = money(incomeTax + class4);
  const bill = money(totalLiability - taxAtSource);

  const currentPoaEach = previousBill >= POA_MIN_BILL ? money(previousBill / 2) : 0;
  const balancing = money(bill - currentPoaEach * 2);

  let nextPoaReason: UkSelfAssessmentResult["nextPoaReason"] = "required";
  if (bill < POA_MIN_BILL) nextPoaReason = "under-1000";
  else if (taxAtSource > totalLiability * POA_SOURCE_SHARE) nextPoaReason = "collected-at-source";
  const nextPoaRequired = nextPoaReason === "required";
  const nextPoaEach = nextPoaRequired ? money(bill / 2) : 0;

  const reducedPoaEach =
    currentPoaEach > 0 && bill < previousBill ? money(Math.max(0, bill) / 2) : null;

  return {
    personalAllowance: allowance,
    taxableIncome: Math.max(0, income - allowance),
    incomeTax,
    class4,
    totalLiability,
    bill,
    currentPoaEach,
    balancing,
    nextPoaRequired,
    nextPoaReason,
    nextPoaEach,
    january2028: money(balancing + nextPoaEach),
    july2028: nextPoaEach,
    reducedPoaEach,
  };
}
