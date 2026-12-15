import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { IrsPenaltyCalculator } from "@/components/calculators/irs-penalty";

const SLUG = "irs-penalty-calculator";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const calc = getCalc(SLUG)!;
  return pageMetadata({
    locale,
    path: SLUG,
    title: "IRS Late Filing & Payment Penalty Calculator",
    description: calc.description,
    keywords: calc.keywords,
  });
}

const content: CalcContent = {
  intro: [
    "Missed the April deadline? This calculator estimates what the IRS adds for filing late and for paying late on an individual return: the failure-to-file penalty, the failure-to-pay penalty and the interest on the unpaid tax. Enter the tax still owed, the original due date and the dates you file and pay. The figures stay in your browser.",
    "The two penalties work differently. Filing late costs 5% of the unpaid tax for each month or part of a month, up to 25%. Paying late costs 0.5% per month, also up to 25%. When both run in the same month, the filing penalty drops by the payment penalty, so the two together are 5% for that month, not 5.5%. Filing is by far the more expensive of the two, which is why it pays to file on time even when you cannot pay.",
    "Worked example: $5,000 of tax due on 15 April 2026, with the return filed and paid on 20 August 2026. That is five months late, counting the part month. The filing penalty is 4.5% a month for five months, $1,125, and the payment penalty is 0.5% a month, $125. Together they are $1,250, 25% of the tax, before interest.",
    "An extension helps with only one of the two. It moves the filing deadline, typically to 15 October, so no filing penalty applies until then. The tax was still due in April, so the payment penalty and interest keep running from the original date.",
  ],
  steps: [
    "Enter the tax still unpaid: the amount on your return after withholding, estimated payments and refundable credits.",
    "Set the original due date. For most people that is 15 April; use the real date if it moved because of a weekend or disaster relief.",
    "Enter the dates you filed and paid, or plan to. Tick the extension box if you asked for more time to file.",
    "Read each penalty, the interest and the total, and compare with the IRS notice when it arrives.",
  ],
  faq: [
    { q: "What is the failure-to-file penalty?", a: "5% of the unpaid tax for each month or part of a month the return is late, to a maximum of 25%. The IRS does not apply it if you can show the delay was due to reasonable cause." },
    { q: "What is the failure-to-pay penalty?", a: "0.5% of the unpaid tax for each month or part of a month it stays unpaid, to a maximum of 25%. The rate falls to 0.25% a month during an approved payment plan if you filed on time, and rises to 1% a month after a notice of intent to levy if you do not pay within 10 days. This calculator uses the 0.5% rate." },
    { q: "Is there a minimum penalty for filing late?", a: "Yes, for individual returns more than 60 days late. For returns due after 31 December 2025 the minimum is $525 or 100% of the unpaid tax, whichever is less. It was $510 for 2025 due dates and $485 for 2024." },
    { q: "How is IRS interest calculated?", a: "It compounds daily on the unpaid amount at the rate the IRS publishes each quarter. For individual underpayments the 2026 rates are 7% for January to March, 6% for April to June and 7% for July to December. Interest is also charged on penalties, which this estimate does not include." },
    { q: "Does an extension stop the penalties?", a: "It stops the filing penalty until the extended deadline. It does not give more time to pay, so the failure-to-pay penalty and interest still run from the original due date." },
    { q: "Does this cover the estimated tax underpayment penalty?", a: "No. That penalty applies when too little tax was paid through the year by withholding or quarterly instalments, and it is worked out on Form 2210 from the amounts and dates of each instalment. The IRS says you may avoid it if you owe less than $1,000, or paid at least 90% of this year's tax or 100% of last year's (110% if your adjusted gross income was over $150,000)." },
    { q: "What if the penalty is wrong or unfair?", a: "Read the notice and reply by the date on it. The IRS may remove penalties for reasonable cause; the notice explains how to ask." },
  ],
  methodology: [
    "Months late are counted from the due date, and any part of a month counts as a full month. The filing penalty runs for at most five months at 5%, reduced by 0.5% in months where the payment penalty also applies. If the return is more than 60 days late, the larger of that figure and the minimum penalty is used. The payment penalty is 0.5% a month to a cap of 25%.",
    "Interest is compounded daily from the day after the due date to the date of payment, using the underpayment rate for each quarter from 2023 to 2026 and counting 365 days a year (366 in 2024). Rates after 31 December 2026 are not yet published, so interest stops there. Penalties are computed on one unpaid amount paid in one payment; partial payments, state penalties and interest on penalties are not modelled.",
  ],
  sources: [
    { label: "IRS — Failure to File Penalty", url: "https://www.irs.gov/payments/failure-to-file-penalty" },
    { label: "IRS — Failure to Pay Penalty", url: "https://www.irs.gov/payments/failure-to-pay-penalty" },
    { label: "IRS — Quarterly Interest Rates", url: "https://www.irs.gov/payments/quarterly-interest-rates" },
    { label: "IRS — Underpayment of Estimated Tax by Individuals Penalty", url: "https://www.irs.gov/payments/underpayment-of-estimated-tax-by-individuals-penalty" },
  ],
};

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <CalcShell locale={locale} slug={SLUG} content={content}>
      <IrsPenaltyCalculator />
      <p className="mt-6 text-sm text-[var(--ink-soft)] leading-relaxed">
        Paying as you go avoids the underpayment penalty: work out the instalments with the{" "}
        <Link href={`/${locale}/quarterly-estimated-tax-calculator`} className="prose-link">
          quarterly estimated tax calculator
        </Link>
        , or check the underlying bill with the{" "}
        <Link href={`/${locale}/income-tax-calculator`} className="prose-link">
          income tax calculator
        </Link>
        .
      </p>
    </CalcShell>
  );
}
