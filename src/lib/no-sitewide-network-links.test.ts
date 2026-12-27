import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Owner decision 27.12.2026: no sitewide or repeated list of sister-site links (SEO audit:
// network footers were almost all of the sites' inbound links). Single in-body links live in
// src/lib/cross-links.ts; the "Made by" credit stays in the footer.
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts)$/.test(n) ? [p] : [];
  });
}

describe("no sitewide network link list", () => {
  const files = walk("src").filter((p) => !p.endsWith(".test.ts"));
  it("nothing renders the NETWORK_SITES list", () => {
    const users = files.filter((p) => readFileSync(p, "utf8").includes("NETWORK_SITES") && !p.endsWith("src/lib/network.ts"));
    expect(users).toEqual([]);
  });
  it("no NetworkPromo component", () => {
    expect(files.filter((p) => /NetworkPromo/.test(readFileSync(p, "utf8")))).toEqual([]);
  });
});
