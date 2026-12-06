import { describe, expect, it } from "vitest";
import {
  calculators,
  categories,
  relatedCalcs,
} from "@/lib/calculators/registry";
import { CLUSTERS } from "@/lib/calculators/clusters";

describe("registry invariants", () => {
  it("has unique slugs and unique titles", () => {
    const slugs = calculators.map((c) => c.slug);
    const titles = calculators.map((c) => c.title);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("every category id exists in categories", () => {
    const ids = new Set(categories.map((c) => c.id));
    for (const calc of calculators) {
      expect(ids.has(calc.category), calc.slug).toBe(true);
    }
  });

  it("every description is 120–155 characters", () => {
    for (const calc of calculators) {
      const n = calc.description.length;
      expect(n, `${calc.slug}: ${n}`).toBeGreaterThanOrEqual(120);
      expect(n, `${calc.slug}: ${n}`).toBeLessThanOrEqual(155);
    }
  });

  it("every slug matches /^[a-z0-9-]+$/", () => {
    for (const calc of calculators) {
      expect(calc.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("relatedCalcs returns 4 distinct siblings never including self, for every calculator", () => {
    for (const calc of calculators) {
      const related = relatedCalcs(calc.slug);
      expect(related).toHaveLength(4);
      const relatedSlugs = related.map((r) => r.slug);
      expect(new Set(relatedSlugs).size).toBe(4);
      expect(relatedSlugs).not.toContain(calc.slug);
    }
  });

  it("every clusters.ts slug exists in the registry and no slug is in two clusters", () => {
    const registry = new Set(calculators.map((c) => c.slug));
    const seen = new Map<string, string>();
    for (const list of Object.values(CLUSTERS)) {
      for (const cluster of list ?? []) {
        for (const slug of cluster.slugs) {
          expect(registry.has(slug), `unknown cluster slug ${slug}`).toBe(true);
          expect(
            seen.has(slug),
            `slug ${slug} already in cluster ${seen.get(slug)}`,
          ).toBe(false);
          seen.set(slug, cluster.id);
        }
      }
    }
  });
});
