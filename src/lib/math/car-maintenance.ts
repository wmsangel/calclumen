/**
 * Car maintenance cost planner. A transparent schedule model, not a quote: each
 * service has a typical interval (miles AND months — whichever comes first, as
 * owner's manuals phrase it) and a typical US shop price for a mid-size car;
 * prices scale with vehicle class, and an unscheduled-repair reserve per mile
 * grows with vehicle age. Every number is a planning default the user can edit
 * on the page; intervals follow the common manufacturer ranges (synthetic oil
 * 5,000–10,000 mi, brake fluid every 2–3 years, coolant ~5 years, etc.).
 */
export type VehicleType = "compact" | "suv" | "luxury" | "hybrid" | "ev";

export interface Service {
  id: string;
  name: string;
  intervalMiles: number;
  intervalMonths: number;
  /** typical shop price for a mid-size gasoline sedan, USD */
  cost: number;
  /** false → skipped for EVs (no engine / exhaust) */
  engine: boolean;
}

export const SERVICES: Service[] = [
  { id: "oil", name: "Oil & filter change (synthetic)", intervalMiles: 7500, intervalMonths: 12, cost: 85, engine: true },
  { id: "rotate", name: "Tire rotation & balance", intervalMiles: 7500, intervalMonths: 6, cost: 40, engine: false },
  { id: "air", name: "Engine air filter", intervalMiles: 20000, intervalMonths: 24, cost: 45, engine: true },
  { id: "cabin", name: "Cabin air filter", intervalMiles: 15000, intervalMonths: 12, cost: 50, engine: false },
  { id: "brakefluid", name: "Brake fluid flush", intervalMiles: 30000, intervalMonths: 30, cost: 120, engine: false },
  { id: "pads", name: "Brake pads & rotors (per axle)", intervalMiles: 50000, intervalMonths: 60, cost: 450, engine: false },
  { id: "coolant", name: "Coolant flush", intervalMiles: 60000, intervalMonths: 60, cost: 140, engine: true },
  { id: "trans", name: "Transmission fluid service", intervalMiles: 60000, intervalMonths: 72, cost: 220, engine: true },
  { id: "plugs", name: "Spark plugs", intervalMiles: 80000, intervalMonths: 96, cost: 280, engine: true },
  { id: "battery", name: "12-volt battery", intervalMiles: 50000, intervalMonths: 54, cost: 220, engine: false },
  { id: "wipers", name: "Wiper blades", intervalMiles: 15000, intervalMonths: 12, cost: 40, engine: false },
  { id: "tires", name: "Tires (set of four)", intervalMiles: 50000, intervalMonths: 72, cost: 800, engine: false },
];

/** Price multiplier by vehicle class (vs a mid-size gasoline sedan). */
export const TYPE_FACTOR: Record<VehicleType, number> = {
  compact: 0.9,
  suv: 1.2,
  luxury: 1.8,
  hybrid: 1.0,
  ev: 1.0,
};

/** Brake wear is lower on hybrids/EVs (regenerative braking). */
const BRAKE_FACTOR: Partial<Record<VehicleType, number>> = { hybrid: 0.7, ev: 0.6 };

/** Unscheduled repairs reserve, USD per mile, by vehicle age in years (planning assumption). */
export function repairReservePerMile(ageYears: number, type: VehicleType): number {
  const base = ageYears < 3 ? 0.01 : ageYears < 6 ? 0.025 : ageYears < 10 ? 0.045 : 0.07;
  return base * (type === "luxury" ? 1.6 : type === "ev" ? 0.8 : 1);
}

export interface PlannerInput {
  type: VehicleType;
  ageYears: number;
  odometer: number;
  annualMiles: number;
  /** override of per-service prices (id → USD), optional */
  costOverrides?: Record<string, number>;
}

export interface ServiceLine {
  id: string;
  name: string;
  cost: number;
  intervalMiles: number;
  intervalMonths: number;
  /** services per year at this driving pace (whichever interval is shorter) */
  perYear: number;
  annualCost: number;
  /** odometer reading of the next due service */
  nextDueMiles: number;
  milesUntilDue: number;
}

export interface PlannerResult {
  lines: ServiceLine[];
  scheduledAnnual: number;
  repairReserveAnnual: number;
  totalAnnual: number;
  perMonth: number;
  centsPerMile: number;
  /** estimated spend until the next 12 months of driving, services due within annualMiles */
  dueWithinYear: number;
}

export function planMaintenance(i: PlannerInput): PlannerResult {
  const miles = Math.max(1, i.annualMiles);
  const odo = Math.max(0, i.odometer);
  const f = TYPE_FACTOR[i.type];
  const lines: ServiceLine[] = [];
  for (const s of SERVICES) {
    if (i.type === "ev" && s.engine) continue;
    const brake = s.id === "pads" ? BRAKE_FACTOR[i.type] ?? 1 : 1;
    const base = i.costOverrides?.[s.id] ?? s.cost * f * brake;
    const perYear = Math.max(miles / s.intervalMiles, 12 / s.intervalMonths);
    const nextDue = (Math.floor(odo / s.intervalMiles) + 1) * s.intervalMiles;
    lines.push({
      id: s.id,
      name: s.name,
      cost: base,
      intervalMiles: s.intervalMiles,
      intervalMonths: s.intervalMonths,
      perYear,
      annualCost: base * perYear,
      nextDueMiles: nextDue,
      milesUntilDue: nextDue - odo,
    });
  }
  const scheduledAnnual = lines.reduce((a, l) => a + l.annualCost, 0);
  const repairReserveAnnual = repairReservePerMile(i.ageYears, i.type) * miles;
  const totalAnnual = scheduledAnnual + repairReserveAnnual;
  const dueWithinYear = lines.filter((l) => l.milesUntilDue <= miles).reduce((a, l) => a + l.cost, 0);
  return {
    lines,
    scheduledAnnual,
    repairReserveAnnual,
    totalAnnual,
    perMonth: totalAnnual / 12,
    centsPerMile: (totalAnnual / miles) * 100,
    dueWithinYear,
  };
}
