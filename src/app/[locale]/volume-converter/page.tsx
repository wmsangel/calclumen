import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { VolumeConverter } from "@/components/calculators/volume-converter";
import { ConversionLinks } from "@/components/conversion-links";

const SLUG = "volume-converter";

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
    "This volume converter changes a quantity from one unit into another, covering both metric measures like litres and millilitres and US customary measures like gallons, quarts, pints, cups and fluid ounces. Enter a value, choose your units, and the result appears straight away.",
    "All conversions pass through a common base unit, the litre, so each answer is exact to the defined factor. One US gallon is 3.785411784 litres and one cubic metre is 1000 litres, which keeps cooking, fuel and container conversions consistent and reliable.",
  ],
  steps: [
    "Enter the volume you want to convert.",
    "Pick the unit to convert from.",
    "Pick the unit to convert to.",
    "Read the converted value, plus the full table of every supported unit.",
  ],
  methodology: [
    "US customary units follow NIST Guide to the SI, Appendix B.8: gallon 3.785412 L (exactly 3.785411784 L), quart and pint as 1/4 and 1/8 of it, plus the US cup and fluid ounce.",
    "The UK (imperial) gallon is 4.54609 cubic decimetres by the Weights and Measures Act 1985, Schedule 1, which is why UK and US gallons differ by about 20%.",
  ],
  sources: [
    { label: "NIST Guide to the SI, Appendix B.8: Factors for units listed alphabetically (checked 25 Dec 2026)", url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8" },
    { label: "Weights and Measures Act 1985, Schedule 1: imperial units, UK gallon, stone and pound (checked 25 Dec 2026)", url: "https://www.legislation.gov.uk/ukpga/1985/72/schedule/1" },
  ],
  faq: [
    {
      q: "How many millilitres are in a litre?",
      a: "There are exactly 1000 millilitres in a litre. So to convert litres to millilitres you multiply by 1000, and to go back you divide by 1000.",
    },
    {
      q: "Are these US or UK gallons?",
      a: "The gallon, quart, pint, cup and fluid ounce here are US customary units. One US gallon is about 3.785 litres, whereas a UK (imperial) gallon is larger at about 4.546 litres, so check which system your recipe or spec uses.",
    },
    {
      q: "How many cups are in a litre?",
      a: "Using the US cup of 236.588 millilitres, one litre is about 4.227 cups. Cup sizes vary by country, so this converter uses the US customary definition throughout.",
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
    <CalcShell
      locale={locale}
      slug={SLUG}
      content={{
        ...content,
        extra: <ConversionLinks locale={locale} converterSlug={SLUG} />,
      }}
    >
      <VolumeConverter />
    </CalcShell>
  );
}
