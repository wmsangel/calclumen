import { clusterRobots, isCoreCluster } from "@/lib/cluster-core";
import { ClusterSiblings } from "@/components/cluster-siblings";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { absUrl, SITE_NAME } from "@/lib/seo/site";
import {
  SIZE_PAGES,
  convertBinary,
  convertDecimal,
  fmtSize,
  parseSizeSlug,
  shownCapacity,
  sizeTableValues,
} from "@/lib/programmatic/datasize";
import { AdSlot } from "@/components/ad-slot";
import { ToolEvents } from "@/components/tool-events";
import { PageSources } from "@/components/page-sources";
import { Stat, ToolCard } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    SIZE_PAGES.map((p) => ({ locale, slug: p.slug })),
  );
}

const NIST_DATA = [
  { label: "NIST \u2014 Prefixes for binary multiples", url: "https://physics.nist.gov/cuu/Units/binary.html" },
];
const NIST_DATA_NOTE =
  "Both conventions come from the NIST definitions of the SI and binary prefixes: decimal kilo, mega and giga are powers of 1000, while kibi, mebi and gibi are powers of 1024 (for example 1 MiB = 1 048 576 bytes).";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const page = parseSizeSlug(slug);
  if (!page) return {};
  const { conv, value } = page;
  const dec = fmtSize(convertDecimal(value, conv));
  const bin = fmtSize(convertBinary(value, conv));
  const core = isCoreCluster("data", slug);
  return {
    ...pageMetadata({
    locale,
    path: `data/${slug}`,
    title: core
      ? `${value} ${conv.fromLabel} to ${conv.toLabel}: ${dec} or ${bin}?`
      : `${value} ${conv.fromLabel} to ${conv.toLabel}`,
    description: core
      ? `${value} ${conv.fromLabel} is ${dec} ${conv.toLabel} (decimal, ×1000) or ${bin} ${conv.toLabel} (binary, ×1024). Which one to use, the steps and a table of nearby sizes.`
      : `${value} ${conv.fromName} = ${dec} ${conv.toName} (decimal). See the binary value, the formula and a data storage converter.`,
    keywords: [
      `${value} ${conv.from} to ${conv.to}`,
      `${value} ${conv.from} in ${conv.to}`,
      `${value} ${conv.fromName} to ${conv.toName}`,
      `convert ${value} ${conv.fromName} to ${conv.toName}`,
    ],
  }),
    // Thin templated cluster — noindexed 2026-09-28 to shrink the site to its
    // substantive pages after a domain-wide Google quality demotion.
    robots: clusterRobots("data", slug),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = parseSizeSlug(slug);
  if (!page) notFound();

  const { conv, value } = page;
  const dec = fmtSize(convertDecimal(value, conv));
  const bin = fmtSize(convertBinary(value, conv));
  const rows = sizeTableValues(conv, value);
  const cap = shownCapacity(conv, value);

  const q1 = `How many ${conv.toName} is ${value} ${conv.fromLabel}?`;
  const a1 = `${value} ${conv.fromLabel} equals ${dec} ${conv.toLabel} using the decimal (SI) standard that drive makers and Google use, or ${bin} ${conv.toLabel} using the binary standard that operating systems use.`;
  const q2 = `Why are there two answers?`;
  const a2 = `Storage is measured two ways: decimal (1 ${conv.toLabel} = 1000 of the next unit down) and binary (1 ${conv.toLabel} = 1024). Hard-drive and SSD capacities are advertised in decimal, while Windows and other systems report sizes in binary — which is why a "1 TB" drive shows as about 931 GB in your operating system.`;

  const q3 = `Is 1 ${conv.fromLabel} 1000 or 1024 ${conv.toLabel}?`;
  const a3 = `Both are used. The SI definition is 1000 (1 ${conv.fromLabel} = 1000 ${conv.toLabel}). The 1024 value is the binary convention, which NIST names with separate prefixes (kibi, mebi, gibi: 1 GiB = 1024 MiB), so ${value} ${conv.fromLabel} is ${dec} ${conv.toLabel} in decimal and ${bin} ${conv.toLabel} in binary.`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        { "@type": "Question", name: q1, acceptedAnswer: { "@type": "Answer", text: a1 } },
        { "@type": "Question", name: q2, acceptedAnswer: { "@type": "Answer", text: a2 } },
        { "@type": "Question", name: q3, acceptedAnswer: { "@type": "Answer", text: a3 } },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absUrl(locale) },
        { "@type": "ListItem", position: 2, name: "Conversions", item: absUrl(locale, "conversions") },
        { "@type": "ListItem", position: 3, name: `${value} ${conv.fromLabel} to ${conv.toLabel}`, item: absUrl(locale, `data/${slug}`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <ToolEvents tool="data" item={slug} />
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
        <Link href={`/${locale}/data-storage-converter`} className="hover:text-[var(--accent)]">
          Data storage
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)]">
          {value} {conv.fromLabel} → {conv.toLabel}
        </span>
      </nav>

      <h1 className="display mt-4 text-4xl sm:text-5xl">
        {value} {conv.fromLabel} to {conv.toLabel}
      </h1>
      <p className="mt-3 text-lg leading-relaxed">
        <strong>
          {value} {conv.fromLabel} = {dec} {conv.toLabel}
        </strong>{" "}
        by the decimal (SI) standard, where 1 {conv.fromLabel} = 1000 {conv.toLabel}. By the binary standard, where 1{" "}
        {conv.fromLabel} = 1024 {conv.toLabel}, it is {bin} {conv.toLabel}. Use {dec} for drive and plan sizes
        and {bin} when your operating system counts in 1024s.
      </p>

      <div className="mt-6">
        <ToolCard>
          <Stat
            label="Decimal (SI) — what most people mean"
            accent
            value={`${value} ${conv.fromLabel} = ${dec} ${conv.toLabel}`}
            sub={`Binary (IEC): ${value} ${conv.fromLabel} = ${bin} ${conv.toLabel}`}
          />
          <div className="mt-4 text-sm text-[var(--ink-soft)] leading-relaxed">
            In the decimal standard (used by storage makers and Google), 1{" "}
            {conv.fromLabel} = 1000 of the next unit down, so {value}{" "}
            {conv.fromLabel} ={" "}
            <strong className="text-[var(--ink)]">
              {dec} {conv.toLabel}
            </strong>
            . Operating systems use the binary standard (×1024), giving{" "}
            <strong className="text-[var(--ink)]">
              {bin} {conv.toLabel}
            </strong>
            .
          </div>
        </ToolCard>
      </div>

      <ClusterSiblings cluster="data" slug={slug} locale={locale} parent={{ href: "/data-storage-converter", label: "Data Storage Converter" }} />
      <AdSlot className="mt-8" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          {conv.fromName} to {conv.toName} table
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">Decimal (SI, ×1000) and binary (×1024) values.</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--ink-soft)]">
              <th className="py-1.5 font-medium">{conv.fromLabel}</th>
              <th className="py-1.5 font-medium">{conv.toLabel} (decimal)</th>
              <th className="py-1.5 font-medium">{conv.toLabel} (binary)</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((v) => (
              <tr key={v} className="border-t border-[var(--rule)]">
                <td className="py-1.5">
                  {v === value || !conv.values.includes(v) ? (
                    v === value ? (
                      <strong>
                        {v} {conv.fromLabel}
                      </strong>
                    ) : (
                      <>
                        {v} {conv.fromLabel}
                      </>
                    )
                  ) : (
                    <Link
                      href={`/${locale}/data/${v}-${conv.from}-to-${conv.to}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {v} {conv.fromLabel}
                    </Link>
                  )}
                </td>
                <td className="py-1.5">
                  {fmtSize(convertDecimal(v, conv))} {conv.toLabel}
                </td>
                <td className="py-1.5">
                  {fmtSize(convertBinary(v, conv))} {conv.toLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Convert any size</h2>
        <p className="mt-2 text-[var(--ink-soft)]">
          Need a different value or unit? The full{" "}
          <Link
            href={`/${locale}/data-storage-converter`}
            className="text-[var(--accent)] font-medium hover:underline"
          >
            data storage converter
          </Link>{" "}
          handles bits, bytes, KB, MB, GB, TB and PB.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          How to convert {conv.fromName} to {conv.toName}
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[var(--ink-soft)] leading-relaxed">
          <li>
            Decide which standard you need: decimal (×1000) for advertised capacities and data plans, binary
            (×1024) for what an operating system reports.
          </li>
          <li>
            Multiply the number of {conv.fromName} by 1000 (decimal) or 1024 (binary) for each step between{" "}
            {conv.fromLabel} and {conv.toLabel}.
          </li>
          <li>
            For {value} {conv.fromLabel}: {dec} {conv.toLabel} (decimal) or {bin} {conv.toLabel} (binary).
          </li>
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          What a {value} {conv.fromLabel} device shows in your system
        </h2>
        <p className="mt-2 text-[var(--ink-soft)] leading-relaxed">
          A device sold as {value} {conv.fromLabel} holds {cap.bytes.toLocaleString("en-US")} bytes, because makers
          count in decimal units. An operating system that divides by {conv.from === "kb" ? "1024" : conv.from === "mb" ? "1,048,576" : conv.from === "gb" ? "1,073,741,824" : "1,099,511,627,776"} bytes per{" "}
          {conv.fromLabel} reports{" "}
          <strong className="text-[var(--ink)]">
            about {fmtSize(cap.shown)} {conv.fromLabel}
          </strong>
          , which is {cap.gapPct.toFixed(1)}% less than the label. Nothing is missing: the same bytes are counted with a
          bigger unit (strictly a {conv.fromLabel.replace("B", "iB")}, per the IEC prefixes in the NIST note below).
        </p>
      </section>

      <PageSources sources={NIST_DATA} note={NIST_DATA_NOTE} />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-4 space-y-2">
          {[
            { q: q1, a: a1 },
            { q: q2, a: a2 },
            { q: q3, a: a3 },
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
