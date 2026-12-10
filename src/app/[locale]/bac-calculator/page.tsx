import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { BacCalculator } from "@/components/calculators/bac";

const SLUG = "bac-calculator";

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
    "This calculator estimates your blood alcohol concentration (BAC) from your sex, body weight, how many standard drinks you've had and how long ago you started — using the Widmark formula, the method behind most online BAC estimates.",
    "It's useful for understanding roughly how alcohol affects you and how long it takes to clear, but it is only an estimate. Your real BAC depends on many things this can't see, so treat the number as a ballpark, never as permission to drive.",
  ],
  steps: [
    "Choose your sex and enter your body weight (the formula uses them to estimate how alcohol distributes through your body).",
    "Enter the number of standard drinks you've had — one standard drink is about 12 oz of beer, 5 oz of wine or 1.5 oz of spirits.",
    "Enter how many hours ago you had your first drink.",
    "Read your estimated BAC, whether it sits above or below 0.08% (0.05% in Utah), and roughly how long until it clears, with a range for slower and faster metabolism.",
  ],
  methodology: [
    "The estimate uses Widmark's equation: grams of alcohol divided by body weight times the distribution ratio r, minus an hourly elimination amount. The calculator uses r = 0.68 for men and 0.55 for women, the values used in the Washington State Patrol's Widmark worked examples. A forensic toxicology presentation (Mozayani) gives the same figures as averages, 0.68 ± 0.17 for men and 0.55 ± 0.11 for women, so individual values differ a lot.",
    "Elimination is fixed at 0.015% per hour. The same presentation reports an average of about 0.018% per hour with a range of 0.009% to 0.035%, so this setting is on the slow side for most people and the clearing time shown is more likely too long than too short. One standard drink counts as 14 grams of pure alcohol, the US definition from NIAAA.",
    "The result is a population estimate. It ignores food, drinking speed, medication and body composition, and it is not a measurement. Never use it to decide whether you can drive.",
  ],
  sources: [
    { label: "Gullberg R — Widmark's Equation, Washington State Patrol Breath Test Program, 2002", url: "https://wsp.wa.gov/breathtest/docs/webdms/Studies_Articles/Widmarks%20Equation%2003-07-2002.pdf" },
    { label: "Mozayani A — Widmark equation, r values and elimination rates (NIST presentation)", url: "https://www.nist.gov/file/383406" },
    { label: "NIAAA — What is a standard drink? (14 grams of pure alcohol)", url: "https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink" },
    { label: "CDC — Impaired driving (legal BAC limit 0.08 g/dL in most states, 0.05 in Utah)", url: "https://www.cdc.gov/impaired-driving/about/index.html" },
  ],
  faq: [
    {
      q: "How is BAC calculated?",
      a: "This uses the Widmark formula: BAC = (grams of alcohol ÷ (body weight in grams × r)) × 100, minus about 0.015% per hour for elimination. 'r' is the distribution ratio — roughly 0.68 for men and 0.55 for women — reflecting that alcohol spreads through body water, which differs by sex.",
    },
    {
      q: "What is one standard drink?",
      a: "In the US a standard drink contains about 14 grams of pure alcohol: roughly 12 oz of regular beer (5%), 5 oz of wine (12%), or 1.5 oz of 80-proof spirits (40%). Cocktails and craft beers often contain more than one standard drink, which is easy to underestimate.",
    },
    {
      q: "How long does it take for BAC to reach zero?",
      a: "This calculator assumes 0.015% BAC per hour, a value used in forensic worked examples. Measured averages are a little higher, about 0.018% per hour, and range from about 0.009% to 0.035% between people, so your own rate can be faster or slower. Coffee, water or a cold shower do not speed it up. At the assumed rate a BAC of 0.08% takes about 5 hours to clear. The calculator shows the time to zero at the assumed rate and a range for the slowest and fastest measured rates.",
    },
    {
      q: "Is a BAC under 0.08% safe to drive?",
      a: "No. Most US states set the legal limit for driving at 0.08 g/dL and Utah at 0.05 g/dL (CDC), and the CDC notes that impairment starts at lower levels. The limit is a legal line, not a safety threshold. The safest BAC for driving is 0.00%.",
    },
    {
      q: "How accurate is this estimate?",
      a: "It's a rough approximation. Food in your stomach, medications, drinking speed, hydration, body composition and individual metabolism all change your actual BAC, and the elimination rate varies from person to person. Only a breathalyzer or blood test gives a real reading — never rely on this to decide whether to drive.",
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
      <BacCalculator />
    </CalcShell>
  );
}
