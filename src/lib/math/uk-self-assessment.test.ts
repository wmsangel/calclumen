import { describe, expect, it } from "vitest";
import { class4Nic, personalAllowance, ukIncomeTax, ukSelfAssessment } from "./uk-self-assessment";

const base = { profit: 40_000, employment: 0, taxAtSource: 0, previousBill: 6_000 };

describe("UK Income Tax and Class 4, 2026/27", () => {
  it("charges nothing up to the Personal Allowance", () => {
    expect(ukIncomeTax(12_570)).toBe(0);
    expect(class4Nic(12_570)).toBe(0);
  });
  it("moves to 40% above £50,270", () => {
    expect(ukIncomeTax(50_270)).toBe(7_540);
    expect(ukIncomeTax(50_370)).toBe(7_580);
  });
  it("tapers the allowance between £100,000 and £125,140", () => {
    expect(personalAllowance(100_000)).toBe(12_570);
    expect(personalAllowance(110_000)).toBe(7_570);
    expect(personalAllowance(125_140)).toBe(0);
  });
  it("applies 45% above £125,140", () => {
    // 37,700 × 20% + (125,140 − 37,700) × 40% + 24,860 × 45%
    expect(ukIncomeTax(150_000)).toBe(53_703);
  });
  it("charges Class 4 at 6% then 2%", () => {
    expect(class4Nic(50_270)).toBe(2_262);
    expect(class4Nic(60_270)).toBe(2_462);
  });
});

describe("payments on account", () => {
  it("worked example on the page: £40,000 profit, £6,000 last year", () => {
    const r = ukSelfAssessment(base);
    expect(r.incomeTax).toBe(5_486);
    expect(r.class4).toBe(1_645.8);
    expect(r.bill).toBe(7_131.8);
    expect(r.currentPoaEach).toBe(3_000);
    expect(r.balancing).toBe(1_131.8);
    expect(r.nextPoaEach).toBe(3_565.9);
    expect(r.january2028).toBe(4_697.7);
    expect(r.july2028).toBe(3_565.9);
    expect(r.reducedPoaEach).toBeNull();
  });
  it("first year: the whole bill plus half again falls due in January", () => {
    const r = ukSelfAssessment({ ...base, previousBill: 0 });
    expect(r.currentPoaEach).toBe(0);
    expect(r.january2028).toBe(10_697.7);
  });
  it("makes each payment half of last year's bill", () => {
    // gov.uk: "Each payment is half of the tax you owed last year."
    const previousBill = 1_800;
    const r = ukSelfAssessment({ ...base, previousBill });
    expect(r.currentPoaEach).toBe(900);
  });
  it("is not required when the bill is under £1,000", () => {
    const r = ukSelfAssessment({ ...base, profit: 15_000, previousBill: 0 });
    expect(r.bill).toBeLessThan(1_000);
    expect(r.nextPoaReason).toBe("under-1000");
    expect(r.january2028).toBe(r.bill);
    expect(r.july2028).toBe(0);
  });
  it("is not required when over 80% was collected at source", () => {
    const r = ukSelfAssessment({ profit: 5_000, employment: 60_000, taxAtSource: 11_500, previousBill: 0 });
    expect(r.nextPoaReason).toBe("collected-at-source");
  });
  it("suggests a reduced amount when this year is lower than last year", () => {
    const r = ukSelfAssessment({ ...base, previousBill: 10_000 });
    expect(r.reducedPoaEach).toBe(3_565.9);
    expect(r.balancing).toBe(-2_868.2);
  });
  it("treats blank or negative inputs as zero", () => {
    const r = ukSelfAssessment({ profit: NaN, employment: -5, taxAtSource: NaN, previousBill: NaN });
    expect(r.totalLiability).toBe(0);
    expect(r.january2028).toBe(0);
  });
});
