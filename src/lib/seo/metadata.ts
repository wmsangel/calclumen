import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/config";
import { absUrl, SITE_NAME, SITE_URL } from "./site";

interface PageMetaArgs {
  locale: Locale;
  /** Path after the locale, no leading slash. "" for the home page. */
  path?: string;
  title: string;
  description: string;
  keywords?: string[];
  /** Use the title as-is (skip the "· SiteName" template) — for the home page. */
  absoluteTitle?: boolean;
  /** Keep the page usable but out of search results. */
  noindex?: boolean;
}

/** Build consistent metadata (canonical, OG, Twitter, social image) for a page. */
export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  keywords,
  absoluteTitle = false,
  noindex = false,
}: PageMetaArgs): Metadata {
  const url = absUrl(locale, path);
  const ogImage = `${SITE_URL}/api/og?title=${encodeURIComponent(
    title,
  )}&subtitle=${encodeURIComponent(description.slice(0, 110))}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: url,
      // Single-language site today; declare en-US + x-default so search
      // engines have an explicit hreflang signal (and room to grow locales).
      languages: { "en-US": url, "x-default": url },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
