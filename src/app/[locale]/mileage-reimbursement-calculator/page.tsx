import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { MileageReimbursementCalculator } from "@/components/calculators/mileage-reimbursement";

const SLUG = "mileage-reimbursement-calculator";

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
    "This mileage reimbursement calculator works out how much you can claim for driving, based on the miles you covered and the rate per mile. Choose the purpose of your trip to load the standard rate, or enter a custom rate if your organization uses a different figure.",
    "The presets are the US IRS standard mileage rates. For driving from 1 July to 31 December 2026 they are 76 cents per mile for business, 23.5 cents for medical or military moving, and 14 cents for charity; from 1 January to 30 June 2026 they were 72.5, 20.5 and 14 cents. Your reimbursement is the miles driven multiplied by the rate per mile.",
  ],
  steps: [
    "Enter the total miles driven and choose your currency.",
    "Pick the purpose of the trip and the period you drove in to load the matching standard rate.",
    "Choose Custom and type your own rate if your organization uses a different one.",
    "Read your reimbursement, the rate per mile and the miles used in the calculation.",
  ],
  sources: [
    { label: "IRS — Standard mileage rates (page last reviewed 28 July 2026)", url: "https://www.irs.gov/tax-professionals/standard-mileage-rates" },
  ],
  faq: [
    {
      q: "What are the 2026 IRS mileage rates?",
      a: "The rate changed mid-year. January to June 2026: 72.5 cents per mile for business, 20.5 cents for medical or military moving, 14 cents for charity. July to December 2026: 76, 23.5 and 14 cents. For 2025 they were 70, 21 and 14 cents.",
    },
    {
      q: "How is mileage reimbursement calculated?",
      a: "Multiply the number of miles driven by the rate per mile. For example, 100 business miles at 76 cents per mile is $76.",
    },
    {
      q: "Can I use a different rate?",
      a: "Yes. Select Custom and enter any rate per mile your employer or organization uses instead of the IRS standard rate.",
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
      <MileageReimbursementCalculator />
    </CalcShell>
  );
}
