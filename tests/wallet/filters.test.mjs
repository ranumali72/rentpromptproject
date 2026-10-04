// Unit tests for lib/wallet/filters.ts — what the dashboard sends to the server, and what it refuses to send.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  activeFilterCount,
  defaultFilters,
  describeRange,
  describeRangeLong,
  quickRanges,
  entryParams,
  filterProblems,
  filtersKey,
  interpretSearch,
  isRealDate,
  isValidAmount,
  rangeParams,
  todayInZone,
  validateCustomRange,
} from "../../lib/wallet/filters.ts";

const TODAY = "2026-10-03";

describe("isRealDate", () => {
  for (const ok of ["2026-10-03", "2028-02-29", "2000-01-01", "2026-12-31"]) it(`accepts ${ok}`, () => assert.equal(isRealDate(ok), true));
  for (const bad of ["2027-02-29", "2026-02-30", "2026-13-01", "2026-00-10", "2026-04-31", "1999-12-31", "26-10-03", "2026/10/03", "2026-1-3", "", "today", "2026-10-03T00:00", " 2026-10-03"])
    it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(isRealDate(bad), false));
});

describe("validateCustomRange", () => {
  it("accepts a normal range, a single day, and open-ended ranges", () => {
    assert.equal(validateCustomRange("2026-09-01", "2026-09-30", TODAY), null);
    assert.equal(validateCustomRange("2026-10-03", "2026-10-03", TODAY), null);
    assert.equal(validateCustomRange("2026-09-01", "", TODAY), null);
    assert.equal(validateCustomRange("", "2026-09-01", TODAY), null);
  });
  it("needs at least one end", () => assert.match(validateCustomRange("", "", TODAY), /Choose/));
  it("rejects a reversed range", () => assert.match(validateCustomRange("2026-10-05", "2026-10-01", TODAY), /must not be after/));
  it("rejects unreal dates with a message naming which one", () => {
    assert.match(validateCustomRange("2026-02-30", "2026-03-01", TODAY), /start date/);
    assert.match(validateCustomRange("2026-02-01", "2026-02-30", TODAY), /end date/);
  });
  it("allows exactly 366 days, not 367", () => {
    assert.equal(validateCustomRange("2027-01-01", "2027-12-31", "2029-01-01"), null); // 365
    assert.equal(validateCustomRange("2028-01-01", "2028-12-31", "2029-01-01"), null); // 366 (leap year)
    assert.match(validateCustomRange("2026-01-01", "2027-01-02", "2029-01-01"), /at most 366/);
  });
  it("rejects a start more than a day in the future, tolerates today and tomorrow (time-zone slack)", () => {
    assert.match(validateCustomRange("2026-10-10", "", TODAY), /future/);
    assert.equal(validateCustomRange("2026-10-04", "", TODAY), null);
    assert.equal(validateCustomRange("2026-10-03", "", TODAY), null);
  });
});

describe("rangeParams", () => {
  it("a preset sends range and tz", () => assert.deepEqual(rangeParams({ kind: "preset", preset: "7d" }, "Asia/Kolkata"), { range: "7d", tz: "Asia/Kolkata" }));
  it("a custom range sends from/to/tz and no range", () => {
    const p = rangeParams({ kind: "custom", from: "2026-10-01", to: "2026-10-03" }, "UTC");
    assert.deepEqual(p, { tz: "UTC", from: "2026-10-01", to: "2026-10-03" });
    assert.equal("range" in p, false);
  });
  it("omits an empty end rather than sending an empty value", () => {
    assert.deepEqual(rangeParams({ kind: "custom", from: "2026-10-01", to: "" }, "UTC"), { tz: "UTC", from: "2026-10-01" });
  });
});

describe("interpretSearch", () => {
  it("nothing for blank", () => {
    assert.equal(interpretSearch(""), null);
    assert.equal(interpretSearch("   "), null);
  });
  it("an e-mail becomes a lower-cased counterpartyEmail", () => {
    assert.deepEqual(interpretSearch("  Alice@Example.COM "), { param: "counterpartyEmail", value: "alice@example.com" });
  });
  it("anything else is a source / key match, kept exactly", () => {
    assert.deepEqual(interpretSearch("order:6a1f:credit"), { param: "source", value: "order:6a1f:credit" });
    assert.deepEqual(interpretSearch("507f1f77bcf86cd799439011"), { param: "source", value: "507f1f77bcf86cd799439011" });
  });
  it("a half-typed e-mail is a message, not a request the server would reject", () => {
    for (const bad of ["alice@", "@example.com", "a@b", "a b@c.com", 'a"@b.co']) assert.ok("error" in interpretSearch(bad), bad);
  });
  it("refuses an over-long search", () => assert.ok("error" in interpretSearch("x".repeat(121))));
});

describe("isValidAmount", () => {
  for (const ok of ["0", "10", "10.5", "0.000001", "123456789012", "5.123456"]) it(`accepts ${ok}`, () => assert.equal(isValidAmount(ok), true));
  for (const bad of ["", "-1", "1.1234567", "1e3", "abc", "1,000", ".5", "5.", "1234567890123", "NaN"]) it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(isValidAmount(bad), false));
});

describe("filterProblems", () => {
  const base = defaultFilters();
  it("none for the defaults", () => assert.deepEqual(filterProblems(base, TODAY), []));
  it("collects every problem at once", () => {
    const f = { ...base, range: { kind: "custom", from: "2026-10-05", to: "2026-10-01" }, search: "bad@", minAmount: "x", maxAmount: "-1" };
    assert.equal(filterProblems(f, TODAY).length, 4);
  });
  it("min above max is a problem; equal is fine", () => {
    assert.equal(filterProblems({ ...base, minAmount: "10", maxAmount: "5" }, TODAY).length, 1);
    assert.equal(filterProblems({ ...base, minAmount: "5", maxAmount: "5" }, TODAY).length, 0);
  });
  it("compares amounts as numbers, not strings (9 < 10)", () => {
    assert.equal(filterProblems({ ...base, minAmount: "9", maxAmount: "10" }, TODAY).length, 0);
  });
});

describe("entryParams", () => {
  it("sends only what is set", () => {
    assert.deepEqual(entryParams(defaultFilters(), "UTC"), { range: "30d", tz: "UTC" });
  });
  it("sends every filter under the name the server expects", () => {
    const p = entryParams(
      { range: { kind: "preset", preset: "7d" }, category: ["correction", "admin_grant"], flow: "issuance", fundedBy: "free", direction: "debit", search: "A@B.co", minAmount: "1", maxAmount: "99.5" },
      "UTC",
    );
    assert.deepEqual(p, { range: "7d", tz: "UTC", category: "admin_grant,correction", flow: "issuance", fundedBy: "free", direction: "debit", counterpartyEmail: "a@b.co", minAmount: "1", maxAmount: "99.5" });
  });
  it("category order never matters", () => {
    const a = entryParams({ ...defaultFilters(), category: ["b", "a"] }, "UTC");
    const b = entryParams({ ...defaultFilters(), category: ["a", "b"] }, "UTC");
    assert.deepEqual(a, b);
  });
  it("never sends parameters the server would reject as unknown", () => {
    const allowed = new Set(["range", "from", "to", "tz", "days", "category", "flow", "fundedBy", "direction", "counterpartyEmail", "counterpartyId", "actorId", "source", "minAmount", "maxAmount"]);
    const p = entryParams({ range: { kind: "custom", from: "2026-10-01", to: "" }, category: ["x"], flow: "mint", fundedBy: "cash", direction: "credit", search: "k", minAmount: "1", maxAmount: "2" }, "UTC");
    for (const k of Object.keys(p)) assert.ok(allowed.has(k), k);
  });
  it("trims amounts", () => assert.equal(entryParams({ ...defaultFilters(), minAmount: " 5 " }, "UTC").minAmount, "5"));
});

describe("filtersKey", () => {
  it("is equal for equivalent filters and different otherwise", () => {
    const a = defaultFilters();
    assert.equal(filtersKey(a, "UTC"), filtersKey({ ...a, category: [] }, "UTC"));
    assert.notEqual(filtersKey(a, "UTC"), filtersKey({ ...a, flow: "mint" }, "UTC"));
    assert.notEqual(filtersKey(a, "UTC"), filtersKey(a, "Asia/Kolkata"));
  });
});

describe("describeRange / activeFilterCount", () => {
  it("describes presets and custom ranges", () => {
    assert.equal(describeRange({ kind: "preset", preset: "all" }), "All time");
    assert.equal(describeRange({ kind: "custom", from: "2026-10-01", to: "2026-10-01" }), "2026-10-01");
    assert.equal(describeRange({ kind: "custom", from: "2026-10-01", to: "2026-10-03" }), "2026-10-01 to 2026-10-03");
    assert.equal(describeRange({ kind: "custom", from: "2026-10-01", to: "" }), "from 2026-10-01");
    assert.equal(describeRange({ kind: "custom", from: "", to: "2026-10-03" }), "until 2026-10-03");
  });
  it("counts only filters beyond the date range", () => {
    assert.equal(activeFilterCount(defaultFilters()), 0);
    assert.equal(activeFilterCount({ ...defaultFilters(), flow: "mint", search: "x", category: ["a"] }), 3);
    assert.equal(activeFilterCount({ ...defaultFilters(), search: "   " }), 0);
  });
});

describe("todayInZone", () => {
  it("is the local calendar date, which can differ from the UTC date", () => {
    const at = new Date("2026-10-03T20:00:00Z");
    assert.equal(todayInZone("UTC", at), "2026-10-03");
    assert.equal(todayInZone("Asia/Kolkata", at), "2026-10-04"); // already tomorrow in India
    assert.equal(todayInZone("America/Los_Angeles", at), "2026-10-03");
  });
  it("rolls over at local midnight exactly", () => {
    assert.equal(todayInZone("Asia/Kolkata", new Date("2026-10-03T18:29:59.999Z")), "2026-10-03");
    assert.equal(todayInZone("Asia/Kolkata", new Date("2026-10-03T18:30:00.000Z")), "2026-10-04");
  });
});

describe("describeRangeLong", () => {
  const NOW = new Date("2026-10-03T12:00:00Z");
  it("custom ranges read as '4 Sep – 3 Oct 2026'", () => {
    assert.equal(describeRangeLong({ kind: "custom", from: "2026-09-04", to: "2026-10-03" }, "UTC"), "4 Sep – 3 Oct 2026");
    assert.equal(describeRangeLong({ kind: "custom", from: "2025-12-30", to: "2026-01-02" }, "UTC"), "30 Dec 2025 – 2 Jan 2026");
  });
  it("a single day is one date, open ends say so", () => {
    assert.equal(describeRangeLong({ kind: "custom", from: "2026-10-01", to: "2026-10-01" }, "UTC"), "1 Oct 2026");
    assert.equal(describeRangeLong({ kind: "custom", from: "2026-10-01", to: "" }, "UTC"), "From 1 Oct 2026");
    assert.equal(describeRangeLong({ kind: "custom", from: "", to: "2026-10-03" }, "UTC"), "Until 3 Oct 2026");
  });
  it("presets show the days they cover, ending today in the zone", () => {
    assert.equal(describeRangeLong({ kind: "preset", preset: "30d" }, "UTC", NOW), "4 Sep – 3 Oct 2026");
    assert.equal(describeRangeLong({ kind: "preset", preset: "7d" }, "UTC", NOW), "27 Sep – 3 Oct 2026");
    assert.equal(describeRangeLong({ kind: "preset", preset: "all" }, "UTC", NOW), "All time");
    assert.equal(describeRangeLong({ kind: "preset", preset: "24h" }, "UTC", NOW), "Last 24 hours");
    // Asia/Kolkata is already on 4 Oct at 20:00 UTC on the 3rd.
    assert.equal(describeRangeLong({ kind: "preset", preset: "7d" }, "Asia/Kolkata", new Date("2026-10-03T20:00:00Z")), "28 Sep – 4 Oct 2026");
  });
});

describe("quickRanges", () => {
  const byId = (now, tz = "UTC") => Object.fromEntries(quickRanges(tz, now).map((q) => [q.id, q]));
  it("computes today, yesterday, this month, last month and this year", () => {
    const q = byId(new Date("2026-10-03T12:00:00Z"));
    assert.deepEqual([q.today.from, q.today.to], ["2026-10-03", "2026-10-03"]);
    assert.deepEqual([q.yesterday.from, q.yesterday.to], ["2026-10-02", "2026-10-02"]);
    assert.deepEqual([q["this-month"].from, q["this-month"].to], ["2026-10-01", "2026-10-03"]);
    assert.deepEqual([q["last-month"].from, q["last-month"].to], ["2026-09-01", "2026-09-30"]);
    assert.deepEqual([q["this-year"].from, q["this-year"].to], ["2026-01-01", "2026-10-03"]);
  });
  it("crosses month and year boundaries", () => {
    const q = byId(new Date("2026-01-01T12:00:00Z"));
    assert.equal(q.yesterday.from, "2025-12-31");
    assert.deepEqual([q["last-month"].from, q["last-month"].to], ["2025-12-01", "2025-12-31"]);
    const leap = byId(new Date("2028-03-10T12:00:00Z"));
    assert.equal(leap["last-month"].to, "2028-02-29");
  });
  it("follows the viewer's zone and every range passes validation", () => {
    const now = new Date("2026-10-03T20:00:00Z");
    const q = byId(now, "Asia/Kolkata");
    assert.equal(q.today.from, "2026-10-04");
    for (const r of Object.values(q)) assert.equal(validateCustomRange(r.from, r.to, todayInZone("Asia/Kolkata", now)), null);
  });
});
