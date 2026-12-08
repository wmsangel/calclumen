"use client";

import { useState } from "react";
import { CURRENCIES, formatMoney, formatNumber } from "@/lib/format";
import { Field, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { MILEAGE_PERIOD_LABEL, MILEAGE_RATES, type MileagePeriod, type MileagePurpose } from "@/lib/math/mileage";

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

type Purpose = MileagePurpose | "custom";

export function MileageReimbursementCalculator() {
  const [miles, setMiles] = useState("100");
  const [purpose, setPurpose] = useState<Purpose>("business");
  const [customRate, setCustomRate] = useState("0.76");
  const [period, setPeriod] = useState<MileagePeriod>("2026-h2");
  const [currency, setCurrency] = useState("USD");

  const preset = MILEAGE_RATES[period];
  const rate = purpose === "custom" ? num(customRate) : preset[purpose];
  const cents = (v: number) => `${+(v * 100).toFixed(1)}¢`;
  const m = num(miles);
  const valid = m >= 0 && rate >= 0 && Number.isFinite(m) && Number.isFinite(rate);

  const money = (v: number) => formatMoney(v, currency);
  const reimbursement = valid ? m * rate : null;

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Miles driven">
          <div className="flex gap-2">
            <NumberInput value={miles} onChange={setMiles} />
            <select
              className="field w-24"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </Field>
        <Field label="Purpose">
          <select
            className="field"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as Purpose)}
            aria-label="Purpose"
          >
            <option value="business">Business ({cents(preset.business)})</option>
            <option value="medical">Medical or military moving ({cents(preset.medical)})</option>
            <option value="charity">Charity ({cents(preset.charity)})</option>
            <option value="custom">Custom</option>
          </select>
        </Field>
        <Field label="When you drove" hint="The IRS rate changed on 1 July 2026">
          <select
            className="field"
            value={period}
            onChange={(e) => setPeriod(e.target.value as MileagePeriod)}
            aria-label="When you drove"
          >
            {(Object.keys(MILEAGE_PERIOD_LABEL) as MileagePeriod[]).map((p) => (
              <option key={p} value={p}>
                {MILEAGE_PERIOD_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        {purpose === "custom" ? (
          <Field label="Rate per mile">
            <input
              className="field"
              type="number"
              inputMode="decimal"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
            />
          </Field>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat
          label="Reimbursement"
          accent
          value={reimbursement !== null ? money(reimbursement) : "—"}
        />
        <Stat
          label="Rate per mile"
          value={valid ? cents(rate) : "—"}
        />
        <Stat label="Miles" value={valid ? formatNumber(m, 0) : "—"} />
      </div>
    </ToolCard>
  );
}
