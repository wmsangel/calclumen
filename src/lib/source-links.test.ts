import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import checked from "./checked-sources.json";

// Owner rule 28.12.2026: every source link is opened and matched against its label
// before it ships. A new or changed URL fails here until it is added to
// checked-sources.json after that check. `unverified` holds links whose site refused
// our check; that list may only shrink.
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(n) && !n.endsWith(".test.ts") ? [p] : [];
  });
}

const used = new Set(
  walk("src/app").flatMap((p) =>
    [...readFileSync(p, "utf8").matchAll(/\burl:\s*"(https?:\/\/[^"]+)"/g)].map((m) => m[1]),
  ),
);
const known = [...checked.verified, ...checked.unverified];

describe("source links", () => {
  it("finds the sources at all", () => {
    expect(used.size).toBeGreaterThan(80);
  });
  it("every source URL has been checked", () => {
    expect([...used].filter((u) => !known.includes(u))).toEqual([]);
  });
  it("the list has no stale entries", () => {
    expect(known.filter((u) => !used.has(u))).toEqual([]);
  });
  it("the unverified list only shrinks", () => {
    expect(checked.unverified.length).toBeLessThanOrEqual(4);
  });
});
