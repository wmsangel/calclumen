import { describe, expect, it } from "vitest";
import { csvField, toCsv } from "@/lib/csv";

describe("csv", () => {
  it("writes numbers plainly, rounded to cents", () => {
    expect(csvField(1234.5678)).toBe("1234.57");
    expect(csvField(-5)).toBe("-5");
    expect(csvField(NaN)).toBe("");
  });
  it("quotes commas, quotes and newlines", () => {
    expect(csvField('a,"b"')).toBe('"a,""b"""');
    expect(csvField("x\ny")).toBe('"x\ny"');
  });
  it("neutralises spreadsheet formulas in text", () => {
    expect(csvField("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvField("@cmd")).toBe("'@cmd");
  });
  it("joins rows with CRLF and ends with a newline", () => {
    expect(toCsv(["Year", "Balance"], [[1, 100.1], [2, 200]])).toBe("Year,Balance\r\n1,100.1\r\n2,200\r\n");
  });
});
