import { describe, expect, it } from "vitest";
import { addMonths, irsPenalty, monthsLate } from "@/lib/math/irs-penalty";

const d = (s: string) => Date.parse(s + "T00:00:00Z");
const base = { unpaidTax: 5000, payDue: "2026-04-15", fileDue: "2026-04-15" };

describe("irsPenalty", () => {
  it("counts partial months as full months", () => {
    expect(monthsLate(d("2026-04-15"), d("2026-05-15"))).toBe(1);
    expect(monthsLate(d("2026-04-15"), d("2026-05-16"))).toBe(2);
    expect(addMonths(d("2026-01-31"), 1)).toBe(d("2026-02-28"));
  });
  it("combines to 5% a month: 4.5% filing + 0.5% paying", () => {
    const r = irsPenalty({ ...base, filed: "2026-05-01", paid: "2026-05-01" })!;
    expect(r.failureToFile).toBeCloseTo(225, 6);
    expect(r.failureToPay).toBeCloseTo(25, 6);
  });
  it("caps filing at five months (22.5% when both apply)", () => {
    const r = irsPenalty({ ...base, filed: "2026-08-20", paid: "2026-08-20" })!;
    expect(r.filingMonths).toBe(5);
    expect(r.failureToFile).toBeCloseTo(1125, 6);
    expect(r.failureToPay).toBeCloseTo(125, 6);
    expect(r.minimumApplied).toBe(false);
  });
  it("uses 5% filing when the tax was paid on time", () => {
    const r = irsPenalty({ ...base, filed: "2026-05-01", paid: "2026-04-15" })!;
    expect(r.failureToFile).toBeCloseTo(250, 6);
    expect(r.failureToPay).toBe(0);
    expect(r.interest).toBe(0);
  });
  it("applies the $525 minimum after 60 days, limited to the tax", () => {
    const r = irsPenalty({ ...base, unpaidTax: 600, filed: "2026-07-01", paid: "2026-07-01" })!;
    expect(r.failureToFile).toBe(525);
    expect(r.minimumApplied).toBe(true);
    const small = irsPenalty({ ...base, unpaidTax: 200, filed: "2026-07-01", paid: "2026-07-01" })!;
    expect(small.failureToFile).toBe(200);
  });
  it("no filing penalty inside an extension, payment penalty still runs", () => {
    const r = irsPenalty({ ...base, fileDue: "2026-10-15", filed: "2026-10-01", paid: "2026-10-01" })!;
    expect(r.failureToFile).toBe(0);
    expect(r.failureToPay).toBeCloseTo(5000 * 0.03, 6);
  });
  it("compounds interest daily at the published quarterly rate", () => {
    const r = irsPenalty({ ...base, filed: "2026-05-15", paid: "2026-05-15" })!;
    // 30 days in Q2 2026 at 6%: 5000*((1+0.06/365)^30-1)
    expect(r.interest).toBeCloseTo(5000 * (Math.pow(1 + 0.06 / 365, 30) - 1), 6);
  });
  it("stops interest at the last published rate and rejects bad input", () => {
    const r = irsPenalty({ ...base, filed: "2027-03-01", paid: "2027-03-01" })!;
    expect(r.interestThrough).toBe("2026-12-31");
    expect(irsPenalty({ ...base, payDue: "2019-04-15", fileDue: "2019-04-15", filed: "2019-05-01", paid: "2019-05-01" })).toBeNull();
    expect(irsPenalty({ ...base, fileDue: "2026-01-01", filed: "2026-05-01", paid: "2026-05-01" })).toBeNull();
  });
});
