export type Sex = "male" | "female";

// Widmark distribution ratio (fraction of body that is water-equivalent).
export const R: Record<Sex, number> = { male: 0.68, female: 0.55 };
// Average alcohol elimination rate, % BAC per hour.
export const ELIM = 0.015;
// Grams of pure alcohol in one US standard drink.
export const GRAMS_PER_DRINK = 14;
// Most US states' per-se driving limit (BAC %); Utah uses 0.05 (CDC).
export const LEGAL = 0.08;
export const LEGAL_UTAH = 0.05;
// Measured elimination range, % BAC per hour (Mozayani/NIST citing Jones 2010).
export const ELIM_FAST = 0.035;
export const ELIM_SLOW = 0.009;

const LB_PER_KG = 2.2046226;

export function weightKgFromInput(units: "kg" | "lb", weight: number): number {
  return units === "kg" ? weight : weight / LB_PER_KG;
}

/** Widmark BAC (%) plus hours until sober and until the US 0.08% limit. */
export function estimateBac(sex: Sex, weightKg: number, drinks: number, hours: number) {
  const grams = drinks * GRAMS_PER_DRINK;
  const peak = (grams / (weightKg * 1000 * R[sex])) * 100; // % before elimination
  const bac = Math.max(0, peak - ELIM * hours);
  const toSober = bac / ELIM;
  const toLegal = bac > LEGAL ? (bac - LEGAL) / ELIM : 0;
  return { peak, bac, toSober, toLegal };
}

/** Hours until BAC 0 at the fastest and slowest measured elimination rates. */
export function soberRange(bac: number) {
  return { fastest: bac / ELIM_FAST, slowest: bac / ELIM_SLOW };
}
