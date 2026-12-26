import { describe, expect, it } from "vitest";
import { toCsv } from "../src/lib/csv";

describe("CSV export safety", () => {
  it("escapes commas and quotes", () => {
    expect(toCsv([{ note: 'a,b"c' }])).toContain('"a,b""c"');
  });
  it("neutralizes spreadsheet formula prefixes", () => {
    expect(toCsv([{ value: "=HYPERLINK(\"https://example.test\")" }])).toContain("'=HYPERLINK");
  });
});
