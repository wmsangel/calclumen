"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { Field, Segmented, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { ResultActions } from "@/components/result-actions";
import { track } from "@/lib/track";
import { planMaintenance, type VehicleType } from "@/lib/math/car-maintenance";

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const usd = (n: number) => formatMoney(Math.round(n), "USD");
const mi = (n: number) => n.toLocaleString("en-US");

const AAA_CENTS: Partial<Record<VehicleType, number>> = { compact: 10.23, suv: 11.64, hybrid: 9.75, ev: 10.07 };
const AAA_CLASS: Partial<Record<VehicleType, string>> = { compact: "small sedan", suv: "compact SUV", hybrid: "hybrid vehicle", ev: "electric vehicle" };

export function CarMaintenanceCalculator() {
  const [type, setType] = useState<VehicleType>("compact");
  const [age, setAge] = useState("5");
  const [odo, setOdo] = useState("62000");
  const [annual, setAnnual] = useState("12000");

  const a = num(age), o = num(odo), m = num(annual);
  const valid = a >= 0 && o >= 0 && m > 0;
  const r = valid ? planMaintenance({ type, ageYears: a, odometer: o, annualMiles: m }) : null;
  const sorted = r ? [...r.lines].sort((x, y) => x.milesUntilDue - y.milesUntilDue) : [];
  const summary = r
    ? `Car maintenance estimate (${type}, ${a} yr, ${mi(o)} mi, ${mi(m)} mi/yr): ${usd(r.totalAnnual)} per year (${usd(r.perMonth)}/month, ${r.centsPerMile.toFixed(1)}¢/mile) — scheduled ${usd(r.scheduledAnnual)} + repair reserve ${usd(r.repairReserveAnnual)}.`
    : "";

  function printLog() {
    track("print", { tool: "car-maintenance-cost-calculator", item: "maintenance-log" });
    track("download", { tool: "car-maintenance-cost-calculator", format: "print" });
    document.body.setAttribute("data-print-log", "1");
    const done = () => {
      document.body.removeAttribute("data-print-log");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vehicle type">
          <Segmented<VehicleType>
            value={type}
            onChange={setType}
            options={[
              { value: "compact", label: "Compact" },
              { value: "suv", label: "SUV / truck" },
              { value: "hybrid", label: "Hybrid" },
              { value: "ev", label: "EV" },
              { value: "luxury", label: "Luxury" },
            ]}
          />
        </Field>
        <Field label="Vehicle age (years)">
          <input className="field" type="number" inputMode="decimal" min={0} value={age} onChange={(e) => setAge(e.target.value)} />
        </Field>
        <Field label="Current odometer (miles)">
          <NumberInput value={odo} onChange={setOdo} />
        </Field>
        <Field label="Miles driven per year">
          <NumberInput value={annual} onChange={setAnnual} />
        </Field>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Estimated cost per year" accent value={r ? usd(r.totalAnnual) : "—"} sub={r ? `${usd(r.perMonth)} a month · ${r.centsPerMile.toFixed(1)}¢ per mile` : undefined} />
        <Stat label="Scheduled maintenance" value={r ? usd(r.scheduledAnnual) : "—"} sub="Fluids, filters, brakes, battery, tires — averaged per year" />
        <Stat label="Repair reserve" value={r ? usd(r.repairReserveAnnual) : "—"} sub={r ? `Unscheduled repairs, higher for a ${a}-year-old car` : undefined} />
      </div>

      {r && AAA_CENTS[type] ? (
        <p className="mt-3 text-sm text-[var(--ink-soft)]">
          For comparison, AAA&apos;s 2025 Your Driving Costs study puts maintenance, repair and tires for a{" "}
          {AAA_CLASS[type]} at {AAA_CENTS[type]}¢ per mile (15,000 miles a year, five years); this estimate is{" "}
          {r.centsPerMile.toFixed(1)}¢.
        </p>
      ) : null}

      {r ? (
        <div className="mt-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-soft)] mb-2">What is due next, soonest first</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--ink-soft)]">
                  <th className="py-1.5 pr-3 font-medium">Service</th>
                  <th className="py-1.5 pr-3 font-medium">Every</th>
                  <th className="py-1.5 pr-3 font-medium">Next at</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Typical cost</th>
                  <th className="py-1.5 text-right font-medium">Per year</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((l) => (
                  <tr key={l.id} className="border-t border-[var(--rule)]">
                    <td className="py-1.5 pr-3">{l.name}</td>
                    <td className="py-1.5 pr-3 text-[var(--ink-soft)]">{mi(l.intervalMiles)} mi / {l.intervalMonths} mo</td>
                    <td className="py-1.5 pr-3">{mi(l.nextDueMiles)} mi <span className="text-[var(--ink-soft)]">(in {mi(l.milesUntilDue)})</span></td>
                    <td className="py-1.5 pr-3 text-right">{usd(l.cost)}</td>
                    <td className="py-1.5 text-right font-medium">{usd(l.annualCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">Typical US shop prices for the vehicle class; your quote will differ. Intervals use whichever comes first, miles or months.</p>
          <div className="mt-4 flex flex-wrap gap-2 no-print">
            <ResultActions summary={summary} />
            <button type="button" onClick={printLog} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)] transition-colors">
              <Printer size={15} className="text-[var(--ink-soft)]" /> Print maintenance log
            </button>
          </div>
        </div>
      ) : null}

      {r ? (
        <div className="log-print" aria-hidden="true">
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Vehicle maintenance log</h2>
          <p style={{ fontSize: 11, margin: "4px 0 10px" }}>
            Vehicle: __________________ · Plate/VIN: __________________ · Odometer at start: {mi(o)} mi · Planned: {mi(m)} mi/year
          </p>
          <table>
            <thead>
              <tr><th>Service</th><th>Interval</th><th>Next due (mi)</th><th>Date done</th><th>Odometer</th><th>Shop</th><th>Cost</th></tr>
            </thead>
            <tbody>
              {sorted.flatMap((l) => [0, 1].map((k) => (
                <tr key={`${l.id}-${k}`}>
                  <td>{k === 0 ? l.name : ""}</td>
                  <td>{k === 0 ? `${mi(l.intervalMiles)} mi / ${l.intervalMonths} mo` : ""}</td>
                  <td>{k === 0 ? mi(l.nextDueMiles) : ""}</td>
                  <td></td><td></td><td></td><td></td>
                </tr>
              )))}
            </tbody>
          </table>
          <p style={{ fontSize: 10, marginTop: 8 }}>Generated at calclumen.com — figures are planning defaults; follow your owner&apos;s manual.</p>
        </div>
      ) : null}
    </ToolCard>
  );
}
