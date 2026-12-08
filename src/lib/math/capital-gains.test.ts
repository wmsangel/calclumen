import { describe, expect, it } from "vitest";
import { capitalGainsTax } from "./capital-gains";

const single = { status: "single" as const, holding: "long" as const };

describe("capital gains tax 2026", () => {
  it("charges 15% on the default example", () => {
    expect(capitalGainsTax({ ...single, gain: 8_000, otherTaxableIncome: 80_000 }).tax).toBe(1_200);
  });
  it("splits a gain across the 0% and 15% bands", () => {
    // 9,450 of the gain fits under $49,450; 10,550 is taxed at 15%
    expect(capitalGainsTax({ ...single, gain: 20_000, otherTaxableIncome: 40_000 }).tax).toBe(1_582.5);
  });
  it("is zero up to the maximum zero rate amount", () => {
    expect(capitalGainsTax({ ...single, gain: 9_450, otherTaxableIncome: 40_000 }).tax).toBe(0);
  });
  it("taxes a short-term gain through the ordinary brackets", () => {
    // 400 at 12% and 7,600 at 22%
    expect(capitalGainsTax({ status: "single", holding: "short", gain: 8_000, otherTaxableIncome: 50_000 }).tax).toBe(1_720);
  });
  it("returns nothing for a loss", () => {
    expect(capitalGainsTax({ ...single, gain: -500, otherTaxableIncome: 80_000 }).tax).toBe(0);
  });
});
