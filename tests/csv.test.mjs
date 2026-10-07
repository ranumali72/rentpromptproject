// Unit tests for lib/csv.ts — the one CSV writer behind every admin analytics export.
// Run: pnpm test:unit   (plain `node --test`; Node strips the TypeScript types itself)
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { csvCell, toCsv } from "../lib/csv.ts";

describe("csvCell", () => {
  it("leaves plain text and numbers alone", () => {
    assert.equal(csvCell("Priya Patidar"), "Priya Patidar");
    assert.equal(csvCell(46006), "46006");
    assert.equal(csvCell(-12.5), "-12.5"); // a real negative number is data, not a formula
    assert.equal(csvCell(true), "true");
  });

  it("renders null, undefined and non-finite numbers as empty", () => {
    assert.equal(csvCell(null), "");
    assert.equal(csvCell(undefined), "");
    assert.equal(csvCell(Number.NaN), "");
    assert.equal(csvCell(Number.POSITIVE_INFINITY), "");
  });

  it("quotes commas, quotes and line breaks (RFC 4180)", () => {
    assert.equal(csvCell("a,b"), '"a,b"');
    assert.equal(csvCell('say "hi"'), '"say ""hi"""');
    assert.equal(csvCell("line1\nline2"), '"line1\nline2"');
  });

  it("neutralises spreadsheet formulas in user-controlled text", () => {
    for (const evil of ["=HYPERLINK(\"http://x\")", "+1+1", "-2+3", "@SUM(A1)", "\tcmd", "\rcmd"]) {
      assert.ok(csvCell(evil).replace(/^"/, "").startsWith("'"), `not neutralised: ${JSON.stringify(evil)}`);
    }
    // a negative-looking STRING is text from a user, so it is guarded too
    assert.ok(csvCell("-5 coins").startsWith("'"));
  });

  it("writes dates as ISO strings", () => {
    assert.equal(csvCell(new Date("2026-10-05T01:27:00.000Z")), "2026-10-05T01:27:00.000Z");
    assert.equal(csvCell(new Date("nope")), "");
  });
});

describe("toCsv", () => {
  it("joins a header and rows with CRLF and a trailing newline", () => {
    assert.equal(toCsv(["Name", "Amount"], [["A", 1], ["B,C", 2]]), 'Name,Amount\r\nA,1\r\n"B,C",2\r\n');
  });

  it("emits only the header when there are no rows", () => {
    assert.equal(toCsv(["Name"], []), "Name\r\n");
  });
});
