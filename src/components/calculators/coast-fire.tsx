"use client";

import { useState } from "react";
import { formatMoney, formatNumber } from "@/lib/format";
import { Field, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { ResultActions } from "@/components/result-actions";
import { coastFire, roundDollars } from "@/lib/math/coast-fire";

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const usd = (n: number) => formatMoney(roundDollars(n), "USD");

export function CoastFireCalculator() {
  const [age, setAge] = useState("30");
  const [retireAge, setRetireAge] = useState("60");
  const [spending, setSpending] = useState("40000");
  const [swr, setSwr] = useState("4");
  const [realReturn, setRealReturn] = useState("5");
  const [savings, setSavings] = useState("50000");
  const [contribution, setContribution] = useState("0");

  const a = num(age);
  const ra = num(retireAge);
  const sp = num(spending);
  const sw = num(swr);
  const rr = num(realReturn);
  const sv = num(savings);
  const ct = num(contribution);

  const valid =
    Number.isFinite(a) &&
    a > 0 &&
    Number.isFinite(ra) &&
    ra >= a &&
    sp > 0 &&
    sw > 0 &&
    Number.isFinite(rr) &&
    rr >= 0 &&
    sv >= 0 &&
    ct >= 0;

  const res = valid
    ? coastFire({
        currentAge: a,
        retirementAge: ra,
        annualSpending: sp,
        swrPct: sw,
        realReturnPct: rr,
        currentSavings: sv,
        annualContribution: ct,
      })
    : null;

  const yearsLabel = res
    ? res.coastAchieved
      ? "Already coasting"
      : res.yearsUntilCoast == null
        ? "80+ yrs"
        : `${formatNumber(res.yearsUntilCoast, 1)} yrs`
    : "—";

  const summary = res
    ? `Coast FIRE: need ${usd(res.coastNumber)} invested today (FIRE number ${usd(res.fireNumber)}). ${
        res.coastAchieved
          ? "Coast achieved — you can stop contributing and still hit your FIRE number by retirement."
          : `Years until coast with current contributions: ${
              res.yearsUntilCoast == null ? "80+" : formatNumber(res.yearsUntilCoast, 1)
            }.`
      } Projected at retirement with no further contributions: ${usd(res.projectedAtRetirement)} (${
        res.shortfallOrSurplus >= 0 ? "surplus" : "shortfall"
      } ${usd(Math.abs(res.shortfallOrSurplus))}).`
    : "";

  // Show a compact schedule: every year if ≤15 rows, otherwise every 5 years + last.
  const scheduleRows = res
    ? res.schedule.length <= 16
      ? res.schedule
      : res.schedule.filter(
          (row, i) => i === 0 || i === res.schedule.length - 1 || (row.age - a) % 5 === 0,
        )
    : [];

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Current age">
          <NumberInput value={age} onChange={setAge} />
        </Field>
        <Field label="Target retirement age">
          <NumberInput value={retireAge} onChange={setRetireAge} />
        </Field>
        <Field label="Annual spending in retirement" hint="Today's dollars">
          <NumberInput value={spending} onChange={setSpending} />
        </Field>
        <Field label="Safe withdrawal rate (%)" hint="4% is the common rule of thumb">
          <NumberInput value={swr} onChange={setSwr} />
        </Field>
        <Field label="Expected real annual return (%)" hint="After inflation">
          <NumberInput value={realReturn} onChange={setRealReturn} />
        </Field>
        <Field label="Current invested savings">
          <NumberInput value={savings} onChange={setSavings} />
        </Field>
        <Field label="Annual contribution (optional)" hint="Used only for 'years until coast'">
          <NumberInput value={contribution} onChange={setContribution} />
        </Field>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="FIRE number" accent value={res ? usd(res.fireNumber) : "—"} />
        <Stat label="Coast number today" accent value={res ? usd(res.coastNumber) : "—"} />
        <Stat label="Years until coast" value={yearsLabel} />
        <Stat
          label="Projected at retirement (no more contributions)"
          value={res ? usd(res.projectedAtRetirement) : "—"}
        />
        <Stat
          label={res && res.shortfallOrSurplus >= 0 ? "Surplus vs FIRE" : "Shortfall vs FIRE"}
          value={res ? usd(Math.abs(res.shortfallOrSurplus)) : "—"}
        />
        <Stat
          label="Coast status"
          value={res ? (res.coastAchieved ? "Achieved" : "Not yet") : "—"}
        />
      </div>

      {res ? (
        <div className="mt-4">
          <ResultActions summary={summary} />
        </div>
      ) : null}

      {res && scheduleRows.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <div className="text-sm font-medium mb-2">
            Balance path with no further contributions
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--ink-soft)] border-b border-[var(--rule)]">
                <th className="py-2 pr-3 font-medium">Age</th>
                <th className="py-2 pr-3 font-medium">Balance</th>
                <th className="py-2 font-medium">FIRE number</th>
              </tr>
            </thead>
            <tbody>
              {scheduleRows.map((row) => (
                <tr key={row.age} className="border-b border-[var(--rule)]/60">
                  <td className="py-1.5 pr-3">{row.age}</td>
                  <td className="py-1.5 pr-3">{usd(row.balanceNoContributions)}</td>
                  <td className="py-1.5">{usd(row.fireNumber)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {res ? (
        <div className="mt-6 overflow-x-auto">
          <div className="text-sm font-medium mb-2">
            Coast number by starting age (same spending &amp; retirement age)
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--ink-soft)] border-b border-[var(--rule)]">
                <th className="py-2 pr-3 font-medium">Age</th>
                <th className="py-2 font-medium">Coast number</th>
              </tr>
            </thead>
            <tbody>
              {res.coastByAge.map((row) => (
                <tr key={row.age} className="border-b border-[var(--rule)]/60">
                  <td className="py-1.5 pr-3">{row.age}</td>
                  <td className="py-1.5">{usd(row.coastNumber)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <p className="mt-4 text-xs text-[var(--ink-soft)] leading-relaxed">
        Coast FIRE means your invested savings can grow on their own to your FIRE number by
        retirement — no further contributions required. The coast number today is the FIRE
        number discounted at your assumed real return. Figures are in today&rsquo;s dollars and
        are not financial advice.
      </p>
    </ToolCard>
  );
}
