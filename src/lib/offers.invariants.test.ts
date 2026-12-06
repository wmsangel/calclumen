import { describe, expect, it } from "vitest";
import { calculators } from "@/lib/calculators/registry";
import { goDestination } from "@/lib/go";
import {
  ALL_OFFERS,
  offersForCalc,
  publicOffer,
  type Offer,
} from "@/lib/offers";
import { SUBID_PARAM } from "@/lib/subid";

describe("offers invariants", () => {
  it("every Offer has a unique id, non-empty blurb, https url, and a network", () => {
    const ids = ALL_OFFERS.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const offer of ALL_OFFERS) {
      expect(offer.id.length).toBeGreaterThan(0);
      expect(offer.blurb.trim().length).toBeGreaterThan(0);
      expect(offer.url.startsWith("https://"), offer.id).toBe(true);
      expect(offer.network).toBeTruthy();
    }
  });

  it("publicOffer output has no url key", () => {
    for (const offer of ALL_OFFERS) {
      const pub = publicOffer(offer);
      expect(Object.prototype.hasOwnProperty.call(pub, "url")).toBe(false);
      expect("url" in pub).toBe(false);
      expect(pub.id).toBe(offer.id);
    }
  });

  it("ALL_OFFERS contains every offer referenced by offersForCalc for every calculator", () => {
    const byId = new Set(ALL_OFFERS.map((o) => o.id));
    for (const calc of calculators) {
      const group = offersForCalc(calc);
      if (!group) continue;
      for (const offer of group.offers) {
        expect(byId.has(offer.id), `${calc.slug} → ${offer.id}`).toBe(true);
      }
    }
  });

  it("goDestination adds the network sub-id param calclumen-<label> for every offer", () => {
    const label = "loan-calculator";
    for (const offer of ALL_OFFERS) {
      const dest = goDestination(offer.id, label);
      expect(dest, offer.id).toBeTruthy();
      const param = SUBID_PARAM[offer.network as Offer["network"]];
      if (param === null) {
        // house network: destination is the raw URL with no sub-id rewrite
        expect(dest).toBe(offer.url);
        continue;
      }
      expect(dest!).toContain(`${param}=calclumen-${label}`);
    }
  });
});
