import { describe, expect, it } from "vitest";
import { coastFire, roundDollars } from "@/lib/math/coast-fire";

describe("coastFire", () => {
  // Hand-worked default: age 30 → 60, spending 40_000, SWR 4%, r = 5%.
  // FIRE = 40_000 / 0.04 = 1_000_000.
  // Coast = 1_000_000 / 1.05^30 ≈ 231_377.45 → round 231_377.
  const defaults = {
    currentAge: 30,
    retirementAge: 60,
    annualSpending: 40_000,
    swrPct: 4,
    realReturnPct: 5,
    currentSavings: 50_000,
    annualContribution: 0,
  };

  it("computes FIRE and coast number for the page defaults", () => {
    const r = coastFire(defaults);
    expect(r.fireNumber).toBe(1_000_000);
    expect(r.yearsToRetirement).toBe(30);
    expect(roundDollars(r.coastNumber)).toBe(231_377);
    // Exact check against the closed-form value used in the intro.
    expect(r.coastNumber).toBeCloseTo(1_000_000 / Math.pow(1.05, 30), 6);
  });

  it("flags coast achieved when savings cover the coast number", () => {
    const r = coastFire({ ...defaults, currentSavings: 250_000 });
    expect(r.coastAchieved).toBe(true);
    expect(r.yearsUntilCoast).toBe(0);
  });

  it("flags not yet coasting when savings are below the coast number", () => {
    const r = coastFire(defaults);
    expect(r.coastAchieved).toBe(false);
    expect(r.coastNumber).toBeGreaterThan(defaults.currentSavings);
  });

  it("projects retirement balance with no further contributions", () => {
    // 50_000 × 1.05^30 ≈ 216_097.12
    const r = coastFire(defaults);
    expect(r.projectedAtRetirement).toBeCloseTo(50_000 * Math.pow(1.05, 30), 6);
    expect(r.shortfallOrSurplus).toBeCloseTo(r.projectedAtRetirement - 1_000_000, 6);
    expect(r.shortfallOrSurplus).toBeLessThan(0);
  });

  it("solves years until coast month-by-month with contributions", () => {
    // From 0 with $20k/yr at 5% real toward coast ≈ 231_377.
    // Hand check: at 0% return would take 231_377/20_000 ≈ 11.57 years;
    // with growth it is a bit faster — expect between 9 and 11 years.
    const r = coastFire({
      ...defaults,
      currentSavings: 0,
      annualContribution: 20_000,
    });
    expect(r.yearsUntilCoast).not.toBeNull();
    expect(r.yearsUntilCoast!).toBeGreaterThan(9);
    expect(r.yearsUntilCoast!).toBeLessThan(11);
  });

  it("returns null yearsUntilCoast when contributions never catch the target", () => {
    const r = coastFire({
      ...defaults,
      currentSavings: 0,
      annualContribution: 0,
      realReturnPct: 0,
    });
    // Coast number = FIRE (r=0, n=30) = 1_000_000; never grows → null.
    expect(r.coastNumber).toBe(1_000_000);
    expect(r.yearsUntilCoast).toBeNull();
  });

  it("builds a year-by-year schedule from current age to retirement", () => {
    const r = coastFire(defaults);
    expect(r.schedule).toHaveLength(31); // ages 30..60 inclusive
    expect(r.schedule[0]).toMatchObject({
      age: 30,
      balanceNoContributions: 50_000,
      fireNumber: 1_000_000,
    });
    expect(r.schedule[30].age).toBe(60);
    expect(r.schedule[30].balanceNoContributions).toBeCloseTo(
      50_000 * Math.pow(1.05, 30),
      6,
    );
  });

  it("lists coast numbers at ages 25/30/35/40/45/50 for the same spending", () => {
    const r = coastFire(defaults);
    expect(r.coastByAge.map((row) => row.age)).toEqual([25, 30, 35, 40, 45, 50]);
    // At age 30 with retire@60: same as coastNumber.
    expect(r.coastByAge[1].coastNumber).toBeCloseTo(r.coastNumber, 6);
    // Younger age → smaller coast number (more compounding years).
    expect(r.coastByAge[0].coastNumber).toBeLessThan(r.coastByAge[1].coastNumber);
    // Age 25, 35 years: 1_000_000 / 1.05^35
    expect(r.coastByAge[0].coastNumber).toBeCloseTo(1_000_000 / Math.pow(1.05, 35), 6);
  });

  it("handles retirement age equal to current age", () => {
    const r = coastFire({ ...defaults, currentAge: 60, retirementAge: 60, currentSavings: 900_000 });
    expect(r.yearsToRetirement).toBe(0);
    expect(r.coastNumber).toBe(1_000_000);
    expect(r.projectedAtRetirement).toBe(900_000);
    expect(r.coastAchieved).toBe(false);
  });
});
