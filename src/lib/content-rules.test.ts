import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { calculators } from "./calculators/registry";

// Release rules (2026-12-08): no stub or demo text in anything that ships, and a
// page that relies on figures from outside has to show where they come from.

const SRC = join(__dirname, "..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const STUB = /lorem ipsum|\bTODO\b|\bFIXME\b|\bTBD\b|coming soon|\bplaceholder\b|demo data|dummy data|sample data|before launch|replace before|до запуска/i;

/** Drop the HTML input attribute and the CSS pseudo-element, which are not stubs. */
const strip = (line: string) => line.replace(/placeholder\??\s*(=|:)|\{placeholder\}|::placeholder|placeholder-\[/g, "");

/** "Placeholder" is Ezoic's own name for an ad slot. */
const SKIP = ["ezoic-slot.tsx"];

/** Pure arithmetic: nothing on the page comes from an outside publication. */
const PURE_MATH = new Set([
  "add-days-calculator",
  "age-calculator",
  "area-converter",
  "average-calculator",
  "countdown-calculator",
  "date-difference-calculator",
  "discount-calculator",
  "distance-between-two-points-calculator",
  "fraction-calculator",
  "lcm-gcd-calculator",
  "number-base-converter",
  "number-to-words-calculator",
  "percentage-calculator",
  "permutations-combinations-calculator",
  "prime-factorization-calculator",
  "pythagorean-theorem-calculator",
  "quadratic-equation-calculator",
  "ratio-calculator",
  "roman-numeral-converter",
  "scientific-notation-calculator",
  "set-partitions-calculator",
  "standard-deviation-calculator",
  "time-duration-calculator",
  "tip-calculator",
  "unit-price-calculator",
]);

/**
 * Pages still waiting for a source list. This only shrinks: add sources to a
 * page, delete its line and lower the ceiling below. Never add a new page here.
 */
const SOURCE_BACKLOG = new Set([
  "529-calculator",
  "apy-calculator",
  "auto-lease-calculator",
  "bac-calculator",
  "biweekly-mortgage-calculator",
  "bmr-calculator",
  "body-fat-calculator",
  "break-even-calculator",
  "btu-calculator",
  "budget-calculator",
  "business-days-calculator",
  "calories-burned-calculator",
  "car-affordability-calculator",
  "cd-calculator",
  "concrete-calculator",
  "cooking-conversion-calculator",
  "currency-converter",
  "data-storage-converter",
  "debt-consolidation-calculator",
  "debt-payoff-calculator",
  "deck-calculator",
  "dividend-calculator",
  "down-payment-calculator",
  "drywall-calculator",
  "dti-calculator",
  "due-date-calculator",
  "electricity-cost-calculator",
  "emergency-fund-calculator",
  "fire-calculator",
  "flooring-calculator",
  "fuel-cost-calculator",
  "fuel-economy-converter",
  "gpa-calculator",
  "grade-calculator",
  "gravel-calculator",
  "height-converter",
  "hourly-to-salary-calculator",
  "ideal-weight-calculator",
  "inflation-calculator",
  "insulation-calculator",
  "lease-vs-buy-calculator",
  "length-converter",
  "life-insurance-calculator",
  "ltv-calculator",
  "macro-calculator",
  "margin-markup-calculator",
  "mortgage-refinance-calculator",
  "net-worth-calculator",
  "one-rep-max-calculator",
  "oven-temperature-converter",
  "overtime-pay-calculator",
  "ovulation-calculator",
  "pace-calculator",
  "paint-calculator",
  "pmi-calculator",
  "property-tax-calculator",
  "rent-affordability-calculator",
  "rental-property-calculator",
  "roi-calculator",
  "roofing-calculator",
  "rule-of-72-calculator",
  "sales-commission-calculator",
  "sales-tax-calculator",
  "savings-goal-calculator",
  "simple-interest-calculator",
  "sleep-calculator",
  "speed-converter",
  "square-footage-calculator",
  "stair-calculator",
  "student-loan-calculator",
  "target-heart-rate-calculator",
  "temperature-converter",
  "tile-calculator",
  "timesheet-calculator",
  "unit-converter",
  "volume-converter",
  "water-intake-calculator",
  "weight-converter",
]);
const BACKLOG_CEILING = 78;

const page = (slug: string) => readFileSync(join(SRC, "app", "[locale]", slug, "page.tsx"), "utf8");

describe("content rules", () => {
  it("ships no stub, demo or to-do text", () => {
    const hits = files(SRC).filter((f) => !SKIP.some((s) => f.endsWith(s))).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => (STUB.test(strip(line)) ? `${file.slice(SRC.length + 1)}:${i + 1}` : null))
        .filter(Boolean),
    );
    expect(hits).toEqual([]);
  });

  it("shows sources on every calculator that is not pure arithmetic", () => {
    const missing = calculators
      .filter((c) => !PURE_MATH.has(c.slug) && !SOURCE_BACKLOG.has(c.slug))
      .filter((c) => !/\bsources:/.test(page(c.slug)))
      .map((c) => c.slug);
    expect(missing).toEqual([]);
  });

  it("keeps the backlog honest and shrinking", () => {
    expect([...SOURCE_BACKLOG].filter((s) => /\bsources:/.test(page(s)))).toEqual([]);
    expect(SOURCE_BACKLOG.size).toBeLessThanOrEqual(BACKLOG_CEILING);
  });
});
