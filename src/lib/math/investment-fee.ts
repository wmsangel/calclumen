/**
 * Effect of annual fund fees on a portfolio, modelled the way the SEC's
 * Investor Bulletin "Mutual Fund Fees and Expenses" does: each year the
 * portfolio earns the gross return and then the fund's annual operating
 * expenses are taken as a percentage of assets, so the yearly growth factor is
 * (1 + return) × (1 − fee). With $100,000, a 4% return and 20 years this gives
 * about $208,600, $198,200 and $179,300 for fees of 0.25%, 0.50% and 1.00%,
 * which the bulletin rounds to $208,000, $198,000 and $179,000.
 *
 * Contributions are added at the start of each year. Taxes, shareholder fees
 * (sales loads, redemption, exchange, account and purchase fees) and changing
 * returns are not modelled.
 */
export interface FeeRun {
  finalBalance: number;
  /** Balance at the end of each year, index 0 = today. */
  path: number[];
}

export function growWithFee(input: {
  initial: number;
  annualContribution: number;
  returnPct: number;
  feePct: number;
  years: number;
}): FeeRun {
  const { initial, annualContribution, returnPct, feePct, years } = input;
  const factor = (1 + returnPct / 100) * (1 - feePct / 100);
  const path = [initial];
  let b = initial;
  for (let y = 0; y < years; y++) {
    b = (b + annualContribution) * factor;
    path.push(b);
  }
  return { finalBalance: b, path };
}

export interface FeeComparison {
  noFee: FeeRun;
  a: FeeRun;
  b: FeeRun;
  /** What fund A's fees cost versus a fee-free portfolio. */
  costA: number;
  costB: number;
  /** How much more you end up with in the cheaper fund. */
  difference: number;
  contributed: number;
}

export function compareFees(input: {
  initial: number;
  annualContribution: number;
  returnPct: number;
  feeAPct: number;
  feeBPct: number;
  years: number;
}): FeeComparison {
  const base = { initial: input.initial, annualContribution: input.annualContribution, returnPct: input.returnPct, years: input.years };
  const noFee = growWithFee({ ...base, feePct: 0 });
  const a = growWithFee({ ...base, feePct: input.feeAPct });
  const b = growWithFee({ ...base, feePct: input.feeBPct });
  return {
    noFee,
    a,
    b,
    costA: noFee.finalBalance - a.finalBalance,
    costB: noFee.finalBalance - b.finalBalance,
    difference: Math.abs(a.finalBalance - b.finalBalance),
    contributed: input.initial + input.annualContribution * input.years,
  };
}
