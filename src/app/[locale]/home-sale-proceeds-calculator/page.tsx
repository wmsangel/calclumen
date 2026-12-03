import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { HomeSaleCalculator } from "@/components/calculators/home-sale";

const SLUG = "home-sale-proceeds-calculator";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const calc = getCalc(SLUG)!;
  return pageMetadata({ locale, path: SLUG, title: calc.heading, description: calc.description, keywords: calc.keywords });
}

const content: CalcContent = {
  intro: [
    "The price you sell a house for is not what you walk away with. Between the sale price and your bank account sit the mortgage payoff, agent commissions, seller closing costs, transfer taxes, repairs and concessions you agree to — and, if you have owned the home long enough to have a large gain, federal capital gains tax. This home sale proceeds calculator lays all of it out: enter the expected price and what you owe, adjust the percentages to your market, and it shows your net cash at closing, the estimated tax on the gain and what is left after tax.",
    "Worked example: a home sold for $450,000 with a $250,000 mortgage payoff. At 5% commissions, 1.5% seller closing costs, 0.5% transfer tax and $3,000 of repairs, selling costs are $34,500 — 7.7% of the price — and cash at closing is $165,500. With a $280,000 purchase price and $20,000 of improvements, the taxable gain is $115,500, which is below the $250,000 exclusion for a main home, so no federal tax is owed and net after tax is also $165,500. Sell a house for $900,000 that cost $300,000 and the gain is $534,000: after the $250,000 exclusion, about $42,600 of federal tax at 15% comes into play.",
    "Two numbers drive most of the surprise: total selling costs (plan on roughly 6–10% of the price) and the capital gains exclusion, which lets most owners of a main home keep the first $250,000 of gain ($500,000 married filing jointly) tax-free if they lived there two of the last five years. Use the calculator before you list to see the price you actually need, and again when you compare offers with different concessions.",
  ],
  steps: [
    "Enter the expected sale price, your mortgage payoff and any other liens, plus repairs and concessions you expect to give.",
    "Set the commission, closing-cost and transfer-tax percentages for your area, then your purchase price and improvements if you want the tax estimate.",
    "Read cash at closing, the estimated tax on the gain and the net after tax; copy the result to compare offers.",
  ],
  methodology: [
    "Cash before tax = sale price − mortgage payoff − other liens − agent commissions − seller closing costs − transfer tax − repairs and concessions; commissions, closing costs and transfer tax are percentages of the sale price. The tax estimate follows IRC §121 and Form 8949/Schedule D logic: gain = sale price − selling costs − (purchase price + capital improvements). If the home was your main home for at least two of the last five years, up to $250,000 of gain ($500,000 married filing jointly) is excluded; the remainder is taxed at the long-term rate you enter (0%, 15% or 20% federal).",
    "Not modelled: the 3.8% net investment income tax on high incomes, state and local income tax, depreciation recapture for rental or home-office use, partial exclusions for moves due to work or health, prorated property tax and HOA dues, seller credits that differ by contract, and the timing of the payoff statement. Commission and cost percentages vary by market and negotiation; the defaults are typical planning figures, not quotes. A closing disclosure from your title company or a tax professional is the authority.",
  ],
  sources: [
    { label: "IRS Topic no. 701 — Sale of your home", url: "https://www.irs.gov/taxtopics/tc701" },
    { label: "IRS Publication 523 — Selling your home", url: "https://www.irs.gov/publications/p523" },
    { label: "CFPB — Closing disclosure explainer", url: "https://www.consumerfinance.gov/owning-a-home/closing-disclosure/" },
  ],
  faq: [
    { q: "How much does it cost to sell a house?", a: "Plan on roughly 6–10% of the sale price: agent commissions (often around 5% combined), seller closing costs of 1–2% for title, escrow and attorney fees, transfer taxes where they apply, plus repairs and concessions. The calculator totals them for your numbers." },
    { q: "Do I pay capital gains tax when I sell my house?", a: "Often not. If the home was your main residence for at least two of the last five years, the first $250,000 of gain is tax-free ($500,000 for married couples filing jointly). Only gain above that — or any gain on a second home or rental — is taxed, at 0%, 15% or 20% federally for long-term holdings." },
    { q: "What counts as a capital improvement?", a: "Work that adds value or extends the life of the home — an addition, a new roof, a kitchen remodel, new windows — adds to your cost basis and reduces the taxable gain. Routine repairs and maintenance, like repainting or fixing a leak, do not. Keep receipts." },
    { q: "When do I receive the money after the sale?", a: "At closing, usually the same day or within one to two business days: the title or escrow company pays off the mortgage and other liens from the proceeds and wires the remainder to you. Your closing disclosure shows the exact figure." },
    { q: "Can I use the proceeds to buy another home tax-free?", a: "Not as such — the old 1031-style deferral does not apply to a primary residence. The §121 exclusion is what shelters your gain, regardless of whether you buy again." },
  ],
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <CalcShell locale={locale} slug={SLUG} content={content}>
      <HomeSaleCalculator />
    </CalcShell>
  );
}
