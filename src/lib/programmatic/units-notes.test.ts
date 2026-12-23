import { describe, it, expect } from "vitest";
import { UNITS, convertUnit } from "./units";
import { unitNote } from "./units-notes";

const by = (id: string) => UNITS.find((u) => u.id === id)!;

describe("unitNote", () => {
  it("69 miles: 1.6 shortcut vs exact 111.04", () => {
    const n = unitNote(by("miles-to-km"), 69)!;
    expect(n.approx).toBe("110.4");
    expect(Math.round(convertUnit(69, by("miles-to-km")) * 100) / 100).toBe(111.04);
    expect(n.errorPct).toBe(0.6);
  });
  it("celsius shortcut is judged in degrees", () => {
    const n = unitNote(by("celsius-to-fahrenheit"), 35)!;
    expect(n.approx).toBe("100");
    expect(n.exact).toBe("95");
    expect(n.verdict).toContain("too rough");
  });
  it("covers every unit pair used by the core pages", () => {
    for (const id of ["sqm-to-sqft","inches-to-mm","cm-to-inches","sqft-to-sqm","kg-to-lbs","kph-to-mph","inches-to-cm","yards-to-meters","fahrenheit-to-celsius","lbs-to-kg","km-to-miles","meters-to-yards","miles-to-km","meters-to-feet","celsius-to-fahrenheit"]) {
      expect(unitNote(by(id), 10)).not.toBeNull();
    }
  });
});
