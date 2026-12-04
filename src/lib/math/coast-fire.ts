// Coast FIRE: the nest egg that, left alone to compound until retirement,
// reaches your FIRE number. Pure + testable.

const CAP_YEARS = 80;
const SNAPSHOT_AGES = [25, 30, 35, 40, 45, 50] as const;

export interface CoastFireYear {
  age: number;
  /** Balance grown with no further contributions. */
  balanceNoContributions: number;
  fireNumber: number;
}

export interface CoastFireSnapshot {
  age: number;
  coastNumber: number;
}

export interface CoastFire {
  fireNumber: number;
  /** Portfolio needed today so that, with no further contributions, it hits the FIRE number at retirement. */
  coastNumber: number;
  yearsToRetirement: number;
  coastAchieved: boolean;
  /**
   * Years of continued contributions until the portfolio reaches today's coast
   * number (null if not within the 80-year cap). 0 when already coasting.
   */
  yearsUntilCoast: number | null;
  /** savings × (1+r)^n — no further contributions. */
  projectedAtRetirement: number;
  /** projectedAtRetirement − fireNumber (positive = surplus). */
  shortfallOrSurplus: number;
  schedule: CoastFireYear[];
  coastByAge: CoastFireSnapshot[];
}

export interface CoastFireInput {
  currentAge: number;
  retirementAge: number;
  annualSpending: number;
  swrPct: number;
  realReturnPct: number;
  currentSavings: number;
  annualContribution?: number;
}

/**
 * Month-by-month growth with contributions until balance ≥ coastNumber.
 * Returns years (fractional to the month), or null if past the cap.
 */
function yearsToReachCoast(
  start: number,
  coastNumber: number,
  annualContribution: number,
  realReturnPct: number,
): number | null {
  if (start >= coastNumber) return 0;
  if (!(coastNumber > 0) || !Number.isFinite(coastNumber)) return null;

  const rm = Math.pow(1 + realReturnPct / 100, 1 / 12) - 1;
  const monthlyContribution = annualContribution / 12;
  let balance = Math.max(0, start);
  const maxMonths = CAP_YEARS * 12;

  for (let m = 1; m <= maxMonths; m++) {
    balance = balance * (1 + rm) + monthlyContribution;
    if (balance >= coastNumber) return m / 12;
  }
  return null;
}

export function coastFire(input: CoastFireInput): CoastFire {
  const {
    currentAge,
    retirementAge,
    annualSpending,
    swrPct,
    realReturnPct,
    currentSavings,
  } = input;
  const annualContribution = input.annualContribution ?? 0;

  const swr = swrPct / 100;
  const r = realReturnPct / 100;
  const yearsToRetirement = Math.max(0, retirementAge - currentAge);
  const fireNumber = swr > 0 ? annualSpending / swr : Infinity;
  const growth = Math.pow(1 + r, yearsToRetirement);
  const coastNumber = growth > 0 ? fireNumber / growth : fireNumber;
  const savings = Math.max(0, currentSavings);
  const coastAchieved = savings >= coastNumber;
  const projectedAtRetirement = savings * growth;
  const shortfallOrSurplus = projectedAtRetirement - fireNumber;

  const schedule: CoastFireYear[] = [];
  for (let y = 0; y <= yearsToRetirement; y++) {
    schedule.push({
      age: currentAge + y,
      balanceNoContributions: savings * Math.pow(1 + r, y),
      fireNumber,
    });
  }

  const coastByAge: CoastFireSnapshot[] = SNAPSHOT_AGES.map((age) => {
    const yearsLeft = Math.max(0, retirementAge - age);
    return {
      age,
      coastNumber: fireNumber / Math.pow(1 + r, yearsLeft),
    };
  });

  const yearsUntilCoast = yearsToReachCoast(
    savings,
    coastNumber,
    Math.max(0, annualContribution),
    realReturnPct,
  );

  return {
    fireNumber,
    coastNumber,
    yearsToRetirement,
    coastAchieved,
    yearsUntilCoast,
    projectedAtRetirement,
    shortfallOrSurplus,
    schedule,
    coastByAge,
  };
}

/** Rounded whole dollars — matches the worked example in the page intro. */
export function roundDollars(n: number): number {
  return Math.round(n);
}
