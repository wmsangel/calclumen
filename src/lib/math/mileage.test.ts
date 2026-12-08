import { describe, expect, it } from "vitest";
import { MILEAGE_RATES } from "./mileage";

describe("IRS standard mileage rates", () => {
  it("matches the published business rates", () => {
    expect(MILEAGE_RATES["2026-h2"].business).toBe(0.76);
    expect(MILEAGE_RATES["2026-h1"].business).toBe(0.725);
    expect(MILEAGE_RATES["2025"].business).toBe(0.7);
  });
  it("keeps the charity rate at 14 cents", () => {
    for (const p of Object.values(MILEAGE_RATES)) expect(p.charity).toBe(0.14);
  });
});
