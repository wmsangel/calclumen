import Script from "next/script";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n/config";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieConsent } from "@/components/cookie-consent";
import { FeedbackFab } from "@/components/feedback-fab";
import { PwaRegister } from "@/components/pwa-register";
import { GoogleAnalytics } from "@/components/google-analytics";
import { AdSense } from "@/components/adsense";
import { NewYearCard } from "@/components/new-year";
import { ClickTracker } from "@/components/click-tracker";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Content is static and only changes on deploy (which invalidates the cache),
// so serve the prerendered pages from the CDN for a long window instead of
// re-reading the prerender store every ~5 min. This is the main lever on
// Vercel ISR Reads / Fast Origin Transfer. Applies to the whole [locale] tree.
export const revalidate = 604800; // 7 days

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader locale={locale} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter locale={locale} />
      <FeedbackFab locale={locale} />
      <NewYearCard />
      <CookieConsent locale={locale} />

      {/* Monetization + analytics — scoped to the public site, kept off /embed/*. */}
      <PwaRegister />
      {/* <Ezoic /> — disabled 2026-08-27 (Incubator not approved); re-enable with
          NEXT_PUBLIC_EZOIC=1 after a successful re-application. */}
      <AdSense />
      <ClickTracker />
      <GoogleAnalytics />
      {/* izn-beacon — маячок сети без кук и без согласия (izn.project.stats/beacon/README.md).
          Без условия на согласие; события через track() → iznTrack (очередь до загрузки). */}
      <Script id="izn-beacon" strategy="afterInteractive" src="https://b.izntools.com/b.js" />
      {/* Новогодний снег со снеговиком внизу экрана (владелец, 23.12.2026). Общий скрипт сети,
          сам выключается после 14.01.2027 — тогда эту строку убрать. Холст pointer-events:none,
          z-index 40; кнопка отзывов поднята до 41, чтобы рисоваться поверх снега. */}
      <Script id="izn-snow" strategy="afterInteractive" src="https://b.izntools.com/snow.js" />
      {/* Cloudflare Web Analytics — маячок без кук и без согласия; сайт идёт мимо
          прокси, поэтому вставляется руками */}
      <Script
        id="cf-beacon"
        strategy="afterInteractive"
        src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon={'{"token": "a86ccab306b54fb2b41445f3dac8b830"}'}
      />
    </>
  );
}
