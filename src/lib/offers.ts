import type { CalcDef } from "@/lib/calculators/registry";

// Intent-based affiliate recommendations. Each calculator maps to a
// monetization "cluster" (financial, fitness, pregnancy, auto, business,
// home). Add real affiliate offers to the arrays below as you join programs
// — the block only renders on a page when its cluster has ≥1 offer, so this
// is safe to ship empty.
//
// Compliance: links render with rel="sponsored nofollow", and the block
// shows an FTC affiliate disclosure. Affiliate links are allowed alongside
// Google AdSense.

export interface Offer {
  id: string;
  name: string;
  blurb: string;
  url: string;
  cta?: string;
  /** optional promo/deal pill, e.g. "15% OFF" */
  badge?: string;
  /** affiliate network the link belongs to — GA4 `affiliate_click.network` */
  network: "admitad" | "indoleads" | "amazon" | "cj" | "hasoffers" | "house";
}

/** Offer as shown to the browser: no partner URL (click-time token, gotoken.ts). */
export type PublicOffer = Omit<Offer, "url">;
export function publicOffer(o: Offer): PublicOffer {
  const { url: _url, ...rest } = o;
  void _url;
  return rest;
}
export interface PublicOfferGroup { label: string; offers: PublicOffer[] }
export function publicGroup(g: OfferGroup): PublicOfferGroup {
  return { label: g.label, offers: g.offers.map(publicOffer) };
}

export interface OfferGroup {
  /** heading shown above the offers */
  label: string;
  offers: Offer[];
}

// ── Clusters ─────────────────────────────────────────────────────
// Fill `offers` with your real affiliate links. Suggested programs are in
// the comments; leave empty to show nothing.
const UPGRADE: Offer = {
  id: "upgrade",
  network: "indoleads",
  name: "Upgrade",
  blurb:
    "Personal loans up to $50,000 to consolidate debt or fund a big purchase — check your rate in minutes with no impact to your credit score.",
  url: "https://gettracker.net/6aa298fc76f5f",
  cta: "Check your rate",
};

const FINANCIAL: OfferGroup = {
  label: "Financial services you may like",
  offers: [UPGRADE],
};

// Doctronic removed 2026-10-12 — Admitad connection no longer active (the
// program dropped our website), so the link went dead. Health calcs are
// AdSense-only until a new health offer is approved.
const FITNESS: OfferGroup = {
  label: "Health & wellness",
  offers: [],
};

const QUSTODIO: Offer = {
  id: "qustodio",
  network: "admitad",
  name: "Qustodio",
  blurb:
    "All-in-one parental controls: screen-time limits, content filtering and location alerts across your kids' phones, tablets and computers.",
  url: "https://zejcl.com/g/zgsaevrb3a45d9374ef32411861ed1/",
  cta: "Try Qustodio",
};

const PREGNANCY: OfferGroup = {
  label: "For parents & families",
  offers: [QUSTODIO],
};

const AUTO: OfferGroup = {
  label: "Car & driving services",
  offers: [
    // e.g. auto-loan / refi marketplaces, car insurance comparison.
  ],
};

// ── Live offers (named so the homepage pool can reuse them) ──────
const NORDVPN: Offer = {
  id: "nordvpn",
  network: "admitad",
  name: "NordVPN",
  blurb:
    "Keep your work and financial data private with one of the most trusted VPNs — secure browsing on any network.",
  url: "https://qwpeg.com/g/mai1uhgx1645d9374ef3004ed038cb/",
  cta: "Get NordVPN",
};
const LENOVO: Offer = {
  id: "lenovo",
  network: "admitad",
  name: "Lenovo",
  blurb:
    "Laptops, desktops and accessories for work and business, direct from the world's #1 PC maker.",
  url: "https://bednari.com/g/6iia5dppfe45d9374ef3cc01b591a8/",
  cta: "Shop Lenovo",
};
const PUREVPN: Offer = {
  id: "purevpn",
  network: "admitad",
  name: "PureVPN",
  blurb:
    "Encrypt your connection and protect your data on any network with a fast, no-logs VPN.",
  url: "https://plrvq.com/c/ayvzzawv4045d9374ef3dd63dd688c/",
  cta: "Get PureVPN",
};
const COURSERA: Offer = {
  id: "coursera",
  network: "admitad",
  name: "Coursera",
  blurb:
    "Earn certificates and specializations from top universities and companies like Yale, Google and IBM.",
  url: "https://thevospad.com/g/e7zq1rwhrg45d9374ef348547b1485/",
  cta: "Explore Coursera",
};
const OPENART: Offer = {
  id: "openart",
  network: "indoleads",
  name: "OpenArt AI",
  blurb:
    "Create images and video with fast AI generation tools — 15% off with code LEADS15.",
  url: "https://io0.xyz/6a885e9645132",
  cta: "Try OpenArt",
  badge: "15% OFF",
};
const EASEUS: Offer = {
  id: "easeus",
  network: "indoleads",
  name: "EaseUS",
  blurb:
    "Recover lost files, manage disks and back up data.",
  url: "https://i0x.xyz/6a885f89c22cd",
  cta: "Get EaseUS",
  badge: "20% OFF",
};
const ADGUARD: Offer = {
  id: "adguard",
  network: "admitad",
  name: "AdGuard",
  blurb:
    "Block ads and trackers and browse privately with AdGuard's ad blocker and VPN.",
  url: "https://dhwnh.com/g/xc497owldv45d9374ef3a9584d7a68/",
  cta: "Get AdGuard",
};
const PROHOSTER: Offer = {
  id: "prohoster",
  network: "admitad",
  name: "ProHoster",
  blurb:
    "Reliable web hosting, VPS and dedicated servers from $2.5/mo with 24/7 support.",
  url: "https://ntzgd.com/g/gaetfoqpj745d9374ef3934d4157fe/",
  cta: "Try ProHoster",
};
const NORDPASS: Offer = {
  id: "nordpass",
  network: "admitad",
  name: "NordPass",
  blurb:
    "Password manager from the team behind NordVPN — autofill, secure sharing and zero-knowledge encryption across all your devices.",
  url: "https://rkdro.com/g/mx19yq7dtc45d9374ef3410fff306a/",
  cta: "Get NordPass",
};
const ENVATO: Offer = {
  id: "envato",
  network: "admitad",
  name: "Envato",
  blurb:
    "Unlimited downloads of 19M+ templates, stock video, music, photos and fonts for your projects — from $16.50/mo.",
  url: "https://xcdus.com/g/5gu8irreos45d9374ef3a186dc55d3/",
  cta: "Browse Envato",
};
const NOTION: Offer = {
  id: "notion",
  network: "indoleads",
  name: "Notion",
  blurb:
    "One workspace for notes, docs, tasks and wikis — organize work and life, with free and paid plans.",
  url: "https://i05o.xyz/6aa7d02b211a3",
  cta: "Try Notion",
};
const INSTAREM: Offer = {
  id: "instarem",
  network: "indoleads",
  name: "Instarem",
  blurb:
    "Send money abroad at great exchange rates with low, transparent fees — fast, secure international transfers.",
  url: "https://i07o.xyz/6aa7cfe2483c4",
  cta: "Compare rates",
};
const TRADINGVIEW: Offer = {
  id: "tradingview",
  network: "indoleads",
  name: "TradingView",
  blurb:
    "Real-time charts and market data for stocks, crypto and forex — powerful technical analysis for any level.",
  url: "https://z03o.xyz/6aa7cf97bf91e",
  cta: "Open TradingView",
};
const KEYCENSE: Offer = {
  id: "keycense",
  network: "admitad",
  name: "Keycense",
  blurb:
    "Instant digital keys for games, Windows, Office and antivirus — delivered by email in seconds at discount prices.",
  url: "https://grfpr.com/g/m5f0y6qe4x45d9374ef35fef375e5b/",
  cta: "Shop Keycense",
};
// EU-geo offer (bluettipower.eu). Only shown to European visitors — see
// euOffersForCalc + the client-side <EuOfferBlock> timezone gate.
const BLUETTI: Offer = {
  id: "bluetti",
  network: "indoleads",
  name: "BLUETTI",
  blurb:
    "Portable power stations, solar generators and solar panels for backup power at home, off-grid and on the road.",
  url: "https://z05o.xyz/6aa7d19799ad8",
  cta: "Shop BLUETTI",
};

// Square removed 2026-10-12 — Admitad reversed the approval (connection_status
// went active → declined within days), so the deeplink went dead ("you don't
// work with the program" on clicks).
const BUSINESS: OfferGroup = {
  label: "Tools you may like",
  offers: [NORDVPN, LENOVO, OPENART, ENVATO, NOTION],
};

// Money-transfer / FX intent (currency converter).
const MONEY_TRANSFER: OfferGroup = {
  label: "Sending money abroad?",
  offers: [INSTAREM],
};

// Investing / markets intent (return & savings-growth calculators).
const INVESTING: OfferGroup = {
  label: "For your investing",
  offers: [TRADINGVIEW],
};

const VEVOR: Offer = {
  id: "vevor",
  network: "admitad",
  name: "VEVOR",
  blurb:
    "Tools, machinery and equipment for your home, garage, workshop and garden — pro-grade gear at unbeatable prices, shipped fast from local warehouses.",
  url: "https://rzekl.com/g/b9jm5dg8a845d9374ef3fcfaae913b/",
  cta: "Shop VEVOR",
};
const COSTWAY: Offer = {
  id: "costway",
  network: "indoleads",
  name: "Costway",
  blurb:
    "10,000+ products for home, garden and garage — furniture, patio, sporting goods and tools at better-than-Amazon prices.",
  url: "https://z15o.xyz/6acdd4ee5655f",
  cta: "Shop Costway",
  badge: "10% OFF",
};

const HOME: OfferGroup = {
  label: "For your project",
  offers: [VEVOR, COSTWAY],
};

const MACPAW: Offer = {
  id: "macpaw",
  network: "indoleads",
  name: "MacPaw",
  blurb:
    "CleanMyMac and more from MacPaw — clear out junk, speed up your Mac and keep it secure. Trusted by millions.",
  url: "https://o10o.xyz/6acdd53578e2d",
  cta: "Get CleanMyMac",
  badge: "10% OFF",
};

const TECH: OfferGroup = {
  label: "Tools & software you may like",
  offers: [NORDPASS, EASEUS, PUREVPN, KEYCENSE, MACPAW],
};


// Keeper (HasOffers direct program, owner account aff_id 2191, offer 25):
// $50 CPA per free-trial start. Served through our /go/keeper cloak so the page
// label travels as aff_sub (see next.config redirects) and crawlers stay off
// the raw tracking link. US tax-season intent only. Since 28.11 no partner URL is
// written into HTML at all (click-time token, src/lib/gotoken.ts).
const KEEPER: Offer = {
  id: "keeper",
  name: "Keeper",
  network: "hasoffers",
  blurb:
    "Tax filing built for freelancers and 1099 workers: it finds write-offs in your bank transactions, estimates quarterly payments and files your return. Free trial.",
  url: "https://keepertax.go2cloud.org/aff_c?offer_id=25&aff_id=2191",
  cta: "Try Keeper free",
};

// Keeper disabled 03.12: tracking link returns HTTP 404 (go2cloud offer 25 / aff 2191)
// — worked 20.11, dead since; re-enable (offers: [KEEPER]) once the HasOffers
// account/offer is confirmed live. TAX with no offers renders nothing.
const TAX: OfferGroup = {
  label: "File your taxes with",
  offers: [],
};

const EDUCATION: OfferGroup = {
  label: "Level up your skills",
  offers: [COURSERA],
};

/**
 * Curated pool for the homepage. One offer per vertical (no duplicate
 * categories, so two VPNs never appear together). <HomeOffers/> shuffles it
 * client-side so the block rotates across visits. Safe to leave empty.
 */
export const HOME_OFFERS_LABEL = "Handpicked tools & deals";
export const HOME_FEATURED: Offer[] = [NORDVPN, COURSERA, LENOVO, OPENART, EASEUS, ADGUARD, PROHOSTER, QUSTODIO, ENVATO, VEVOR];

const PREGNANCY_SLUGS = new Set(["due-date-calculator", "ovulation-calculator"]);
// Tech-leaning converters: a developer/IT audience, the likeliest VPN buyers.
const TECH_SLUGS = new Set([
  "data-storage-converter",
  "number-base-converter",
]);
// Student / education pages.
const EDUCATION_SLUGS = new Set(["gpa-calculator", "grade-calculator"]);
// Currency conversion → money-transfer intent.
const CURRENCY_SLUGS = new Set(["currency-converter"]);
// Self-employed / 1099 tax intent → Keeper (tax filing), not a personal loan.
const TAX_SLUGS = new Set([
  "quarterly-estimated-tax-calculator",
  // UK page: US lending offers would be irrelevant, so it takes the (empty) tax group.
  "uk-self-assessment-tax-calculator",
  "1099-vs-w2-calculator",
  "self-employment-tax-calculator",
  "income-tax-calculator",
  "bonus-tax-calculator",
  "mileage-reimbursement-calculator",
  "capital-gains-tax-calculator",
]);
// Investment / savings-growth calculators → markets intent (better match than a
// loan offer, so these override the finance→FINANCIAL default below).
const INVESTING_SLUGS = new Set([
  "compound-interest-calculator",
  "annuity-calculator",
  "roi-calculator",
  "rule-of-72-calculator",
  "retirement-savings-calculator",
  "401k-calculator",
  "roth-ira-calculator",
  "hsa-calculator",
  "capital-gains-tax-calculator",
  "cd-calculator",
  "savings-goal-calculator",
  "simple-interest-calculator",
  "inflation-calculator",
  "traditional-ira-calculator",
  "cagr-calculator",
  "apy-calculator",
  "dividend-calculator",
  "fire-calculator",
  "coast-fire-calculator",
]);

// ── Geo-targeted offers ──────────────────────────────────────────
// Some programs only pay for specific regions (e.g. BLUETTI is EU-only).
// We keep pages fully static (prerendered + CDN-cached) by gating these
// CLIENT-SIDE on the visitor's timezone via <EuOfferBlock>, rather than
// reading request headers on the server. The group below shows in ADDITION
// to the normal offersForCalc() block, on energy/power-intent pages where a
// portable power station / solar generator is a natural fit.
const BLUETTI_EU: OfferGroup = {
  label: "Backup & solar power",
  offers: [BLUETTI],
};
// Pages with power/energy intent → BLUETTI (EU visitors only).
const BLUETTI_SLUGS = new Set(["electricity-cost-calculator"]);

/**
 * EU-only offer group for a calculator, or null. Rendered by the client-side
 * <EuOfferBlock>, which shows it only when the visitor's timezone is European
 * — so US/UK/CA/AU visitors never see it and pages stay static.
 */
export function euOffersForCalc(calc: CalcDef): OfferGroup | null {
  if (BLUETTI_SLUGS.has(calc.slug)) return BLUETTI_EU;
  return null;
}

/** The affiliate offer group for a calculator, or null (ads-only). */
export function offersForCalc(calc: CalcDef): OfferGroup | null {
  if (TAX_SLUGS.has(calc.slug)) return TAX;
  if (PREGNANCY_SLUGS.has(calc.slug)) return PREGNANCY;
  if (EDUCATION_SLUGS.has(calc.slug)) return EDUCATION;
  if (TECH_SLUGS.has(calc.slug)) return TECH;
  if (CURRENCY_SLUGS.has(calc.slug)) return MONEY_TRANSFER;
  if (INVESTING_SLUGS.has(calc.slug)) return INVESTING;
  switch (calc.category) {
    case "finance":
      return FINANCIAL;
    case "auto":
      return AUTO;
    case "health":
      return FITNESS;
    case "business":
      return BUSINESS;
    case "homediy":
      return HOME;
    default:
      // math / datetime / conversions → AdSense only
      return null;
  }
}

/** Every offer by id — the /go route resolves destinations from here. */
export const ALL_OFFERS: Offer[] = [UPGRADE, QUSTODIO, NORDVPN, LENOVO, PUREVPN, COURSERA, OPENART, EASEUS, ADGUARD, PROHOSTER, NORDPASS, ENVATO, NOTION, INSTAREM, TRADINGVIEW, KEYCENSE, BLUETTI, VEVOR, COSTWAY, MACPAW, KEEPER];
