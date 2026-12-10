import { describe, expect, it } from "vitest";
import {
  CLUSTER_CORE,
  clusterRobots,
  coreSiblings,
  type CoreCluster,
} from "@/lib/cluster-core";
import { parseChooseSlug } from "@/lib/programmatic/combinations";
import { parseSizeSlug } from "@/lib/programmatic/datasize";
import { parseUnitSlug } from "@/lib/programmatic/units";

const CLUSTERS: CoreCluster[] = ["units", "data", "combinations"];

describe("CLUSTER_CORE", () => {
  it("has 28 units, 11 data, 26 combinations with no duplicates", () => {
    expect(CLUSTER_CORE.units).toHaveLength(28);
    expect(CLUSTER_CORE.data).toHaveLength(11);
    expect(CLUSTER_CORE.combinations).toHaveLength(26);

    for (const name of CLUSTERS) {
      const list = CLUSTER_CORE[name];
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it("every units slug is parsed by parseUnitSlug", () => {
    for (const slug of CLUSTER_CORE.units) {
      expect(parseUnitSlug(slug), slug).not.toBeNull();
    }
  });

  it("every data slug is parsed by parseSizeSlug", () => {
    for (const slug of CLUSTER_CORE.data) {
      expect(parseSizeSlug(slug), slug).not.toBeNull();
    }
  });

  it("every combinations slug is parsed by parseChooseSlug", () => {
    for (const slug of CLUSTER_CORE.combinations) {
      expect(parseChooseSlug(slug), slug).not.toBeNull();
    }
  });
});

describe("clusterRobots", () => {
  it("returns index:true only for allowlisted slugs", () => {
    for (const name of CLUSTERS) {
      for (const slug of CLUSTER_CORE[name]) {
        expect(clusterRobots(name, slug)).toEqual({ index: true, follow: true });
      }
      expect(clusterRobots(name, "not-on-allowlist")).toEqual({
        index: false,
        follow: true,
      });
    }
  });
});

describe("coreSiblings", () => {
  it("never returns the slug itself", () => {
    for (const name of CLUSTERS) {
      for (const slug of CLUSTER_CORE[name]) {
        const sibs = coreSiblings(name, slug);
        expect(sibs).not.toContain(slug);
        expect(sibs.length).toBeGreaterThan(0);
        expect(sibs.length).toBeLessThanOrEqual(8);
      }
    }
  });
});
