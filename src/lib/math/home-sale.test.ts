import { describe, expect, it } from "vitest";
import { homeSale } from "./home-sale";

const base = {
  salePrice: 450_000, mortgagePayoff: 250_000, otherLiens: 0, commissionPct: 5, closingCostPct: 1.5,
  transferTaxPct: 0.5, repairsAndConcessions: 3_000, purchasePrice: 280_000, improvements: 20_000,
  mainHome: true, joint: false, gainTaxPct: 15,
};

describe("homeSale", () => {
  it("net before tax = price − payoff − commission − closing − transfer − repairs", () => {
    const r = homeSale(base);
    expect(r.commission).toBe(22_500);
    expect(r.closingCosts).toBe(6_750);
    expect(r.transferTax).toBe(2_250);
    expect(r.totalSellingCosts).toBe(34_500);
    expect(r.netBeforeTax).toBe(450_000 - 250_000 - 34_500);
    expect(r.costPct).toBeCloseTo(7.667, 2);
  });
  it("gain below the $250k exclusion owes nothing", () => {
    const r = homeSale(base);
    expect(r.gain).toBe(450_000 - 34_500 - 300_000); // 115,500
    expect(r.taxableGain).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.netAfterTax).toBe(r.netBeforeTax);
  });
  it("gain above the exclusion is taxed at the entered rate; joint doubles the exclusion", () => {
    const hi = { ...base, salePrice: 900_000, purchasePrice: 300_000, improvements: 0 };
    const s = homeSale(hi);
    expect(s.gain).toBeCloseTo(900_000 - s.totalSellingCosts - 300_000, 6);
    expect(s.taxableGain).toBeCloseTo(s.gain - 250_000, 6);
    expect(s.tax).toBeCloseTo(s.taxableGain * 0.15, 6);
    const j = homeSale({ ...hi, joint: true });
    expect(j.taxableGain).toBeCloseTo(s.gain - 500_000, 6);
  });
  it("not a main home: no exclusion", () => {
    const r = homeSale({ ...base, mainHome: false });
    expect(r.exclusion).toBe(0);
    expect(r.taxableGain).toBeCloseTo(115_500, 6);
    expect(r.tax).toBeCloseTo(115_500 * 0.15, 6);
  });
  it("underwater sale gives negative proceeds and no tax", () => {
    const r = homeSale({ ...base, salePrice: 250_000 });
    expect(r.netBeforeTax).toBeLessThan(0);
    expect(r.tax).toBe(0);
  });
});
