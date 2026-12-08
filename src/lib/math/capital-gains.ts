/**
 * US federal tax on a capital gain, tax year 2026.
 * Source: IRS Rev. Proc. 2025-32 (rate tables 1–3 and "Maximum Capital Gains
 * Rate"). The gain sits on top of other taxable income, so it can span bands.
 * Not modelled: 3.8% net investment income tax, 25%/28% special rates, married
 * filing separately, and deductions left unused by other income.
 */
export type GainStatus = "single" | "mfj" | "hoh";

/** [upper bound of the band, rate] */
export const LTCG_2026: Record<GainStatus, [number, number][]> = {
  single: [[49_450, 0], [545_500, 0.15], [Infinity, 0.2]],
  mfj: [[98_900, 0], [613_700, 0.15], [Infinity, 0.2]],
  hoh: [[66_200, 0], [579_600, 0.15], [Infinity, 0.2]],
};

export const ORDINARY_2026: Record<GainStatus, [number, number][]> = {
  single: [[12_400, 0.1], [50_400, 0.12], [105_700, 0.22], [201_775, 0.24], [256_225, 0.32], [640_600, 0.35], [Infinity, 0.37]],
  mfj: [[24_800, 0.1], [100_800, 0.12], [211_400, 0.22], [403_550, 0.24], [512_450, 0.32], [768_700, 0.35], [Infinity, 0.37]],
  hoh: [[17_700, 0.1], [67_450, 0.12], [105_700, 0.22], [201_750, 0.24], [256_200, 0.32], [640_600, 0.35], [Infinity, 0.37]],
};

function taxBetween(table: [number, number][], from: number, to: number): number {
  let tax = 0;
  let floor = 0;
  for (const [ceiling, rate] of table) {
    tax += Math.max(0, Math.min(to, ceiling) - Math.max(from, floor)) * rate;
    floor = ceiling;
  }
  return tax;
}

export function capitalGainsTax(input: {
  gain: number;
  otherTaxableIncome: number;
  holding: "long" | "short";
  status: GainStatus;
}): { tax: number; averageRate: number } {
  const gain = Math.max(0, input.gain);
  const income = Math.max(0, input.otherTaxableIncome);
  const table = (input.holding === "long" ? LTCG_2026 : ORDINARY_2026)[input.status];
  const tax = Math.round(taxBetween(table, income, income + gain) * 100) / 100;
  return { tax, averageRate: gain > 0 ? tax / gain : 0 };
}
