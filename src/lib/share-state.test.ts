import { describe, expect, it } from "vitest";
import { decodeState, encodeState, slugKey, uniqueKeys } from "@/lib/share-state";

describe("share-state", () => {
  it("slugs labels and keeps keys short", () => {
    expect(slugKey("Loan amount ($)")).toBe("loan-amount");
    expect(slugKey("Interest rate (APR %)")).toBe("interest-rate-apr");
    expect(slugKey("  ").length).toBe(0);
    expect(slugKey("a".repeat(60)).length).toBeLessThanOrEqual(28);
  });
  it("makes duplicate keys unique in order", () => {
    expect(uniqueKeys(["rate", "rate", "term", "rate", ""])).toEqual(["rate", "rate-2", "term", "rate-3", "field"]);
  });
  it("round-trips values including separators", () => {
    const pairs: [string, string][] = [["amount", "250000"], ["note", "a|b:c"], ["mode", "1"]];
    const back = decodeState(encodeState(pairs));
    expect(back.get("amount")).toBe("250000");
    expect(back.get("note")).toBe("a|b:c");
    expect(back.get("mode")).toBe("1");
  });
  it("ignores malformed parts and empty input", () => {
    expect(decodeState(null).size).toBe(0);
    expect(decodeState("nocolon|:x|ok:%E0%A4%A|good:5").get("good")).toBe("5");
    expect(decodeState("nocolon|:x|ok:%E0%A4%A|good:5").has("ok")).toBe(false);
  });
});
