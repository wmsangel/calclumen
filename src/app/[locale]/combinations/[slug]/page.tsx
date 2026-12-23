import { clusterRobots, isCoreCluster } from "@/lib/cluster-core";
import { ClusterSiblings } from "@/components/cluster-siblings";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { absUrl, SITE_NAME } from "@/lib/seo/site";
import {
  CHOOSE_PAGES,
  chooseTableKs,
  groupBig,
  nCr,
  nPr,
  parseChooseSlug,
} from "@/lib/programmatic/combinations";
import { AdSlot } from "@/components/ad-slot";
import { ToolEvents } from "@/components/tool-events";
import { PageSources } from "@/components/page-sources";
import { Stat, ToolCard } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    CHOOSE_PAGES.map((p) => ({ locale, slug: p.slug })),
  );
}

const NIST_COMB = [
  { label: "NIST Digital Library of Mathematical Functions, section 26.3: Binomial coefficients", url: "https://dlmf.nist.gov/26.3" },
  { label: "Microsoft Support: COMBIN function (Excel)", url: "https://support.microsoft.com/en-us/office/combin-function-12a3f276-0a21-423a-8de6-06990aaf638a" },
  { label: "Google Docs Editors Help: COMBIN (Google Sheets)", url: "https://support.google.com/docs/answer/3093400" },
  { label: "Texas Instruments: permutations and combinations on the TI-83/84 Plus family", url: "https://education.ti.com/en/customer-support/knowledge-base/ti-83-84-plus-family/product-usage/11700" },
];
const NIST_COMB_NOTE =
  "The count is the binomial coefficient C(n, k) = n! / (k! (n - k)!), which counts the ways to choose k items from n when order does not matter.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const page = parseChooseSlug(slug);
  if (!page) return {};
  const { n, k } = page;
  const c = groupBig(nCr(n, k));
  const core = isCoreCluster("combinations", slug);
  return {
    ...pageMetadata({
    locale,
    path: `combinations/${slug}`,
    title: core ? `${n} choose ${k} = ${c}: formula, Excel, TI-84` : `${n} choose ${k}`,
    description: core
      ? `${n} choose ${k} = ${c}. The formula by hand, =COMBIN(${n},${k}) in Excel or Sheets, and the key steps on a TI-84 Plus.`
      : `${n} choose ${k} = ${c}. See the formula, the permutations value and a free combinations calculator.`,
    keywords: [
      `${n} choose ${k}`,
      `${n}C${k}`,
      `${n} choose ${k} combinations`,
      `how many ways to choose ${k} from ${n}`,
    ],
  }),
    // Thin templated cluster — noindexed 2026-09-28 to shrink the site to its
    // substantive pages after a domain-wide Google quality demotion.
    robots: clusterRobots("combinations", slug),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = parseChooseSlug(slug);
  if (!page) notFound();

  const { n, k } = page;
  const c = groupBig(nCr(n, k));
  const p = groupBig(nPr(n, k));
  const rows = chooseTableKs(n, k);
  const factorialBig = (m: number) => {
    let r = BigInt(1);
    for (let i = 2; i <= m; i++) r *= BigInt(i);
    return r;
  };

  const q1 = `What is ${n} choose ${k}?`;
  const a1 = `${n} choose ${k} equals ${c}. It counts the number of ways to choose ${k} items from ${n} when the order does not matter.`;
  const q2 = `What is the formula for ${n} choose ${k}?`;
  const a2 = `The combinations formula is C(n, k) = n! / (k! · (n − k)!). For ${n} choose ${k}: ${n}! / (${k}! · ${n - k}!) = ${c}.`;

  const q3 = `How do you calculate ${n} choose ${k} on a calculator or in Excel?`;
  const a3 = `In Excel or Google Sheets type =COMBIN(${n},${k}), which returns ${c}. On a TI-84 Plus enter ${n}, press MATH, open the PRB menu, choose 3:nCr, enter ${k} and press ENTER. By hand, use ${n}! / (${k}! · ${n - k}!).`;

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
        { "@type": "ListItem", position: 2, name: "Math", item: absUrl(locale, "math") },
        { "@type": "ListItem", position: 3, name: `${n} choose ${k}`, item: absUrl(locale, `combinations/${slug}`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <ToolEvents tool="combinations" item={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="flex items-center gap-1.5 text-sm text-[var(--ink-soft)]">
        <Link href={`/${locale}`} className="hover:text-[var(--accent)]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${locale}/math`} className="hover:text-[var(--accent)]">
          Math
        </Link>
        <span>/</span>
        <Link
          href={`/${locale}/permutations-combinations-calculator`}
          className="hover:text-[var(--accent)]"
        >
          Combinations
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)]">
          {n} choose {k}
        </span>
      </nav>

      <h1 className="display mt-4 text-4xl sm:text-5xl">
        {n} choose {k}
      </h1>
      <p className="mt-3 text-lg text-[var(--ink-soft)]">
        Choosing {k} from {n} — order doesn&apos;t matter.
      </p>

      <div className="mt-6">
        <ToolCard>
          <Stat
            label="Combinations (order doesn't matter)"
            accent
            value={`${n}C${k} = ${c}`}
            sub={`Permutations (order matters): ${n}P${k} = ${p}`}
          />
          <div className="mt-4 text-sm text-[var(--ink-soft)] leading-relaxed">
            There are <strong className="text-[var(--ink)]">{c}</strong> ways to
            choose {k} items from {n} when order doesn&apos;t matter, using the
            formula C(n, k) = n! / (k! · (n − k)!).
          </div>
        </ToolCard>
      </div>

      <ClusterSiblings cluster="combinations" slug={slug} locale={locale} parent={{ href: "/permutations-combinations-calculator", label: "Permutations and Combinations Calculator" }} />
      <AdSlot className="mt-8" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">{n} choose k table</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--ink-soft)]">
              <th className="py-1.5 font-medium">Expression</th>
              <th className="py-1.5 font-medium">Combinations</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((kk) => (
              <tr key={kk} className="border-t border-[var(--rule)]">
                <td className="py-1.5">
                  {kk === k ? (
                    <strong>
                      {n} choose {kk}
                    </strong>
                  ) : (
                    <Link
                      href={`/${locale}/combinations/${n}-choose-${kk}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {n} choose {kk}
                    </Link>
                  )}
                </td>
                <td className="py-1.5">{groupBig(nCr(n, kk))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Try your own numbers</h2>
        <p className="mt-2 text-[var(--ink-soft)]">
          Need different values? The full{" "}
          <Link
            href={`/${locale}/permutations-combinations-calculator`}
            className="text-[var(--accent)] font-medium hover:underline"
          >
            permutations &amp; combinations calculator
          </Link>{" "}
          computes nCr and nPr for any n and k.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          How to calculate {n} choose {k}
        </h2>
        <ul className="mt-3 space-y-2 text-[var(--ink-soft)] leading-relaxed">
          <li>
            <strong className="text-[var(--ink)]">Excel or Google Sheets:</strong> type{" "}
            <code>
              =COMBIN({n},{k})
            </code>{" "}
            and the cell shows {c}.
          </li>
          <li>
            <strong className="text-[var(--ink)]">TI-84 Plus:</strong> enter {n}, press MATH, arrow to PRB, choose 3:nCr,
            enter {k} and press ENTER to get {c}.
          </li>
          <li>
            <strong className="text-[var(--ink)]">By hand:</strong> {n}! / ({k}! · {n - k}!) = {c}. Cancel the common
            factorial terms first so the numbers stay small.
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">
          Checking {n} choose {k} three ways
        </h2>
        <ul className="mt-3 space-y-2 text-[var(--ink-soft)] leading-relaxed">
          <li>
            <strong className="text-[var(--ink)]">Symmetry.</strong>{" "}
            {k === n - k ? (
              <>
                Choosing {k} from {n} is the same as leaving {n - k} behind, and here both are {k}, so the pick and the
                leftover group are counted the same way.
              </>
            ) : (
              <>
                Choosing {k} from {n} is the same as choosing the {n - k} to leave out, so {n} choose {k} equals{" "}
                {n} choose {n - k}
                {" "}= {c}.
              </>
            )}
          </li>
          {k >= 1 && k < n ? (
            <li>
              <strong className="text-[var(--ink)]">Pascal&apos;s rule.</strong> Fix one item. Selections that include it
              are {n - 1} choose {k - 1} = {groupBig(nCr(n - 1, k - 1))}; selections that skip it are {n - 1} choose {k} ={" "}
              {groupBig(nCr(n - 1, k))}. Together: {groupBig(nCr(n - 1, k - 1))} + {groupBig(nCr(n - 1, k))} = {c}.
            </li>
          ) : null}
          <li>
            <strong className="text-[var(--ink)]">Order back in.</strong> Each group of {k} can be lined up in {k}! ={" "}
            {groupBig(factorialBig(k))} orders, so {c} × {groupBig(factorialBig(k))} = {p}, the permutation count{" "}
            {n}P{k}.
          </li>
        </ul>
        <p className="mt-3 text-[var(--ink-soft)] leading-relaxed">
          Among all {groupBig(BigInt(2) ** BigInt(n))} possible subsets of {n} items (every size from 0 to {n}), exactly{" "}
          {c} have {k} members.
        </p>
      </section>

      <PageSources
        sources={NIST_COMB}
        note={NIST_COMB_NOTE}
        reviewed={{ iso: "2026-12-17", label: "17 December 2026" }}
      />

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
