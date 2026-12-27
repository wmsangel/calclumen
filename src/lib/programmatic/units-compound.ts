// "Say it the way people say it": body weight and height are rarely spoken as
// 43.998 kg or 58.27 in. This turns the page's own value into the compound form
// (stone + pounds + ounces, feet + inches). Only definitional relations are used:
// 1 stone = 14 pounds, 1 pound = 16 ounces (UK Weights and Measures Act 1985,
// Schedule 1) and 1 foot = 12 inches (NIST Guide to the SI, Appendix B.8: foot
// 0.3048 m, inch 0.0254 m). No survey data, nothing estimated.
import { convertUnit, type UnitConversion } from "./units";

export interface CompoundForm {
  /** Section heading, e.g. "97 lbs in stone and pounds". */
  heading: string;
  /** One line per representation, already formatted. */
  lines: string[];
  /** The definitional relations used, shown under the lines. */
  basis: string;
}

const LB_PER_STONE = 14;
const OZ_PER_LB = 16;
const IN_PER_FT = 12;
const LB_PER_KG = 1 / 0.45359237;

/** Pounds (any real) → { st, lb, oz } rounded to the nearest ounce, carrying correctly. */
export function poundsToStLbOz(pounds: number) {
  const totalOz = Math.round(pounds * OZ_PER_LB);
  const lbTotal = Math.floor(totalOz / OZ_PER_LB);
  const oz = totalOz - lbTotal * OZ_PER_LB;
  const st = Math.floor(lbTotal / LB_PER_STONE);
  const lb = lbTotal - st * LB_PER_STONE;
  return { st, lb, oz, lbTotal };
}

/** Inches (any real) → { ft, inch } with inches rounded to 1 decimal, carrying 12.0 into a foot. */
export function inchesToFtIn(inches: number) {
  const tenths = Math.round(inches * 10);
  const ft = Math.floor(tenths / (IN_PER_FT * 10));
  const inch = (tenths - ft * IN_PER_FT * 10) / 10;
  return { ft, inch };
}

const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const num3 = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });
const stLb = (st: number, lb: number, oz = 0) =>
  [st ? `${st} st` : "", lb || (!st && !oz) ? `${lb} lb` : "", oz ? `${oz} oz` : ""].filter(Boolean).join(" ");
const ftIn = (ft: number, inch: number) => `${ft} ft ${num(inch)} in`;

const WEIGHT_BASIS =
  "A stone is exactly 14 pounds and a pound is exactly 16 ounces (UK Weights and Measures Act 1985, Schedule 1); the pound is exactly 0.45359237 kg.";
const LENGTH_BASIS =
  "A foot is exactly 12 inches and an inch is exactly 2.54 cm (NIST Guide to the SI, Appendix B.8), so the figures above are exact up to the rounding shown.";

export function compoundForms(conv: UnitConversion, value: number): CompoundForm | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  switch (conv.id) {
    case "lbs-to-kg": {
      const { st, lb, oz } = poundsToStLbOz(value);
      if (st === 0) return null;
      return {
        heading: `${num(value)} lbs in stone and pounds`,
        lines: [`${num(value)} lbs = ${stLb(st, lb, oz)}`, `= ${num3(convertUnit(value, conv))} kg`],
        basis: WEIGHT_BASIS,
      };
    }
    case "kg-to-lbs": {
      const pounds = value * LB_PER_KG;
      const { st, lb, oz, lbTotal } = poundsToStLbOz(pounds);
      return {
        heading: `${num(value)} kg in pounds and ounces, and in stone`,
        lines: [
          `${num(value)} kg = ${lbTotal} lb${oz ? ` ${oz} oz` : ""}`,
          ...(st ? [`${num(value)} kg = ${stLb(st, lb, oz)}`] : []),
        ],
        basis: WEIGHT_BASIS,
      };
    }
    case "cm-to-inches": {
      const inches = value / 2.54;
      const { ft, inch } = inchesToFtIn(inches);
      if (ft === 0) return null;
      return {
        heading: `${num(value)} cm in feet and inches`,
        lines: [`${num(value)} cm = ${ftIn(ft, inch)}`, `= ${num3(Math.round(inches * 100) / 100)} inches in total`],
        basis: LENGTH_BASIS,
      };
    }
    case "inches-to-cm": {
      const { ft, inch } = inchesToFtIn(value);
      if (ft === 0) return null;
      return {
        heading: `${num(value)} inches in feet and inches`,
        lines: [`${num(value)} inches = ${ftIn(ft, inch)}`, `= ${num3(convertUnit(value, conv))} cm`],
        basis: LENGTH_BASIS,
      };
    }
    default:
      return null;
  }
}
