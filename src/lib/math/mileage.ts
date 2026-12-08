/**
 * IRS standard mileage rates, dollars per mile.
 * Source: irs.gov/tax-professionals/standard-mileage-rates (page last reviewed
 * 28 July 2026). The 2026 rate changed on 1 July; "medical" also covers moving
 * for members of the military.
 */
export type MileagePurpose = "business" | "medical" | "charity";
export type MileagePeriod = "2026-h2" | "2026-h1" | "2025";

export const MILEAGE_RATES: Record<MileagePeriod, Record<MileagePurpose, number>> = {
  "2026-h2": { business: 0.76, medical: 0.235, charity: 0.14 },
  "2026-h1": { business: 0.725, medical: 0.205, charity: 0.14 },
  "2025": { business: 0.7, medical: 0.21, charity: 0.14 },
};

export const MILEAGE_PERIOD_LABEL: Record<MileagePeriod, string> = {
  "2026-h2": "1 July – 31 December 2026",
  "2026-h1": "1 January – 30 June 2026",
  "2025": "2025",
};
