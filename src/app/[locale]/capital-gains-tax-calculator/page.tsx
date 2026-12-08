import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { CapitalGainsCalculator } from "@/components/calculators/capital-gains";

const SLUG = "capital-gains-tax-calculator";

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
    "This capital gains tax calculator estimates the federal (and optional state) tax on profit from selling an investment such as stocks, a fund, crypto or property. Enter what you paid (your cost basis) and what you sold it for, choose whether you held the asset for more or less than a year, and the calculator applies the 2026 federal rates for your filing status and income.",
    "The holding period matters enormously. A long-term gain — on an asset held more than one year — is taxed at the preferential 0%, 15% or 20% capital-gains rates. A short-term gain — held a year or less — is taxed as ordinary income at your marginal rate, which for most people is much higher. The calculator shows your gain, the tax, your after-tax profit and your effective rate so the difference is easy to see.",
  ],
  steps: [
    "Enter your purchase price (cost basis) and the sale price.",
    "Choose the holding period: long-term (over a year) or short-term.",
    "Pick your filing status and enter your taxable income for the year without this gain.",
    "Optionally add your state tax rate, then read the federal tax, total tax and after-tax profit.",
  ],
  methodology: [
    "The gain is placed on top of your other taxable income, so part of it can fall in one band and the rest in the next. Long-term gains use the 2026 maximum zero rate and 15% rate amounts; short-term gains use the 2026 ordinary income brackets. Both come from IRS Rev. Proc. 2025-32.",
    "Not included: the net investment income tax, the 25% and 28% rates for certain property and collectibles, married filing separately, and state rules beyond the single rate you enter.",
  ],
  sources: [
    { label: "IRS Rev. Proc. 2025-32 — tax year 2026 rate tables and capital gain amounts", url: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" },
    { label: "IRS Tax Topic 409 — Capital gains and losses", url: "https://www.irs.gov/taxtopics/tc409" },
  ],
  faq: [
    {
      q: "What's the difference between short-term and long-term capital gains?",
      a: "Long-term gains apply to assets you held for more than one year and are taxed at 0%, 15% or 20% depending on your income. Short-term gains apply to assets held for a year or less and are taxed at your ordinary income tax rate, which is usually higher — so holding just past the one-year mark can sharply cut the tax.",
    },
    {
      q: "How is my long-term capital-gains rate determined?",
      a: "It depends on your filing status and taxable income. For 2026, a single filer pays 0% on long-term gains while taxable income, including the gain, is no more than $49,450, 15% up to $545,500, and 20% above that. For married filing jointly the limits are $98,900 and $613,700; for head of household, $66,200 and $579,600.",
    },
    {
      q: "Does this include state taxes?",
      a: "Only if you enter a state rate. Most states tax capital gains as ordinary income (some, like Florida and Texas, have no state income tax). Enter your state's rate to fold it into the total. The federal figure uses 2026 brackets and is an estimate, not tax advice.",
    },
    {
      q: "What if I sold at a loss?",
      a: "If your sale price is below your cost basis you have a capital loss and owe no capital-gains tax. Losses offset other capital gains, and up to $3,000 of net loss can offset ordinary income each year, with any remainder carried forward to future years.",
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
      <CapitalGainsCalculator />
    </CalcShell>
  );
}
