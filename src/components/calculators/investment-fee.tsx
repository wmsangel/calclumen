"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/format";
import { Field, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { AreaChart } from "@/components/chart";
import { ResultActions } from "@/components/result-actions";
import { DownloadCsv } from "@/components/download-csv";
import { compareFees } from "@/lib/math/investment-fee";

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const usd = (n: number) => formatMoney(Math.round(n), "USD");

export function InvestmentFeeCalculator() {
  const [initial, setInitial] = useState("100000");
  const [contribution, setContribution] = useState("0");
  const [returnPct, setReturnPct] = useState("4");
  const [years, setYears] = useState("20");
  const [feeA, setFeeA] = useState("0.25");
  const [feeB, setFeeB] = useState("1");

  const i = num(initial), c = num(contribution) || 0, r = num(returnPct), y = Math.floor(num(years)), fa = num(feeA), fb = num(feeB);
  const valid = i >= 0 && c >= 0 && Number.isFinite(r) && r > -50 && y >= 1 && y <= 80 && fa >= 0 && fa < 100 && fb >= 0 && fb < 100 && i + c > 0;
  const res = valid ? compareFees({ initial: i, annualContribution: c, returnPct: r, feeAPct: fa, feeBPct: fb, years: y }) : null;
  const cheaper = res ? (fa <= fb ? "A" : "B") : "A";

  const summary = res
    ? `After ${y} years: fund A (${fa}% fee) ${usd(res.a.finalBalance)}, fund B (${fb}% fee) ${usd(res.b.finalBalance)}. The fee gap costs ${usd(res.difference)}. Without any fee: ${usd(res.noFee.finalBalance)}.`
    : "";

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starting amount ($)">
          <NumberInput value={initial} onChange={setInitial} />
        </Field>
        <Field label="Added each year ($)" hint="Added at the start of every year">
          <NumberInput value={contribution} onChange={setContribution} />
        </Field>
        <Field label="Return before fees (% a year)">
          <input className="field" type="number" inputMode="decimal" value={returnPct} onChange={(e) => setReturnPct(e.target.value)} />
        </Field>
        <Field label="Years">
          <input className="field" type="number" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
        <Field label="Fund A annual fee (%)" hint="Expense ratio from the fund's prospectus">
          <input className="field" type="number" inputMode="decimal" value={feeA} onChange={(e) => setFeeA(e.target.value)} />
        </Field>
        <Field label="Fund B annual fee (%)">
          <input className="field" type="number" inputMode="decimal" value={feeB} onChange={(e) => setFeeB(e.target.value)} />
        </Field>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label={`Fund ${cheaper === "A" ? "A" : "B"} (lower fee) after ${valid ? y : "—"} years`} accent value={res ? usd((cheaper === "A" ? res.a : res.b).finalBalance) : "—"} />
        <Stat label={`Fund ${cheaper === "A" ? "B" : "A"} (higher fee)`} value={res ? usd((cheaper === "A" ? res.b : res.a).finalBalance) : "—"} />
        <Stat label="Cost of the fee gap" value={res ? usd(res.difference) : "—"} sub={res ? `${((res.difference / Math.max(1, (cheaper === "A" ? res.a : res.b).finalBalance)) * 100).toFixed(1)}% of the cheaper fund's balance` : undefined} />
        <Stat label="Without any fee" value={res ? usd(res.noFee.finalBalance) : "—"} />
        <Stat label="Lost to fees: A" value={res ? usd(res.costA) : "—"} sub={res ? `${((res.costA / res.noFee.finalBalance) * 100).toFixed(1)}% of the fee-free balance` : undefined} />
        <Stat label="Lost to fees: B" value={res ? usd(res.costB) : "—"} sub={res ? `${((res.costB / res.noFee.finalBalance) * 100).toFixed(1)}% of the fee-free balance` : undefined} />
      </div>

      {res ? (
        <div className="mt-6">
          <div className="mb-3">
            <DownloadCsv filename="investment-fee-balance-by-year" headers={["Year", "Fund A balance", "Fund B balance", "Gap (A minus B)"]} rows={res.a.path.map((v, i) => [i, v, res.b.path[i], v - res.b.path[i]])} />
          </div>
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-soft)] mb-2">Fund A balance by year</div>
          <AreaChart data={res.a.path} />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--ink-soft)]">
                  <th className="py-1.5 pr-3 font-medium">Year</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Fund A</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Fund B</th>
                  <th className="py-1.5 text-right font-medium">Gap</th>
                </tr>
              </thead>
              <tbody>
                {res.a.path.map((_, idx) => idx).filter((idx) => idx > 0 && (idx % 5 === 0 || idx === y || idx === 1)).map((idx) => (
                  <tr key={idx} className="border-t border-[var(--rule)]">
                    <td className="py-1.5 pr-3">{idx}</td>
                    <td className="py-1.5 pr-3 text-right">{usd(res.a.path[idx])}</td>
                    <td className="py-1.5 pr-3 text-right">{usd(res.b.path[idx])}</td>
                    <td className="py-1.5 text-right">{usd(Math.abs(res.a.path[idx] - res.b.path[idx]))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <ResultActions summary={summary} />
          </div>
        </div>
      ) : null}
    </ToolCard>
  );
}
