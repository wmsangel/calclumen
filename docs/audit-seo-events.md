# Audit: SEO invariants, links, and events (CalcLumen)

Date: 2026-12-04 (Asia/Bishkek). Branch: `cursor/audit-seo-events`. Read-only; no source changes.

Scope: registry, metadata/sitemap/robots, JSON-LD, network/partner links, analytics events, headers, dead code.

---

## 1. Registry invariants

**Verdict: PASS** (with one soft gap on topical clusters)

| Check | Result | Evidence |
|---|---|---|
| Unique slugs | PASS — 140 calculators, 140 unique | `src/lib/calculators/registry.ts` catalog; runtime count via registry import |
| Every slug has a page dir | PASS — 0 missing `src/app/[locale]/<slug>/page.tsx` | Directory scan vs registry |
| Description length 120–155 | PASS — min 121, max 155, 0 violators | All `CalcDef.description` values |
| Category id valid | PASS — every `category` ∈ `categories` | `registry.ts` `CategoryId` + `categories` (L41–~110) |
| FAQ ≥3 + intro ≥2 paragraphs | PASS — 0 violators across 140 pages | Parsed each calculator `page.tsx` `faq` / `intro` arrays |
| Appears in a cluster **or** category page | PASS — all 8 category hubs exist (`finance`, `auto`, `business`, `health`, `date-time`, `math`, `conversions`, `home-diy`) and list category members via `category-page.tsx` / hubs | Category page files under `src/app/[locale]/<cat>/page.tsx` |

**Soft gap (not a hard fail of the stated “cluster or category” rule):** topical `CLUSTERS` exist **only for finance** (`src/lib/calculators/clusters.ts` L18–115). Coverage:

| Category | Total | In topical cluster | Unclustered |
|---|---:|---:|---:|
| finance | 60 | 54 | 6 |
| auto / business / health / datetime / math / conversions / homediy | 80 | 0 | 80 |

Finance unclustered (still on `/finance`): `property-tax-calculator`, `traditional-ira-calculator`, `cagr-calculator`, `apy-calculator`, `dividend-calculator`, `fire-calculator`. Notably `fire-calculator` is not in `retirement-investing` (`clusters.ts` L62–76).

**Fix:** Expand `CLUSTERS` beyond finance (M); add the six finance orphans into existing clusters (S) — especially `fire-calculator` → `retirement-investing`.

---

## 2. SEO metadata / sitemap / robots

**Verdict: PASS**

| Check | Result | Evidence |
|---|---|---|
| Calculator `generateMetadata` via `pageMetadata` | PASS — 140/140 | Every calculator `page.tsx` imports/calls `pageMetadata` |
| Canonical + hreflang `en-US` / `x-default` | PASS | `src/lib/seo/metadata.ts` L33–37 |
| Programmatic units/data/combinations use `clusterRobots()` | PASS | `units/[slug]/page.tsx`, `data/[slug]/page.tsx`, `combinations/[slug]/page.tsx` import `clusterRobots` from `src/lib/cluster-core.ts` L79–83 |
| Non-allowlisted core clusters are noindex | PASS | `clusterRobots` returns `{ index: false, follow: true }` when slug ∉ `CLUSTER_CORE` |
| Other thin clusters noindex | PASS | e.g. `convert/[pair]/page.tsx` L61, `roman-numerals/[slug]/page.tsx` L50, `number-in-words/[slug]/page.tsx` L52, root percent-of `[slug]/page.tsx` L54, math clusters (`factors`, `percent`, …) |
| Sitemap contents | PASS — exactly home + 8 hubs + guides hub + 26 guides + 8 legal/info + support + 140 calculators + 57 allowlisted cluster URLs = **242** entries (1 locale) | `src/app/sitemap.ts` L18–82; runtime `sitemap().length === 242` |
| Sitemap excludes search + noindex thin pages | PASS — no `/search`; only `CLUSTER_CORE` cluster URLs (57) | `sitemap.ts` L76–91; search absent |

`CLUSTER_CORE` sizes: units 21, data 10, combinations 26 (`cluster-core.ts` L8–71).

**Fix:** None required. Optional: document sitemap composition in `docs/` so future PRs don’t re-add thin URLs (S).

---

## 3. Structured data

**Verdict: PASS**

| Check | Result | Evidence |
|---|---|---|
| No `HowTo` | PASS | Zero matches for `HowTo` under `src/` |
| No fabricated ratings | PASS | Zero `aggregateRating` / `ratingValue` |
| Calculator WebApplication + FAQPage + BreadcrumbList | PASS | `src/components/calc-shell.tsx` L106–168 |
| `dateModified` from `calc-updated.json` | PASS — every registry slug has an entry (140/140); JSON-LD uses `updatedIso(slug)` | `calc-shell.tsx` L27–37, L118; `src/lib/generated/calc-updated.json` |
| Guides JSON-LD | Present with `dateModified` from guide metadata | `guides/[slug]/page.tsx` ~L106 |
| Sitewide Organization / WebSite | `site-jsonld.tsx` (includes Person `url: AUTHOR.site` in JSON-LD only — not an HTML `<a>`) | L24–28 |

**Fix:** None. Keep regenerating `calc-updated.json` when adding calculators (already scripted).

---

## 4. Links (network + partner)

**Verdict: PASS**

| Check | Result | Evidence |
|---|---|---|
| Network-domain `<a>` has `rel` containing `nofollow` | PASS | `network-promo.tsx` L24 (`nofollow noopener`); `calc-shell.tsx` L285 cross-links; `studio-credit.tsx` L14; `house-ad.tsx` L25 (`sponsored nofollow`); offer/amazon panels use `sponsored nofollow` |
| Sitewide footer/layout network links | PASS — footer has only internal Links + `StudioCredit` (izagorodnyi.dev) | `site-footer.tsx` L19–133, L75; comment L70 |
| Network block only on `/` and `/about` | PASS | `NetworkPromo` imported only in `page.tsx` (home) and `about/page.tsx` |
| House cross-promo only where allowed | PASS — `AdSlot house` only on home (`page.tsx` L82); elsewhere `AdSlot` returns null | `ad-slot.tsx` L8–9 |
| Partner/tracking hosts not in rendered HTML components | PASS for listed hosts | `go2cloud`, `gettracker`, `qwpeg`, `thevospad`, `zejcl`, `rzekl`, `z15o.xyz`, `o10o.xyz`, `amazon.com/s?` appear in `src/lib/offers.ts` and/or `src/lib/amazon.ts` (+ tests); UI uses `publicOffer()` (strips `url`, L27–28) + `data-go` / `ClickTracker` (`offer-panel.tsx`, `home-offers.tsx`, `amazon-link.tsx`, `click-tracker.tsx`) |

**Notes:** `AUTHOR.site` / `izagorodnyi.dev` also appear in JSON-LD (`site-jsonld.tsx`) — not crawlable HTML anchors. About page links GitHub with `rel="noopener me"` (not a network domain).

**Fix:** None required. Optional invariant test that greps built HTML for partner hosts (M) — covered by next prompt’s offers tests partially.

---

## 5. Events (network standard)

**Verdict: PASS with gaps on non-tool page types**

### Emitters (`track()` callers)

| Event | Where | Params |
|---|---|---|
| `tool_opened` | `calc-use-tracker.tsx` L21 (CalcShell); `tool-events.tsx` L15 (programmatic tools) | `tool`, `item` |
| `tool_used` | `calc-use-tracker.tsx` L31 | `tool`, `item`, `action: "calculate"` |
| `print` | `print-button.tsx` L13; `car-maintenance.tsx` L31 | `tool`, `item` |
| `download` | `car-maintenance.tsx` L32 only | `tool`, `format: "print"` |
| `affiliate_click` | `click-tracker.tsx` L45 | `network`, `placement`, `item`, `tool` |
| `cta_click` | `tracked-link.tsx` L18 (`guide_card` / `spotlight` on CalcShell); `feedback-fab.tsx` L89 (`support`) | `placement`, `tool?`, `item` |
| `outbound_click` | `studio-credit.tsx` L16 | `host`, `placement: "footer"` |
| `search` | `site-search.tsx` L127 | **`len`, `kind` only** (`tool` \| `empty`) — no free text |
| `share` | `result-actions.tsx` L14; `embed-snippet.tsx` L35 | `method`, `tool`, `item` |
| `feedback_open` / `feedback_submit` | `feedback-fab.tsx` | `item: "feedback"` |

Layout always mounts `ClickTracker` + `FeedbackFab` (`layout.tsx` L43–51).

### Page types with weak / no tool events

| Page type | Events today | Gap |
|---|---|---|
| Calculator (CalcShell) | `tool_opened` / `tool_used` + share/print/affiliate/cta | OK |
| Programmatic units/data/combinations + most math clusters | `tool_opened` via `ToolEvents` | OK |
| `convert/[pair]`, `number-in-words/[slug]`, root percent-of `[slug]` | **no** `ToolEvents` | Missing `tool_opened` |
| Guides hub + guide articles | none (beyond global feedback) | No guide open/CTA |
| Category hubs | none | No hub browse signal |
| Home | `search` (SiteSearch), affiliate via home offers, feedback | No dedicated home CTA taxonomy beyond those |
| `/search` | `search` via `SiteSearch` | OK |
| Free-text in events | **none found** — search correctly sends only `len`/`kind` | OK |

**Fix:** Add `<ToolEvents />` to `convert`, `number-in-words`, and percent-of catch-all pages (S). Optionally fire a single `cta_click` / `tool_opened`-style event on guide and category entry (S–M) if product wants hub analytics.

---

## 6. CSP / headers

**Verdict: PASS (no CSP yet; security headers present)**

`next.config.ts` L3–17 / L20–21 sets for `/:path*`:

- `X-Content-Type-Options: nosniff`
- `X-DNS-Prefetch-Control: on`
- `X-Frame-Options: SAMEORIGIN`
- `X-Permitted-Cross-Domain-Policies: none`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

**No `Content-Security-Policy` header today.** Beacon already loads `https://b.izntools.com/b.js` (`layout.tsx` ~L55).

**If CSP is ever added it must allow:**

- `script-src` / `connect-src`: `https://b.izntools.com`
- Google Tag / Analytics: `googletagmanager.com`, `google-analytics.com` (and `www.` variants as used)
- Ads: `pagead2.googlesyndication.com` (and related AdSense hosts actually loaded)

**Fix:** When introducing CSP, draft allowlist against live third-party scripts first (M); do not ship CSP that breaks the izn beacon.

---

## 7. Dead code

**Verdict: list only (no removals in this audit)**

| Item | Status | Evidence |
|---|---|---|
| `src/components/ezoic.tsx` (`Ezoic`) | Unused — layout comment says disabled 2026-08-27; import commented out | `layout.tsx` ~L48 |
| `src/components/ezoic-slot.tsx` (`EzoicSlot`) | Unused — no importers | ripgrep |
| `src/components/house-ad.tsx` / `src/lib/house-ads.ts` | **Not dead** — used when `AdSlot house` on home | `page.tsx` L82 → `ad-slot.tsx` → `HouseAd` |
| `ads.txt` Ezoic redirect env | Optional path only if `NEXT_PUBLIC_EZOIC_ADSTXT` set | `src/app/ads.txt/route.ts` L15–19 |

**Fix:** Delete or quarantine Ezoic components behind a clearly named `legacy/` once Incubator is abandoned (S), or re-enable when approved.

---

## Top-10 fixes (ranked)

| # | Fix | Effort | Why |
|---|---|---|---|
| 1 | Add `fire-calculator` (and 5 other finance orphans) to finance `CLUSTERS` | S | Improves related-calc topical linking; fire is retirement-adjacent |
| 2 | Mount `<ToolEvents />` on `convert`, `number-in-words`, percent-of `[slug]` | S | Closes `tool_opened` holes on live tool pages |
| 3 | Add topical clusters for non-finance categories (auto, health, math, …) | M | 80 calcs rely only on category hubs for grouping |
| 4 | Guide / category light analytics (`cta_click` or page-type open) | S–M | Hubs/guides currently silent beyond feedback |
| 5 | Remove or archive unused `ezoic.tsx` / `ezoic-slot.tsx` | S | Dead code confusion |
| 6 | Vitest invariant: description length + FAQ/intro counts + unique slugs | S | Prevent regressions (next prompt) |
| 7 | Vitest: partner hosts never appear outside `offers.ts` / `amazon.ts` + `publicOffer` strips `url` | S | Lock affiliate cloaking |
| 8 | Vitest: sitemap URL set equals allowlist composition | S | Stop accidental noindex/sitemap drift |
| 9 | Document CSP allowlist (beacon + GTM + AdSense) before enabling | M | Avoid breaking analytics/ads |
| 10 | Re-check `calc-updated.json` in CI when registry grows | S | Keep WebApplication `dateModified` honest |

---

## Commands used (read-only)

- Registry/sitemap/cluster scans via `npx tsx -e '…'` importing project modules
- `rg` / filesystem listing for pages, `track(`, partner hosts, JSON-LD keywords
- No `src/` edits; no push/deploy
