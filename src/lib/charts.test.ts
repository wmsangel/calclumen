import { describe, it, expect } from "vitest";
import { kgToLbsSheets } from "./charts";

describe("kg to lbs chart", () => {
  const [a, b, c] = kgToLbsSheets();
  it("kg to lb values match the NIST factor", () => {
    expect(a.rows[0]).toEqual(["1", "2.2"]);
    expect(a.rows.find((r) => r[0] === "50")![1]).toBe("110.2");
    expect(a.rows.find((r) => r[0] === "100")![1]).toBe("220.5");
    expect(a.rows).toHaveLength(150);
  });
  it("lb to kg values", () => {
    expect(b.rows.find((r) => r[0] === "150")![1]).toBe("68.0");
    expect(b.rows.find((r) => r[0] === "10")![1]).toBe("4.5");
    expect(b.rows.at(-1)![0]).toBe("300");
  });
  it("oz to g", () => {
    expect(c.rows[15]).toEqual(["16", "453.6"]);
    expect(c.rows.at(-1)).toEqual(["32", "907.2"]);
  });
});
