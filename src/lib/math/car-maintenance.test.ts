import { describe, expect, it } from "vitest";
import { planMaintenance, repairReservePerMile, SERVICES } from "./car-maintenance";

const base = { type: "compact" as const, ageYears: 5, odometer: 62_000, annualMiles: 12_000 };

describe("planMaintenance", () => {
  it("oil change: 12,000 mi/yr on a 7,500 mi interval = 1.6 changes/yr at the class price", () => {
    const oil = planMaintenance(base).lines.find((l) => l.id === "oil")!;
    expect(oil.perYear).toBeCloseTo(1.6, 6);
    expect(oil.cost).toBeCloseTo(85 * 0.9, 6);
    expect(oil.annualCost).toBeCloseTo(85 * 0.9 * 1.6, 6);
  });
  it("low mileage is governed by the months interval", () => {
    const rot = planMaintenance({ ...base, annualMiles: 3_000 }).lines.find((l) => l.id === "rotate")!;
    expect(rot.perYear).toBeCloseTo(2, 6); // every 6 months beats 3,000/7,500
  });
  it("next due odometer and miles until due", () => {
    const oil = planMaintenance(base).lines.find((l) => l.id === "oil")!;
    expect(oil.nextDueMiles).toBe(67_500);
    expect(oil.milesUntilDue).toBe(5_500);
  });
  it("EVs skip engine services and pay less for brakes", () => {
    const ev = planMaintenance({ ...base, type: "ev" });
    expect(ev.lines.find((l) => l.id === "oil")).toBeUndefined();
    expect(ev.lines.length).toBe(SERVICES.filter((s) => !s.engine).length);
    const pads = ev.lines.find((l) => l.id === "pads")!;
    expect(pads.cost).toBeCloseTo(450 * 0.6, 6);
  });
  it("older cars carry a higher repair reserve; luxury costs more", () => {
    expect(repairReservePerMile(12, "compact")).toBeGreaterThan(repairReservePerMile(2, "compact"));
    const a = planMaintenance(base).totalAnnual;
    expect(planMaintenance({ ...base, type: "luxury" }).totalAnnual).toBeGreaterThan(a);
  });
  it("totals add up and per-mile figure is consistent", () => {
    const r = planMaintenance(base);
    expect(r.totalAnnual).toBeCloseTo(r.scheduledAnnual + r.repairReserveAnnual, 6);
    expect(r.perMonth).toBeCloseTo(r.totalAnnual / 12, 6);
    expect(r.centsPerMile).toBeCloseTo((r.totalAnnual / 12_000) * 100, 6);
  });
  it("price overrides replace the default", () => {
    const o = planMaintenance({ ...base, costOverrides: { oil: 100 } }).lines.find((l) => l.id === "oil")!;
    expect(o.cost).toBe(100);
  });
});
