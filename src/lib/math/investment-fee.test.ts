import { describe, expect, it } from "vitest";
import { compareFees, growWithFee } from "./investment-fee";

const sec = { initial: 100_000, annualContribution: 0, returnPct: 4, years: 20 };

describe("investment fee drag (SEC Investor Bulletin example)", () => {
  // The bulletin: $100,000, 4% return, 20 years → about $208,000 / $198,000 / $179,000.
  it.each([
    [0.25, 208_000],
    [0.5, 198_000],
    [1.0, 179_000],
  ])("fee %s%% lands within $1,000 of the SEC figure", (feePct, sec$) => {
    const r = growWithFee({ ...sec, feePct });
    expect(Math.abs(r.finalBalance - sec$)).toBeLessThan(1_000);
  });
  it("hand-worked: 1.00% fee is 1.04 × 0.99 = 1.0296 a year", () => {
    expect(growWithFee({ ...sec, feePct: 1 }).finalBalance).toBeCloseTo(100_000 * Math.pow(1.0296, 20), 6);
  });
  it("the bulletin's gaps: about $10,000 (0.50% vs 0.25%) and nearly $30,000 (1.00% vs 0.25%)", () => {
    const c = compareFees({ ...sec, feeAPct: 0.25, feeBPct: 0.5 });
    expect(c.difference).toBeGreaterThan(9_500);
    expect(c.difference).toBeLessThan(11_000);
    const d = compareFees({ ...sec, feeAPct: 0.25, feeBPct: 1 });
    expect(d.difference).toBeGreaterThan(29_000);
    expect(d.difference).toBeLessThan(30_000);
  });
  it("zero fee equals plain compounding and contributions are added at the start of the year", () => {
    const r = growWithFee({ initial: 0, annualContribution: 1_000, returnPct: 10, feePct: 0, years: 2 });
    expect(r.finalBalance).toBeCloseTo((1_000 * 1.1 + 1_000) * 1.1, 6);
    expect(r.path).toHaveLength(3);
  });
  it("reports total contributions", () => {
    expect(compareFees({ ...sec, annualContribution: 5_000, feeAPct: 0.1, feeBPct: 1 }).contributed).toBe(200_000);
  });
});
