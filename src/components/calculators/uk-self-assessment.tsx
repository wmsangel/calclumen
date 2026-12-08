"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { Field, Stat, ToolCard } from "@/components/ui";
import { NumberInput } from "@/components/number-input";
import { ResultActions } from "@/components/result-actions";
import { track } from "@/lib/track";
import { buildIcs } from "@/lib/ics";
import { UK_TAX_YEAR, ukSelfAssessment } from "@/lib/math/uk-self-assessment";

const SLUG = "uk-self-assessment-tax-calculator";
const num = (s: string) => (s.trim() === "" ? 0 : Number(s));
const gbp = (n: number) => `${n < 0 ? "−" : ""}${formatMoney(Math.abs(n), "GBP")}`;

const REASON = {
  required: "Half of this year's bill",
  "under-1000": "Not required: the bill is under £1,000",
  "collected-at-source": "Not required: more than 80% was collected at source",
} as const;

export function UkSelfAssessmentCalculator() {
  const [profit, setProfit] = useState("40000");
  const [employment, setEmployment] = useState("0");
  const [atSource, setAtSource] = useState("0");
  const [previous, setPrevious] = useState("6000");

  const r = ukSelfAssessment({
    profit: num(profit),
    employment: num(employment),
    taxAtSource: num(atSource),
    previousBill: num(previous),
  });

  const rows = [
    { date: "2027-01-31", label: "31 January 2027", what: "First payment on account for 2026/27", amount: r.currentPoaEach },
    { date: "2027-07-31", label: "31 July 2027", what: "Second payment on account for 2026/27", amount: r.currentPoaEach },
    {
      date: "2028-01-31",
      label: "31 January 2028",
      what: "Balancing payment for 2026/27 plus first payment on account for 2027/28",
      amount: r.january2028,
    },
    { date: "2028-07-31", label: "31 July 2028", what: "Second payment on account for 2027/28", amount: r.july2028 },
  ];

  function downloadIcs() {
    const ics = buildIcs(
      rows
        .filter((row) => row.amount > 0)
        .map((row) => ({
          uid: `uk-sa-${row.date}`,
          date: row.date,
          summary: `HMRC Self Assessment: ${gbp(row.amount)}`,
          description: `${row.what}. Estimate from calclumen.com/en/${SLUG}. Check the amount in your HMRC account. Not tax advice.`,
          remindDays: [14, 3],
        })),
      "Self Assessment payments",
    );
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "self-assessment-payment-dates.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("download", { tool: SLUG, format: "ics" });
  }

  const summary = `Self Assessment ${UK_TAX_YEAR}: bill ${gbp(r.bill)} (Income Tax ${gbp(r.incomeTax)}, Class 4 ${gbp(r.class4)}). Due 31 January 2028: ${gbp(r.january2028)}; 31 July 2028: ${gbp(r.july2028)}.`;

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Self-employed profit, ${UK_TAX_YEAR} (£)`} hint="Turnover minus allowable expenses">
          <NumberInput value={profit} onChange={setProfit} />
        </Field>
        <Field label="Last year's Self Assessment bill (£)" hint="Your 2025/26 bill; 0 if this is your first year">
          <NumberInput value={previous} onChange={setPrevious} />
        </Field>
        <Field label="Salary taxed through PAYE (£)" hint="0 if you have no job alongside">
          <NumberInput value={employment} onChange={setEmployment} />
        </Field>
        <Field label="Income Tax already deducted (£)" hint="From your P60 or payslips">
          <NumberInput value={atSource} onChange={setAtSource} />
        </Field>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          label="Due 31 January 2028"
          accent
          value={gbp(r.january2028)}
          sub={`Balancing ${gbp(r.balancing)} + payment on account ${gbp(r.nextPoaEach)}`}
        />
        <Stat label={`Self Assessment bill ${UK_TAX_YEAR}`} value={gbp(r.bill)} sub={`Total ${gbp(r.totalLiability)} less ${gbp(r.totalLiability - r.bill)} deducted at source`} />
        <Stat label="Next payments on account" value={r.nextPoaRequired ? `2 × ${gbp(r.nextPoaEach)}` : "None"} sub={REASON[r.nextPoaReason]} />
        <Stat label="Income Tax" value={gbp(r.incomeTax)} sub={`Personal Allowance ${gbp(r.personalAllowance)}; taxable ${gbp(r.taxableIncome)}`} />
        <Stat label="Class 4 National Insurance" value={gbp(r.class4)} sub="6% from £12,570 to £50,270, then 2%" />
        <Stat label="Set aside each month" value={gbp(Math.max(0, r.bill) / 12)} sub="This year's bill spread over 12 months" />
      </div>

      {r.reducedPoaEach !== null ? (
        <p className="mt-4 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] px-3 py-2 text-sm">
          This year&apos;s estimate is lower than last year&apos;s bill. You can ask HMRC (online or form SA303) to
          reduce each 2026/27 payment on account from {gbp(r.currentPoaEach)} to about {gbp(r.reducedPoaEach)}. If you
          reduce too far, interest is charged on the difference.
        </p>
      ) : null}

      <div className="mt-5">
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-soft)] mb-2">Payment timetable</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--ink-soft)]">
                <th className="py-1.5 pr-3 font-medium">Due</th>
                <th className="py-1.5 pr-3 font-medium">Payment</th>
                <th className="py-1.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.date} className="border-t border-[var(--rule)]">
                  <td className="py-1.5 pr-3 whitespace-nowrap">
                    <time dateTime={row.date}>{row.label}</time>
                  </td>
                  <td className="py-1.5 pr-3 text-[var(--ink-soft)]">{row.what}</td>
                  <td className="py-1.5 text-right whitespace-nowrap">{gbp(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-[var(--ink-soft)]">
          A balancing payment for 2025/26, also due 31 January 2027, is not included: it depends on what you have already
          paid. A negative amount means HMRC would owe you money.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <ResultActions summary={summary} />
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)] transition-colors"
          >
            <CalendarPlus size={15} className="text-[var(--ink-soft)]" /> Add payment dates to my calendar (.ics)
          </button>
        </div>
      </div>
    </ToolCard>
  );
}
