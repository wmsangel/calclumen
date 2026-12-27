import { describe, it, expect } from "vitest";
import { UNITS } from "./units";
import { compoundForms, poundsToStLbOz, inchesToFtIn } from "./units-compound";

const by = (id: string) => UNITS.find((u) => u.id === id)!;

describe("compound forms", () => {
  it("97 lb = 6 st 13 lb (6*14 + 13)", () => {
    expect(poundsToStLbOz(97)).toMatchObject({ st: 6, lb: 13, oz: 0 });
    expect(compoundForms(by("lbs-to-kg"), 97)!.lines[0]).toBe("97 lbs = 6 st 13 lb");
  });
  it("55 kg = 121.2543 lb = 121 lb 4 oz = 8 st 9 lb 4 oz", () => {
    const f = compoundForms(by("kg-to-lbs"), 55)!;
    expect(f.lines[0]).toBe("55 kg = 121 lb 4 oz");
    expect(f.lines[1]).toBe("55 kg = 8 st 9 lb 4 oz");
  });
  it("ounces carry into the next pound", () => {
    // 15.99 oz rounds to 16 oz = 1 lb
    expect(poundsToStLbOz(1 + 15.99 / 16)).toMatchObject({ st: 0, lb: 2, oz: 0 });
  });
  it("148 cm = 58.27 in = 4 ft 10.3 in", () => {
    expect(compoundForms(by("cm-to-inches"), 148)!.lines[0]).toBe("148 cm = 4 ft 10.3 in");
  });
  it("inches carry 12.0 into a foot", () => {
    expect(inchesToFtIn(71.96)).toEqual({ ft: 6, inch: 0 });
  });
  it("68 inches = 5 ft 8 in, 172.72 cm", () => {
    const f = compoundForms(by("inches-to-cm"), 68)!;
    expect(f.lines[0]).toBe("68 inches = 5 ft 8 in");
    expect(f.lines[1]).toBe("= 172.72 cm");
  });
  it("97 lbs shows the exact kilograms, not a rounded one", () => {
    expect(compoundForms(by("lbs-to-kg"), 97)!.lines[1]).toBe("= 43.998 kg");
  });
  it("returns null where the compound form adds nothing", () => {
    expect(compoundForms(by("lbs-to-kg"), 10)).toBeNull();
    expect(compoundForms(by("inches-to-cm"), 9)).toBeNull();
    expect(compoundForms(by("miles-to-km"), 69)).toBeNull();
  });
});
