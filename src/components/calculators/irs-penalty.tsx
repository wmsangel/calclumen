"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/format";
import { Field, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { ResultActions } from "@/components/result-actions";
import { irsPenalty } from "@/lib/math/irs-penalty";

const usd = (n: number) => formatMoney(n, "USD");

export function IrsPenaltyCalculator() {
  const [tax, setTax] = useState("5000");
  const [payDue, setPayDue] = useState("2026-04-15");
  const [extended, setExtended] = useState(false);
  const [extDue, setExtDue] = useState("2026-10-15");
  const [filed, setFiled] = useState("2026-08-20");
  const [paid, setPaid] = useState("2026-08-20");

  const amount = tax.trim() === "" ? NaN : Number(tax);
  const r = irsPenalty({ unpaidTax: amount, payDue, fileDue: extended ? extDue : payDue, filed, paid });
  const interestKnown = r ? Number.isFinite(r.interest) : false;
  const truncated = r ? paid > r.interestThrough : false;

  const summary = r
    ? `IRS estimate for ${usd(amount)} unpaid tax due ${payDue}: failure-to-file ${usd(r.failureToFile)}, failure-to-pay ${usd(r.failureToPay)}${interestKnown ? `, interest ${usd(r.interest)}` : ""}, total ${usd(r.total)}. calclumen.com`
    : "";

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Unpaid tax ($)" hint="Tax still owed on the return after withholding and credits">
          <NumberInput value={tax} onChange={setTax} />
        </Field>
        <Field label="Original due date" hint="15 April for most 1040 filers">
          <input className="field" type="date" value={payDue} onChange={(e) => setPayDue(e.target.value)} />
        </Field>
        <Field label="Date you filed (or will file)">
          <input className="field" type="date" value={filed} onChange={(e) => setFiled(e.target.value)} />
        </Field>
        <Field label="Date you paid (or will pay)">
          <input className="field" type="date" value={paid} onChange={(e) => setPaid(e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={extended} onChange={(e) => setExtended(e.target.checked)} />
          I filed for an extension of time to file
        </label>
        {extended ? (
          <Field label="Extended filing deadline" hint="An extension moves the filing date, not the payment date">
            <input className="field" type="date" value={extDue} onChange={(e) => setExtDue(e.target.value)} />
          </Field>
        ) : null}
      </div>

      {r ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Stat label="Estimated total to pay" accent value={usd(r.total)} sub={`Tax ${usd(amount)} plus penalties${interestKnown ? " and interest" : ""}`} />
            <Stat
              label="Failure-to-file penalty"
              value={usd(r.failureToFile)}
              sub={r.filingMonths === 0 ? "Filed on time" : `${r.filingMonths} month${r.filingMonths === 1 ? "" : "s"} late${r.minimumApplied ? "; minimum penalty applied" : ""}`}
            />
            <Stat
              label="Failure-to-pay penalty"
              value={usd(r.failureToPay)}
              sub={r.paymentMonths === 0 ? "Paid on time" : `${r.paymentMonths} month${r.paymentMonths === 1 ? "" : "s"} late`}
            />
            <Stat
              label="Interest on the tax"
              value={interestKnown ? usd(r.interest) : "not estimated"}
              sub={
                !interestKnown
                  ? "Published rates here start in 2023"
                  : truncated
                  ? `Counted only through ${r.interestThrough}; later rates are not published yet`
                  : "Daily compounding at the IRS quarterly rate"
              }
            />
          </div>
          <p className="mt-4 text-sm text-[var(--ink-soft)]">
            An estimate, not an IRS bill. Interest is also charged on penalties and is not included here. State penalties are separate. The IRS notice is the figure that counts.
          </p>
          <div className="mt-4">
            <ResultActions summary={summary} />
          </div>
        </>
      ) : (
        <p className="mt-5 text-sm text-[var(--bad)]">Enter the unpaid tax and valid dates. The due date must be in 2023 or later, and an extended deadline cannot be earlier than the original one.</p>
      )}
    </ToolCard>
  );
}
