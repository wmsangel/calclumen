// Per-page "mental-math check" for unit conversion pages. Everything here is
// computed from the page's own value and the exact factor, so each page gets a
// different worked comparison instead of shared template text. The exact
// factors come from the NIST Guide to the SI, Appendix B (cited on the page).
import { convertUnit, type UnitConversion } from "./units";

interface Shortcut {
  /** Short human rule shown in the sentence, e.g. "multiply by 2.2". */
  rule: string;
  /** Applies the rule to a value. */
  apply: (v: number) => number;
  /** One sentence on what the exact definition behind the pair is. */
  basis: string;
}

const SHORTCUTS: Record<string, Shortcut> = {
  "kg-to-lbs": { rule: "multiply by 2.2", apply: (v) => v * 2.2, basis: "The pound is defined as exactly 0.45359237 kg, so 1 kg is about 2.20462 lb." },
  "lbs-to-kg": { rule: "divide by 2.2", apply: (v) => v / 2.2, basis: "The pound is defined as exactly 0.45359237 kg, which is why the factor is not a round number." },
  "cm-to-inches": { rule: "multiply by 0.4", apply: (v) => v * 0.4, basis: "The international inch is defined as exactly 2.54 cm, so 1 cm is about 0.3937 in." },
  "inches-to-cm": { rule: "multiply by 2.5", apply: (v) => v * 2.5, basis: "The international inch is defined as exactly 2.54 cm, so this conversion has no rounding in the factor itself." },
  "inches-to-mm": { rule: "multiply by 25", apply: (v) => v * 25, basis: "The international inch is defined as exactly 25.4 mm." },
  "mm-to-inches": { rule: "divide by 25", apply: (v) => v / 25, basis: "The international inch is defined as exactly 25.4 mm." },
  "miles-to-km": { rule: "multiply by 1.6", apply: (v) => v * 1.6, basis: "The international mile is defined as exactly 1.609344 km." },
  "km-to-miles": { rule: "multiply by 0.6", apply: (v) => v * 0.6, basis: "The international mile is defined as exactly 1.609344 km, so 1 km is about 0.62137 mi." },
  "meters-to-feet": { rule: "multiply by 3.3", apply: (v) => v * 3.3, basis: "The international foot is defined as exactly 0.3048 m, so 1 m is about 3.28084 ft." },
  "feet-to-meters": { rule: "multiply by 0.3", apply: (v) => v * 0.3, basis: "The international foot is defined as exactly 0.3048 m." },
  "meters-to-yards": { rule: "add 10%", apply: (v) => v * 1.1, basis: "The yard is defined as exactly 0.9144 m, so 1 m is about 1.09361 yd." },
  "yards-to-meters": { rule: "subtract 10%", apply: (v) => v * 0.9, basis: "The yard is defined as exactly 0.9144 m, so a yard is slightly shorter than a metre." },
  "sqm-to-sqft": { rule: "multiply by 10.8", apply: (v) => v * 10.8, basis: "A square foot is exactly 0.09290304 m² (0.3048 m squared), so 1 m² is about 10.7639 ft²." },
  "sqft-to-sqm": { rule: "divide by 10.8", apply: (v) => v / 10.8, basis: "A square foot is exactly 0.09290304 m² (0.3048 m squared)." },
  "kph-to-mph": { rule: "multiply by 0.6", apply: (v) => v * 0.6, basis: "The mile is exactly 1.609344 km, so 1 km/h is about 0.62137 mph." },
  "mph-to-kph": { rule: "multiply by 1.6", apply: (v) => v * 1.6, basis: "The mile is exactly 1.609344 km, so 1 mph is exactly 1.609344 km/h." },
  "celsius-to-fahrenheit": { rule: "double it and add 30", apply: (v) => v * 2 + 30, basis: "Exactly, °F = °C × 9/5 + 32, so water freezes at 0 °C = 32 °F and boils at 100 °C = 212 °F at standard pressure." },
  "fahrenheit-to-celsius": { rule: "subtract 30 and halve it", apply: (v) => (v - 30) / 2, basis: "Exactly, °C = (°F − 32) × 5/9, so 32 °F = 0 °C and 212 °F = 100 °C." },
};

function fmt(n: number, precision: number): string {
  const d = Math.abs(n) >= 100 ? Math.min(precision, 2) : precision;
  return Number(n.toFixed(d)).toLocaleString("en-US", { maximumFractionDigits: d });
}

export interface UnitNote {
  rule: string;
  approx: string;
  exact: string;
  /** Absolute error of the shortcut, in the target unit. */
  error: string;
  /** Error as a percentage of the exact result. */
  errorPct: number;
  basis: string;
  verdict: string;
}

export function unitNote(conv: UnitConversion, value: number): UnitNote | null {
  const s = SHORTCUTS[conv.id];
  if (!s) return null;
  const exact = convertUnit(value, conv);
  const approx = s.apply(value);
  const err = approx - exact;
  const pct = exact === 0 ? 0 : (Math.abs(err) / Math.abs(exact)) * 100;
  // Temperature errors are better judged in degrees than in percent.
  const isTemp = conv.offset !== undefined && conv.offset !== 0;
  const verdict = isTemp
    ? Math.abs(err) <= 2
      ? "close enough for weather and cooking"
      : "too rough here; use the exact formula"
    : pct <= 1
      ? "close enough for a quick estimate"
      : pct <= 3
        ? "fine for a rough figure, not for anything you will order, cut or ship"
        : "too rough here; use the exact factor";
  return {
    rule: s.rule,
    approx: fmt(approx, conv.precision),
    exact: fmt(exact, conv.precision),
    error: fmt(Math.abs(err), Math.max(conv.precision, 2)),
    errorPct: Math.round(pct * 10) / 10,
    basis: s.basis,
    verdict,
  };
}
