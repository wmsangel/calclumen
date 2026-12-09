import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { InvestmentFeeCalculator } from "@/components/calculators/investment-fee";

const SLUG = "investment-fee-calculator";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const calc = getCalc(SLUG)!;
  return pageMetadata({ locale, path: SLUG, title: calc.heading, description: calc.description, keywords: calc.keywords });
}

const content: CalcContent = {
  intro: [
    "This investment fee calculator shows what a fund's annual fee, its expense ratio, costs you over the years. Enter a starting amount, an optional yearly contribution, the return you expect before fees and the number of years, then compare two funds with different fees. You see both final balances, the cost of the fee gap, how much each fund loses against a fee-free portfolio and a year-by-year table. It runs in your browser: nothing you type is sent anywhere.",
    "The SEC's Investor Bulletin on mutual fund fees makes the point with one example: $100,000 invested for 20 years at a 4% annual return. With annual fees of 0.25% the portfolio ends at about $208,000, with 0.50% at about $198,000 and with 1.00% at about $179,000. The bulletin says the fees in the second case consumed about $10,000 more, and in the third nearly $30,000 more, than the 0.25% fund. The calculator opens on exactly that case and reproduces it: $208,413 for fund A and $179,213 for fund B, a gap of $29,200.",
    "Fees look small because they are quoted as a percentage, but they are charged every year on the whole balance, including the growth you have already earned. That is why the gap widens each year: the table lists years 1, 5, 10, 15 and 20 so you can see it. Over those 20 years the 1.00% fund gives up about 18% of what a fee-free portfolio would have reached.",
    "Use it before choosing between two funds that track the same index, to see what an advisory fee adds on top of fund fees, or to check how much a long-held expensive fund has cost. The result depends on a steady return, which real markets do not deliver, so read it as a comparison of two fees rather than a forecast of your balance.",
  ],
  steps: [
    "Enter your starting amount and, if you will keep investing, the amount you add at the start of each year.",
    "Enter the return you expect before fees and the number of years. Use the same return for both funds to isolate the effect of the fee.",
    "Type each fund's annual fee as a percentage. The expense ratio is in the fee table near the front of the fund's prospectus.",
    "Read the two balances, the cost of the gap and the yearly table, and copy the result if you want to keep it.",
  ],
  extra: (
    <p className="text-[var(--ink-soft)] leading-relaxed">
      Fees are one half of the picture; the other is growth. To see how the same money compounds without fees, use the{" "}
      <Link href="/en/compound-interest-calculator" className="prose-link">
        compound interest calculator
      </Link>
      , or plan the withdrawal side with the{" "}
      <Link href="/en/retirement-savings-calculator" className="prose-link">
        retirement savings calculator
      </Link>
      .
    </p>
  ),
  methodology: [
    "The model follows the SEC bulletin: each year the portfolio earns the gross return and then the fund's annual operating expenses are taken as a percentage of assets, so the balance is multiplied by (1 + return) × (1 − fee). Contributions are added at the start of each year and grow from then on. With the bulletin's inputs this gives $208,413, $198,211 and $179,213 for fees of 0.25%, 0.50% and 1.00%; the bulletin rounds its own figures to $208,000, $198,000 and $179,000.",
    "Fund operating expenses are paid out of fund assets, so you pay them indirectly and they never appear on your statement as a line item. Shareholder fees are different and are not modelled: the bulletin lists sales loads, redemption, exchange, account and purchase fees, which are charged to you directly and disclosed in the same fee table. Taxes, an advisory fee charged outside the fund, trading costs and returns that change from year to year are also left out. The default return and fees are the bulletin's example, not a forecast or an average for any real fund.",
  ],
  sources: [
    { label: "SEC Office of Investor Education and Advocacy — Investor Bulletin: Mutual Fund Fees and Expenses", url: "https://www.sec.gov/files/ib_mutualfundfees.pdf" },
  ],
  faq: [
    {
      q: "What is an expense ratio?",
      a: "It is the share of a fund's assets taken each year to pay its operating costs, such as advisory fees, marketing and distribution, custody, administration, legal and accounting. A 0.50% expense ratio means $50 a year for every $10,000 invested. Funds pay these costs out of their assets, and the amount is shown in the fee table of the prospectus.",
    },
    {
      q: "How much do small fee differences matter?",
      a: "The SEC bulletin says even small differences in fees can add up to substantial differences in returns over time. In its example, $100,000 over 20 years at a 4% return ends at about $208,000 with a 0.25% fee and about $179,000 with a 1.00% fee. Enter the same numbers in the calculator to reproduce it.",
    },
    {
      q: "Are fund fees taken out of my account?",
      a: "Operating expenses are not. They are paid from the fund's assets, so they lower the fund's return before you see it and do not appear as a charge on your statement. Shareholder fees, such as a sales load or a redemption fee, are charged to you directly when you buy, sell or exchange shares.",
    },
    {
      q: "Where do I find a fund's fees?",
      a: "In the standardized fee table near the front of the prospectus, under the headings Shareholder Fees and Annual Fund Operating Expenses. If you buy through a financial professional, ask them to explain every charge that may apply to your investment.",
    },
    {
      q: "Does a higher fee ever pay off?",
      a: "Only if the fund earns more than a cheaper alternative by at least the difference in fees. The SEC bulletin puts it this way: a fund with high costs must perform better than a low-cost fund to generate the same returns for you. Enter a higher return for fund B to test that case.",
    },
    {
      q: "Does the calculator include taxes or advisory fees?",
      a: "No. It compares fund fees only. If you also pay an advisor a percentage of your assets, add that percentage to the fund's expense ratio to see the total drag.",
    },
  ],
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <CalcShell locale={locale} slug={SLUG} content={content}>
      <InvestmentFeeCalculator />
    </CalcShell>
  );
}
