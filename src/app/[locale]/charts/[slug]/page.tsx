import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { absUrl, SITE_NAME } from "@/lib/seo/site";
import { kgToLbsSheets } from "@/lib/charts";
import { ChartSheets } from "@/components/chart-sheets";
import { ToolEvents } from "@/components/tool-events";
import { PageSources } from "@/components/page-sources";
import { AdSlot } from "@/components/ad-slot";

export const dynamicParams = false;

const SLUGS = ["kg-to-lbs"] as const;

export function generateStaticParams() {
  return locales.flatMap((locale) => SLUGS.map((slug) => ({ locale, slug })));
}

const SOURCES = [
  {
    label: "NIST Guide to the SI, Appendix B.8: Factors for units listed alphabetically",
    url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8",
  },
];
const NOTE =
  "The pound is defined as exactly 0.45359237 kg and the avoirdupois ounce as one sixteenth of a pound (28.349523125 g), so every figure on the sheets is computed from those exact factors and then rounded for display.";

const FAQ = [
  {
    q: "How many pounds are in a kilogram?",
    a: "One kilogram is 2.20462 pounds. For a quick estimate, double the kilograms and add 10% of the result: 50 kg is about 110 lb, and the exact value is 110.2 lb.",
  },
  {
    q: "How do I convert pounds to kilograms?",
    a: "Multiply the pounds by 0.453592, or divide by 2.20462. For example, 150 lb is 68.0 kg. Sheet 2 lists every pound up to 100 lb and then every 5 lb up to 300 lb.",
  },
  {
    q: "Can I print this chart?",
    a: "Yes. Choose a sheet, then press Print or save as PDF; the buttons and the rest of the page are hidden in print, so only the table is printed. You can also download the sheet as a PNG image or a CSV file. Everything is built in your browser and nothing is uploaded.",
  },
  {
    q: "Why are the pound values rounded?",
    a: "A kilogram is about 2.2046226218 pounds, and the decimals never terminate. The sheets round to one decimal place, which is enough for body weight, luggage and parcels.",
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !SLUGS.includes(slug as (typeof SLUGS)[number])) return {};
  return pageMetadata({
    locale,
    path: `charts/${slug}`,
    title: "kg to lbs Conversion Chart: Printable PDF, PNG and CSV",
    description:
      "Printable kg to lbs chart from 1 to 150 kg, a lbs to kg chart up to 300 lb and an ounces to grams sheet. Print, save as PDF, or download PNG and CSV.",
    keywords: ["kg to lbs chart", "kg to lbs conversion chart printable", "lbs to kg chart", "kilograms to pounds table"],
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !SLUGS.includes(slug as (typeof SLUGS)[number])) notFound();
  const sheets = kgToLbsSheets();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absUrl(locale) },
        { "@type": "ListItem", position: 2, name: "Conversions", item: absUrl(locale, "conversions") },
        { "@type": "ListItem", position: 3, name: "kg to lbs chart", item: absUrl(locale, `charts/${slug}`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <ToolEvents tool="charts" item={slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="no-print flex items-center gap-1.5 text-sm text-[var(--ink-soft)]">
        <Link href={`/${locale}`} className="hover:text-[var(--accent)]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${locale}/conversions`} className="hover:text-[var(--accent)]">
          Conversions
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)]">kg to lbs chart</span>
      </nav>

      <h1 className="display mt-4 text-4xl sm:text-5xl">kg to lbs conversion chart</h1>
      <p className="no-print mt-3 text-lg text-[var(--ink-soft)] max-w-2xl">
        Three printable sheets: kilograms to pounds, pounds to kilograms, and ounces to grams. Print one, save it as a
        PDF or download it as an image or spreadsheet.
      </p>

      <div className="mt-8">
        <ChartSheets sheets={sheets} slug={slug} />
      </div>

      <div className="no-print">
        <AdSlot className="mt-8" />

        <section className="mt-10">
          <h2 className="text-xl font-semibold">What is on the three sheets</h2>
          <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">
            Sheet 1 lists every whole kilogram from 1 to 150 with its weight in pounds, which covers body weight, luggage and
            most parcels. Sheet 2 goes the other way: every pound from 1 to 100, then every 5 pounds up to 300, with the
            result in kilograms. Sheet 3 is for small weights: every ounce from 1 to 32 in grams, the range of kitchen scales,
            letters and small parcels.
          </p>
          <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">
            Each sheet fits one page. In the print dialog choose Save as PDF to keep a copy, or send it to a printer.
            For a different number, use the{" "}
            <Link href={`/${locale}/weight-converter`} className="text-[var(--accent)] font-medium hover:underline">
              weight converter
            </Link>
            , or look up one value on its own page, such as{" "}
            <Link href={`/${locale}/units/50-kg-to-lbs`} className="text-[var(--accent)] font-medium hover:underline">
              50 kg to lbs
            </Link>
            .
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">How to use the chart</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[var(--ink-soft)] leading-relaxed">
            <li>Pick the sheet that matches the direction you need.</li>
            <li>Find your number in the left column and read the converted value on the right.</li>
            <li>For a value between two rows, convert it with the exact factor: kilograms × 2.20462, or pounds × 0.453592.</li>
            <li>Press Print or save as PDF, or download the sheet as PNG or CSV.</li>
          </ol>
        </section>

        <PageSources sources={SOURCES} note={NOTE} reviewed={{ iso: "2026-12-25", label: "25 December 2026" }} />

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          <div className="mt-4 space-y-2">
            {FAQ.map((f) => (
              <details key={f.q} className="group card p-4">
                <summary className="cursor-pointer font-medium list-none flex justify-between items-center gap-4">
                  {f.q}
                  <span className="text-[var(--accent)] text-xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
