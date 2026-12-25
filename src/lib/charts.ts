// Printable conversion charts: "/charts/<slug>". Every figure is computed from the
// exact factors in the NIST Guide to the SI, Appendix B (cited on the page).

export const LB_PER_KG = 1 / 0.45359237; // pound = exactly 0.45359237 kg
export const KG_PER_LB = 0.45359237;
export const G_PER_OZ = 28.349523125; // avoirdupois ounce = 1/16 lb, exactly

export interface ChartSheet {
  id: string;
  title: string;
  /** Column headers of one block, e.g. ["kg", "lb"]. */
  headers: [string, string];
  /** [from, to] pairs, already rounded for display. */
  rows: [string, string][];
  caption: string;
}

const fmt = (n: number, d: number) => n.toFixed(d);
const range = (a: number, b: number, step = 1) => {
  const out: number[] = [];
  for (let v = a; v <= b + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
};

export function kgToLbsSheets(): ChartSheet[] {
  return [
    {
      id: "kg-to-lb",
      title: "Kilograms to pounds, 1 to 150 kg",
      headers: ["kg", "lb"],
      rows: range(1, 150).map((kg) => [String(kg), fmt(kg * LB_PER_KG, 1)]),
      caption: "Pounds are rounded to one decimal. Multiply kilograms by 2.20462 for the exact value.",
    },
    {
      id: "lb-to-kg",
      title: "Pounds to kilograms, 1 to 300 lb",
      headers: ["lb", "kg"],
      rows: [...range(1, 100), ...range(105, 300, 5)].map((lb) => [String(lb), fmt(lb * KG_PER_LB, 1)]),
      caption: "Every pound up to 100 lb, then every 5 lb. Kilograms are rounded to one decimal; multiply pounds by 0.453592 for the exact value.",
    },
    {
      id: "oz-g",
      title: "Ounces to grams, 1 to 32 oz",
      headers: ["oz", "g"],
      rows: range(1, 32).map((oz) => [String(oz), fmt(oz * G_PER_OZ, 1)]),
      caption: "Every ounce from 1 to 32 oz (two pounds). Grams are rounded to one decimal; multiply ounces by 28.3495 for the exact value.",
    },
  ];
}

export function chartCsv(sheet: ChartSheet): { headers: string[]; rows: string[][] } {
  return { headers: [sheet.headers[0], sheet.headers[1]], rows: sheet.rows };
}
