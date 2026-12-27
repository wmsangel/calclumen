import { clusterRobots, isCoreCluster } from "@/lib/cluster-core";
import { ClusterSiblings } from "@/components/cluster-siblings";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";
import { absUrl, SITE_NAME } from "@/lib/seo/site";
import {
  UNIT_PAGES,
  convertUnit,
  parseUnitSlug,
  popularValues,
  reverseConv,
  siblingTypes,
  tableValues,
  type UnitConversion,
} from "@/lib/programmatic/units";
import { unitNote } from "@/lib/programmatic/units-notes";
import { compoundForms } from "@/lib/programmatic/units-compound";
import { getCalc } from "@/lib/calculators/registry";
import { UnitTry } from "@/components/unit-try";
import { AdSlot } from "@/components/ad-slot";
import { ToolEvents } from "@/components/tool-events";
import { PageSources } from "@/components/page-sources";
import { Stat, ToolCard } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    UNIT_PAGES.map((p) => ({ locale, slug: p.slug })),
  );
}

/** The "multiply by X (and add Y)" phrase, reused in copy and FAQ. */
function formula(conv: UnitConversion) {
  const factorStr = formatNumber(conv.factor, 5);
  const off = conv.offset ?? 0;
  if (off === 0) return `multiply by ${factorStr}`;
  const offAbs = formatNumber(Math.abs(off), 4);
  return `multiply by ${factorStr} and ${off > 0 ? "add" : "subtract"} ${offAbs}`;
}

/** "10 × 2.20462 = 22.046" (or with an offset step). */
function worked(conv: UnitConversion, value: number, resultStr: string) {
  const factorStr = formatNumber(conv.factor, 5);
  const off = conv.offset ?? 0;
  if (off === 0) return `${value} × ${factorStr} = ${resultStr}`;
  const offAbs = formatNumber(Math.abs(off), 4);
  return `${value} × ${factorStr} ${off > 0 ? "+" : "−"} ${offAbs} = ${resultStr}`;
}

const NIST_UNITS = [
  { label: "NIST Guide to the SI, Appendix B.8: Factors for units listed alphabetically", url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8" },
];
const UK_WM_ACT = { label: "Weights and Measures Act 1985, Schedule 1: stone, pound and ounce (checked 27 Dec 2026)", url: "https://www.legislation.gov.uk/ukpga/1985/72/schedule/1" };
const NIST_UNITS_NOTE =
  "Conversion factors are the exact or published values in the NIST Guide to the SI, Appendix B (for example 1 inch = 2.54 cm, 1 yard = 0.9144 m, 1 mile = 1.609344 km, 1 pound = 0.45359237 kg). Temperature uses the standard Fahrenheit and Celsius relation.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const page = parseUnitSlug(slug);
  if (!page) return {};
  const { conv, value } = page;
  const result = formatNumber(convertUnit(value, conv), conv.precision);
  // Indexed (core) pages get a fuller snippet: Bing answers the bare number
  // itself, so the title and description say what else is on the page.
  const core = isCoreCluster("units", slug);
  return {
    ...pageMetadata({
    locale,
    path: `units/${slug}`,
    title: core
      ? `${value} ${conv.fromUnit} to ${conv.toUnit}: ${result} (formula + table)`
      : `${value} ${conv.fromUnit} to ${conv.toUnit}`,
    description: core
      ? `${value} ${conv.fromName} = ${result} ${conv.toName}. The formula with a worked example, a table of nearby values and a box to convert your own number.`
      : `${value} ${conv.fromName} equals ${result} ${conv.toName}. See the formula, a conversion table and a free ${conv.category} converter.`,
    keywords: [
      `${value} ${conv.fromUnit} to ${conv.toUnit}`,
      `${value} ${conv.fromName} to ${conv.toName}`,
      `${value} ${conv.fromUnit} in ${conv.toUnit}`,
      `${conv.fromUnit} to ${conv.toUnit}`,
    ],
  }),
    // Thin templated cluster — noindexed 2026-09-28 to shrink the site to its
    // substantive pages after a domain-wide Google quality demotion.
    robots: clusterRobots("units", slug),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = parseUnitSlug(slug);
  if (!page) notFound();

  const { conv, value } = page;
  const fLabel = conv.fromLabel ?? conv.fromUnit;
  const tLabel = conv.toLabel ?? conv.toUnit;
  const off = conv.offset ?? 0;
  const result = formatNumber(convertUnit(value, conv), conv.precision);
  const factorStr = formatNumber(conv.factor, 5);
  const tool = getCalc(conv.converterSlug);
  const rows = tableValues(conv, value);
  const formulaPhrase = formula(conv);
  const note = unitNote(conv, value);
  const compound = compoundForms(conv, value);

  const q1 = `What is ${value} ${conv.fromUnit} in ${conv.toName}?`;
  const a1 = `${value} ${conv.fromName} equals ${result} ${conv.toName}. To convert, ${formulaPhrase}.`;
  const q2 = `How do you convert ${conv.fromName} to ${conv.toName}?`;
  const a2 = `To convert ${conv.fromName} to ${conv.toName}, ${formulaPhrase}. For ${value}: ${worked(conv, value, result)} ${tLabel}.`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        { "@type": "Question", name: q1, acceptedAnswer: { "@type": "Answer", text: a1 } },
        { "@type": "Question", name: q2, acceptedAnswer: { "@type": "Answer", text: a2 } },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absUrl(locale) },
        { "@type": "ListItem", position: 2, name: "Conversions", item: absUrl(locale, "conversions") },
        { "@type": "ListItem", position: 3, name: `${value} ${conv.fromUnit} to ${conv.toUnit}`, item: absUrl(locale, `units/${slug}`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <ToolEvents tool="units" item={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="flex items-center gap-1.5 text-sm text-[var(--ink-soft)]">
        <Link href={`/${locale}`} className="hover:text-[var(--accent)]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${locale}/conversions`} className="hover:text-[var(--accent)]">
          Conversions
        </Link>
        <span>/</span>
        {tool ? (
          <Link href={`/${locale}/${conv.converterSlug}`} className="hover:text-[var(--accent)]">
            {tool.title}
          </Link>
        ) : (
          <span>{conv.category}</span>
        )}
        <span>/</span>
        <span className="text-[var(--ink)]">
          {value} {fLabel} → {tLabel}
        </span>
      </nav>

      <h1 className="display mt-4 text-4xl sm:text-5xl">
        {value} {fLabel} to {tLabel}
      </h1>
      <p className="mt-3 text-lg text-[var(--ink-soft)]">
        {value} {conv.fromName} to {conv.toName}
      </p>

      <div className="mt-6">
        <ToolCard>
          <Stat
            label="Result"
            accent
            value={`${value} ${fLabel} = ${result} ${tLabel}`}
            sub={
              off === 0
                ? `1 ${fLabel} = ${factorStr} ${tLabel} · 1 ${tLabel} = ${formatNumber(1 / conv.factor, 5)} ${fLabel}`
                : `Formula: ${conv.fromNameSingular} × ${factorStr} + ${formatNumber(conv.offset ?? 0, 4)}`
            }
          />
          <div className="mt-4 text-sm text-[var(--ink-soft)] leading-relaxed">
            To convert {conv.fromName} to {conv.toName}, {formulaPhrase}. So{" "}
            <strong className="text-[var(--ink)]">
              {worked(conv, value, result)} {tLabel}
            </strong>
            .
          </div>
          <UnitTry
            slug={slug}
            factor={conv.factor}
            offset={off}
            precision={conv.precision}
            fromLabel={fLabel}
            toLabel={tLabel}
            toolHref={`/${locale}/${tool ? conv.converterSlug : "unit-converter"}`}
          />
        </ToolCard>
      </div>

      <ClusterSiblings cluster="units" slug={slug} locale={locale} parent={{ href: "/unit-converter", label: "Unit Converter" }} />
      <AdSlot className="mt-8" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          {conv.fromName} to {conv.toName} table
        </h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--ink-soft)]">
              <th className="py-1.5 font-medium">{fLabel}</th>
              <th className="py-1.5 font-medium">{tLabel}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((v) => (
              <tr key={v} className="border-t border-[var(--rule)]">
                <td className="py-1.5">
                  {v === value ? (
                    <strong>
                      {v} {fLabel}
                    </strong>
                  ) : (
                    <Link
                      href={`/${locale}/units/${v}-${conv.fromUnit}-to-${conv.toUnit}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {v} {fLabel}
                    </Link>
                  )}
                </td>
                <td className="py-1.5">
                  {formatNumber(convertUnit(v, conv), conv.precision)} {tLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Convert any value</h2>
        <p className="mt-2 text-[var(--ink-soft)]">
          Need a different amount? The full{" "}
          {tool ? (
            <Link
              href={`/${locale}/${conv.converterSlug}`}
              className="text-[var(--accent)] font-medium hover:underline"
            >
              {tool.heading.toLowerCase()}
            </Link>
          ) : (
            "converter"
          )}{" "}
          converts between many {conv.category} units instantly.
        </p>
      </section>

      {(() => {
        const reverse = reverseConv(conv);
        const siblings = siblingTypes(conv);
        if (!reverse && siblings.length === 0) return null;
        const chip = (
          fromUnit: string,
          toUnit: string,
          v: number,
          fl: string,
          tl: string,
        ) => (
          <Link
            key={`${v}-${fromUnit}-${toUnit}`}
            href={`/${locale}/units/${v}-${fromUnit}-to-${toUnit}`}
            className="chip"
          >
            {v} {fl} to {tl}
          </Link>
        );
        return (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Related conversions</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {reverse
                ? popularValues(reverse, 4).map((v) =>
                    chip(
                      reverse.fromUnit,
                      reverse.toUnit,
                      v,
                      reverse.fromLabel ?? reverse.fromUnit,
                      reverse.toLabel ?? reverse.toUnit,
                    ),
                  )
                : null}
              {siblings.map((s) => {
                const v = popularValues(s, 1)[0];
                if (v == null) return null;
                return chip(
                  s.fromUnit,
                  s.toUnit,
                  v,
                  s.fromLabel ?? s.fromUnit,
                  s.toLabel ?? s.toUnit,
                );
              })}
            </div>
          </section>
        );
      })()}

      {compound ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">{compound.heading}</h2>
          <ul className="mt-2 space-y-1 text-[var(--ink)]">
            {compound.lines.map((l) => (
              <li key={l} className="font-medium">{l}</li>
            ))}
          </ul>
          <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">{compound.basis}</p>
        </section>
      ) : null}

      {note ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">
            Mental-math check for {value} {fLabel}
          </h2>
          <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">
            In your head, {note.rule}: {value} {fLabel} comes to about{" "}
            <strong className="text-[var(--ink)]">
              {note.approx} {tLabel}
            </strong>
            . The exact answer is {note.exact} {tLabel}, so the shortcut is off by{" "}
            {note.error} {tLabel}
            {conv.offset ? "" : ` (${note.errorPct}%)`}, which is {note.verdict}.
          </p>
          <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">{note.basis}</p>
        </section>
      ) : null}

      <PageSources sources={compound && (conv.id === "lbs-to-kg" || conv.id === "kg-to-lbs") ? [...NIST_UNITS, UK_WM_ACT] : NIST_UNITS} note={NIST_UNITS_NOTE} />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-4 space-y-2">
          {[
            { q: q1, a: a1 },
            { q: q2, a: a2 },
          ].map((f) => (
            <details key={f.q} className="group card p-4">
              <summary className="cursor-pointer font-medium list-none flex justify-between items-center gap-4">
                {f.q}
                <span className="text-[var(--accent)] text-xl group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
