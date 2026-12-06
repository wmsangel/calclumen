import { describe, expect, it } from "vitest";
import {
  CURRENCIES,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/format";

describe("formatNumber extras", () => {
  it("formats large values with grouping", () => {
    expect(formatNumber(1_000_000)).toBe("1,000,000.00");
    expect(formatNumber(12_345_678.9, 1)).toBe("12,345,678.9");
    expect(formatNumber(1e12, 0)).toBe("1,000,000,000,000");
  });

  it("half cases round away from zero via toLocaleString", () => {
    // en-US half-up for positive .5 at the kept place
    expect(formatNumber(1.225, 2)).toBe("1.23");
    expect(formatNumber(1.215, 2)).toBe("1.22");
    expect(formatNumber(0.5, 0)).toBe("1");
  });
});

describe("formatMoney extras", () => {
  it("emits a non-empty safe string for every supported currency at 0 / negative / NaN / Infinity", () => {
    for (const code of CURRENCIES) {
      for (const amount of [0, -12.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        const out = formatMoney(amount, code);
        expect(typeof out).toBe("string");
        expect(out.length).toBeGreaterThan(0);
        expect(out).not.toMatch(/NaN|Infinity/i);
      }
    }
  });

  it("formats a large amount for every supported currency", () => {
    for (const code of CURRENCIES) {
      // Whole amount so JPY (0 fraction digits) does not round away from the digits.
      const out = formatMoney(1_234_567, code);
      expect(out).toContain("1,234,567");
      expect(out).not.toMatch(/NaN|Infinity/i);
    }
  });

  it("JPY half cases round to whole yen", () => {
    expect(formatMoney(1.5, "JPY")).toBe("¥2");
    expect(formatMoney(1.4, "JPY")).toBe("¥1");
  });
});

describe("formatPercent extras", () => {
  it("handles large, negative, and non-finite inputs safely", () => {
    expect(formatPercent(1000, 0)).toBe("1000%");
    expect(formatPercent(-0.05, 2)).toBe("-0.05%");
    expect(formatPercent(Number.NaN, 2)).toBe("0.00%");
    expect(formatPercent(Number.NEGATIVE_INFINITY, 1)).toBe("0.0%");
  });
});
