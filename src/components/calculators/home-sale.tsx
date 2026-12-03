"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/format";
import { Field, Segmented, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { ResultActions } from "@/components/result-actions";
import { homeSale } from "@/lib/math/home-sale";

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const usd = (n: number) => formatMoney(Math.round(n), "USD");
const Pct = ({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) => (
  <Field label={label} hint={hint}>
    <input className="field" type="number" inputMode="decimal" step="0.1" value={value} onChange={(e) => onChange(e.target.value)} />
  </Field>
);

export function HomeSaleCalculator() {
  const [price, setPrice] = useState("450000");
  const [payoff, setPayoff] = useState("250000");
  const [liens, setLiens] = useState("0");
  const [comm, setComm] = useState("5");
  const [closing, setClosing] = useState("1.5");
  const [transfer, setTransfer] = useState("0.5");
  const [repairs, setRepairs] = useState("3000");
  const [bought, setBought] = useState("280000");
  const [impr, setImpr] = useState("20000");
  const [main, setMain] = useState<"yes" | "no">("yes");
  const [joint, setJoint] = useState<"single" | "joint">("single");
  const [rate, setRate] = useState("15");

  const p = num(price);
  const r =
    p > 0
      ? homeSale({
          salePrice: p,
          mortgagePayoff: num(payoff) || 0,
          otherLiens: num(liens) || 0,
          commissionPct: num(comm) || 0,
          closingCostPct: num(closing) || 0,
          transferTaxPct: num(transfer) || 0,
          repairsAndConcessions: num(repairs) || 0,
          purchasePrice: num(bought) || 0,
          improvements: num(impr) || 0,
          mainHome: main === "yes",
          joint: joint === "joint",
          gainTaxPct: num(rate) || 0,
        })
      : null;
  const summary = r
    ? `Home sale at ${usd(p)}: selling costs ${usd(r.totalSellingCosts)} (${r.costPct.toFixed(1)}%), cash before tax ${usd(r.netBeforeTax)}, estimated tax ${usd(r.tax)}, net after tax ${usd(r.netAfterTax)}.`
    : "";

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Expected sale price"><NumberInput value={price} onChange={setPrice} /></Field>
        <Field label="Mortgage payoff" hint="Remaining balance plus accrued interest"><NumberInput value={payoff} onChange={setPayoff} /></Field>
        <Field label="Other liens (HELOC, etc.)"><NumberInput value={liens} onChange={setLiens} /></Field>
        <Field label="Repairs and buyer concessions"><NumberInput value={repairs} onChange={setRepairs} /></Field>
        <Pct label="Agent commissions (% of price)" value={comm} onChange={setComm} hint="Listing + buyer agent combined" />
        <Pct label="Seller closing costs (%)" value={closing} onChange={setClosing} hint="Title, escrow, attorney, prorations: ~1–2%" />
        <Pct label="Transfer tax (%)" value={transfer} onChange={setTransfer} hint="Varies by state; 0 in many" />
        <Field label="Original purchase price"><NumberInput value={bought} onChange={setBought} /></Field>
        <Field label="Capital improvements" hint="Additions and major upgrades, not repairs"><NumberInput value={impr} onChange={setImpr} /></Field>
        <Field label="Main home for 2 of the last 5 years?">
          <Segmented<"yes" | "no"> value={main} onChange={setMain} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
        </Field>
        <Field label="Filing status">
          <Segmented<"single" | "joint"> value={joint} onChange={setJoint} options={[{ value: "single", label: "Single" }, { value: "joint", label: "Married filing jointly" }]} />
        </Field>
        <Pct label="Long-term capital gains rate (%)" value={rate} onChange={setRate} hint="0, 15 or 20% federal" />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Cash at closing, before tax" accent value={r ? usd(r.netBeforeTax) : "—"} sub={r ? `After ${usd(r.totalSellingCosts)} of selling costs (${r.costPct.toFixed(1)}% of price)` : undefined} />
        <Stat label="Estimated tax on the gain" value={r ? usd(r.tax) : "—"} sub={r ? `Gain ${usd(r.gain)} − exclusion ${usd(r.exclusion)} = taxable ${usd(r.taxableGain)}` : undefined} />
        <Stat label="Net after tax" value={r ? usd(r.netAfterTax) : "—"} />
        <Stat label="Agent commissions" value={r ? usd(r.commission) : "—"} />
        <Stat label="Closing costs + transfer tax" value={r ? usd(r.closingCosts + r.transferTax) : "—"} />
        <Stat label="Mortgage + liens paid off" value={r ? usd((num(payoff) || 0) + (num(liens) || 0)) : "—"} />
      </div>
      {r ? <div className="mt-4"><ResultActions summary={summary} /></div> : null}
    </ToolCard>
  );
}
