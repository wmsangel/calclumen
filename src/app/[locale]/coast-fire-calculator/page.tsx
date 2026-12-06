import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { CoastFireCalculator } from "@/components/calculators/coast-fire";

const SLUG = "coast-fire-calculator";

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
    "Coast FIRE is the point where your invested savings can grow on their own to a full FIRE nest egg by your target retirement age — so you can stop contributing and still retire on schedule. This Coast FIRE calculator finds that number today, checks whether you have already reached it, and shows how your balance would compound with no further contributions.",
    "The math starts with your FIRE number (annual spending ÷ safe withdrawal rate), then discounts it back to today at your assumed real return: coast number = FIRE ÷ (1 + r)^n, where n is years until retirement. If your current portfolio is already at or above that coast number, you have achieved Coast FIRE.",
    "Worked example with the defaults on this page: age 30, retire at 60, $40,000 of annual spending and a 4% safe withdrawal rate → FIRE number $1,000,000. At a 5% real return, the coast number today is $1,000,000 ÷ 1.05^30 = $231,377. With $50,000 invested and no further contributions, the projected balance at 60 is about $216,097 — a shortfall versus the FIRE number, so you are not coasting yet.",
  ],
  steps: [
    "Enter your current age, target retirement age and the annual spending you want the portfolio to cover in retirement (today's dollars).",
    "Set the safe withdrawal rate (4% is common), your expected real annual return and your current invested savings. Optionally add an annual contribution to estimate years until you hit the coast number.",
    "Read the FIRE number, today's coast number, whether Coast FIRE is achieved, the projected balance at retirement with no further contributions, and the year-by-year path.",
  ],
  methodology: [
    "FIRE number = annual spending ÷ (safe withdrawal rate ÷ 100). Coast number today = FIRE number ÷ (1 + real return)^n, with n = retirement age − current age. Projected balance at retirement with no further contributions = current savings × (1 + real return)^n; the shortfall or surplus is that projection minus the FIRE number. Years until coast with continued contributions are solved month by month: each month the balance grows at the equivalent monthly real rate and receives 1/12 of the annual contribution, until it reaches today's coast number (capped at 80 years).",
    "Not modelled: taxes on contributions or withdrawals, sequence-of-returns risk, Social Security or pension income, changing spending in retirement, and inflation as a separate input — the return field is already a real (after-inflation) rate, so spending and balances stay in today's dollars. Past market returns do not guarantee future results; this is a planning estimate, not advice.",
  ],
  sources: [
    {
      label: "Bogleheads wiki — Trinity study (safe withdrawal rates)",
      url: "https://www.bogleheads.org/wiki/Trinity_study",
    },
    {
      label: "U.S. SEC Investor.gov — Compound interest",
      url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/compound-interest",
    },
    {
      label: "U.S. SEC Investor.gov — Asset allocation",
      url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/asset-allocation",
    },
  ],
  faq: [
    {
      q: "What is Coast FIRE?",
      a: "Coast FIRE means you have already saved enough that, if you never contribute another dollar and your investments earn your assumed real return, the balance will reach your FIRE number by the retirement age you chose. You can 'coast' on compounding alone while covering living costs from work income.",
    },
    {
      q: "How is Coast FIRE different from lean FIRE or fat FIRE?",
      a: "Lean and fat FIRE describe how large the FIRE number is (a frugal versus a generous spending target). Coast FIRE is about timing: you may still work for income, but you no longer need to fund the portfolio. The same calculator works for lean or fat targets — just change annual spending.",
    },
    {
      q: "What return should I assume for Coast FIRE?",
      a: "Use a real (inflation-adjusted) return, because spending is entered in today's dollars. A long-run stock-heavy portfolio is often modelled around 4–7% real; 5% is a common middle case. Lower returns raise the coast number; higher returns lower it.",
    },
    {
      q: "Does Coast FIRE ignore Social Security?",
      a: "Yes. This model funds retirement spending entirely from the portfolio at your chosen safe withdrawal rate. Social Security, pensions or rental income would reduce the spending the portfolio must cover — lower the spending input if you want to reflect those, rather than treating them inside the formula.",
    },
    {
      q: "Can I coast at 30?",
      a: "Yes, if your savings already meet the coast number for your retirement age and assumed return. At 30 with a 60 retirement age, 5% real return and a $1,000,000 FIRE number, that coast number is $231,377. Hitting it early is uncommon but mathematically the same rule.",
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
      <CoastFireCalculator />
    </CalcShell>
  );
}
