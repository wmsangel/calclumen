import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { UkSelfAssessmentCalculator } from "@/components/calculators/uk-self-assessment";

const SLUG = "uk-self-assessment-tax-calculator";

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
    title: calc.heading,
    description: calc.description,
    keywords: calc.keywords,
  });
}

const content: CalcContent = {
  intro: [
    "This calculator estimates a sole trader's Self Assessment bill for the 2026/27 tax year (6 April 2026 to 5 April 2027) in England, Wales and Northern Ireland, and then shows when the money actually has to leave your account. You get Income Tax, Class 4 National Insurance, the bill after any tax already taken through PAYE, and a four-line timetable of payments on account and the balancing payment, which you can add to your calendar. It runs in your browser: the figures you type are not sent anywhere.",
    "Payments on account are the part that catches people out. HMRC asks for two advance payments towards the next tax bill, each equal to half of the last one, due on 31 January and 31 July. They are not required if last year's bill was under £1,000, or if more than 80% of the tax you owed was collected outside Self Assessment, for example through your tax code.",
    "Worked example: £40,000 of profit and no job alongside gives £5,486.00 of Income Tax and £1,645.80 of Class 4, a bill of £7,131.80. If last year's bill was £6,000, you pay £3,000 on 31 January 2027 and £3,000 on 31 July 2027. On 31 January 2028 you pay the £1,131.80 balance plus £3,565.90 on account for the following year, £4,697.70 in total, and another £3,565.90 on 31 July 2028.",
    "The first year is heavier. With the same profit and no earlier payments on account, 31 January 2028 brings the whole £7,131.80 plus the first £3,565.90 for the next year: £10,697.70 on one day. Putting money aside each month from your first invoices is the simplest protection.",
  ],
  steps: [
    "Enter your expected self-employed profit for 2026/27: turnover minus allowable expenses.",
    "Enter last year's (2025/26) Self Assessment bill, which sets the payments on account you make during 2026/27. Use 0 if this is your first year.",
    "If you also have a job, add the salary and the Income Tax already deducted from it.",
    "Read the amount due on 31 January 2028, check the timetable, and download the dates to your calendar if you want reminders.",
  ],
  extra: (
    <p className="text-[var(--ink-soft)] leading-relaxed">
      Working in the United States instead? Use the{" "}
      <Link href="/en/quarterly-estimated-tax-calculator" className="prose-link">
        quarterly estimated tax calculator
      </Link>
      . For VAT on your invoices there is a{" "}
      <Link href="/en/vat-calculator" className="prose-link">
        VAT calculator
      </Link>
      .
    </p>
  ),
  methodology: [
    "Income Tax uses the standard Personal Allowance of £12,570, reduced by £1 for every £2 of income above £100,000, then 20% on the next £37,700 (income from £12,571 to £50,270 with a full allowance), 40% up to £125,140 and 45% above it. Profit and salary are added together before the bands are applied.",
    "Class 4 National Insurance is 6% of profits between £12,570 and £50,270 and 2% of profits above £50,270. Class 2 contributions are not charged: GOV.UK says that with profits of £7,105 or more they are treated as having been paid.",
    "The bill is Income Tax plus Class 4 minus the Income Tax you enter as already deducted. Each payment on account is half of the previous bill. The balancing payment is this year's bill minus the two payments on account already made towards it.",
    "Not included: Scottish Income Tax, savings and dividend income, Capital Gains Tax, student loan repayments (GOV.UK adds both of these to the balancing payment), pension and Gift Aid relief, Marriage Allowance, the High Income Child Benefit Charge, losses and the annual maximum for National Insurance. Treat the result as an estimate and rely on your HMRC account or an accountant for the figure you pay. Rates and rules were read on GOV.UK on 8 December 2026.",
  ],
  sources: [
    { label: "GOV.UK — Income Tax rates and Personal Allowances (2026 to 2027)", url: "https://www.gov.uk/income-tax-rates" },
    { label: "GOV.UK — Self-employed National Insurance rates (2026 to 2027)", url: "https://www.gov.uk/self-employed-national-insurance-rates" },
    { label: "GOV.UK — Understand your Self Assessment tax bill: payments on account", url: "https://www.gov.uk/understand-self-assessment-bill/payments-on-account" },
    { label: "GOV.UK — Self Assessment tax returns: deadlines", url: "https://www.gov.uk/self-assessment-tax-returns/deadlines" },
    { label: "GOV.UK — Self Assessment tax returns: penalties", url: "https://www.gov.uk/self-assessment-tax-returns/penalties" },
    { label: "GOV.UK — HMRC interest rates for late and early payments (updated 6 November 2026)", url: "https://www.gov.uk/government/publications/rates-and-allowances-hmrc-interest-rates-for-late-and-early-payments/rates-and-allowances-hmrc-interest-rates" },
    { label: "GOV.UK — Timely payments in Income Tax Self Assessment, factsheet (updated 28 October 2026)", url: "https://www.gov.uk/government/publications/fiscal-events-2026-factsheets/timely-payments-in-income-tax-self-assessment-factsheet--2" },
  ],
  faq: [
    {
      q: "What are payments on account?",
      a: "Advance payments towards your next Self Assessment bill, including Class 4 National Insurance if you are self-employed. There are two a year, due by midnight on 31 January and 31 July, and each is half of the tax you owed last year. Anything still owed after them is settled with a balancing payment by 31 January following the tax year.",
    },
    {
      q: "Why is my January payment so much bigger than my tax bill?",
      a: "Because two things fall due on the same day: the balance for the year just ended and the first payment on account for the current one. In the first year, when nothing was paid in advance, that is the whole bill plus half of it again — £10,697.70 for the £40,000 example above.",
    },
    {
      q: "When do I not have to make payments on account?",
      a: "GOV.UK gives two cases: the tax you owed last year was less than £1,000, or you paid more than 80% of the tax you owed outside Self Assessment, for instance through your tax code. The calculator applies both tests to decide whether payments for 2027/28 would be due.",
    },
    {
      q: "Can I reduce my payments on account?",
      a: "Yes, if you know your bill will be lower than last year's. Ask HMRC online or by post with form SA303. If you reduce the payments and the bill turns out higher than expected, HMRC charges interest on the difference. The late payment interest rate is 8.00% from 24 November 2026.",
    },
    {
      q: "What happens if I file or pay late?",
      a: "Filing late costs £100 straight away; after 3 months £10 a day up to £900, and after 6 and 12 months a further 5% of the tax due or £300, whichever is greater. Paying late adds penalties of 5% of the unpaid tax at 30 days, 6 months and 12 months, plus interest.",
    },
    {
      q: "Do I still pay Class 2 National Insurance?",
      a: "Not if your profits are £7,105 or more: the contributions are treated as paid, which protects your National Insurance record. Below £7,105 you do not have to pay, but you can choose to pay voluntary Class 2 contributions at £3.65 a week for 2026/27.",
    },
    {
      q: "Are payments on account changing?",
      a: "HMRC says that from April 2029 people who make payments on account will pay smaller amounts more often during the tax year in which the income is earned. How often has not been decided, and the change affects when you pay, not how much tax you owe. The timetable on this page follows the current rules.",
    },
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
      <UkSelfAssessmentCalculator />
    </CalcShell>
  );
}
