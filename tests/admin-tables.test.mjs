// Unit tests for the pure helpers behind the admin Top Models / Transactions tables.
// Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ariaSort, cleanParams, fmtJoules, fmtProviderCost, nextSort, nextTxnSort, pageWindow, parseAmount,
  parseCsvList, parsePage, rangeSummary, signedAmount, toQueryString, txnAriaSort,
} from "../components/dashboard/analytics/admin/adminTable.ts";
import { categoriesForGroup, normaliseTxnFilters, pruneCategories } from "../components/dashboard/analytics/admin/txnFilters.ts";

describe("pageWindow", () => {
  it("shows everything when short", () => assert.deepEqual(pageWindow(2, 4), [1, 2, 3, 4]));
  it("collapses far gaps with an ellipsis", () => assert.deepEqual(pageWindow(10, 20), [1, null, 9, 10, 11, null, 20]));
  it("never hides a single page behind an ellipsis", () => assert.deepEqual(pageWindow(4, 8), [1, 2, 3, 4, 5, null, 8]));
  it("clamps bad input", () => {
    assert.deepEqual(pageWindow(99, 3), [1, 2, 3]);
    assert.deepEqual(pageWindow(0, 0), [1]);
  });
});

describe("rangeSummary / parsePage", () => {
  it("formats ranges", () => {
    assert.equal(rangeSummary(1, 20, 0), "0 results");
    assert.equal(rangeSummary(2, 20, 45), "21–40 of 45");
    assert.equal(rangeSummary(3, 20, 45), "41–45 of 45");
    assert.equal(rangeSummary(1, 20, 10000, true), "1–20 of 10,000+");
  });
  it("accepts only positive integers", () => {
    assert.equal(parsePage("3"), 3);
    for (const bad of ["0", "-1", "1.5", "abc", "", null, undefined, "1e9"]) assert.equal(parsePage(bad), 1);
  });
});

describe("sorting", () => {
  it("numbers start descending, text ascending, active column flips", () => {
    assert.equal(nextSort("-runs", "charged"), "-charged");
    assert.equal(nextSort("-runs", "name"), "name");
    assert.equal(nextSort("-runs", "runs"), "runs");
    assert.equal(nextSort("runs", "runs"), "-runs");
  });
  it("aria-sort reflects the active column only", () => {
    assert.equal(ariaSort("-runs", "runs"), "descending");
    assert.equal(ariaSort("name", "name"), "ascending");
    assert.equal(ariaSort("-runs", "name"), "none");
  });
  it("transactions toggle date and amount pairs", () => {
    assert.equal(nextTxnSort("newest", "date"), "oldest");
    assert.equal(nextTxnSort("oldest", "date"), "newest");
    assert.equal(nextTxnSort("newest", "amount"), "largest");
    assert.equal(nextTxnSort("largest", "amount"), "smallest");
    assert.equal(txnAriaSort("newest", "date"), "descending");
    assert.equal(txnAriaSort("smallest", "amount"), "ascending");
    assert.equal(txnAriaSort("newest", "amount"), "none");
  });
});

describe("params", () => {
  it("drops empty values, keeps '0'", () => {
    assert.deepEqual(cleanParams({ a: "x", b: "", c: undefined, d: null, e: 0, f: false, g: true, h: "0" }), { a: "x", e: "0", g: "1", h: "0" });
    assert.equal(toQueryString({ q: "a b&c", z: undefined }), "q=a+b%26c");
  });
  it("parseAmount rejects garbage and negatives", () => {
    assert.equal(parseAmount("12.5"), 12.5);
    assert.equal(parseAmount("0"), 0);
    for (const bad of ["", " ", "abc", "-1", "Infinity", null, undefined]) assert.equal(parseAmount(bad), undefined);
  });
  it("parseCsvList trims and de-duplicates", () => assert.deepEqual(parseCsvList(" a,b,,a , c"), ["a", "b", "c"]));
});

describe("money display", () => {
  it("joules", () => {
    assert.equal(fmtJoules(1234.56), "1,235");
    assert.equal(fmtJoules(1.456), "1.46");
    assert.equal(fmtJoules(NaN), "0");
    assert.equal(fmtJoules(null), "0");
  });
  it("provider cost keeps units apart and never invents a number", () => {
    assert.equal(fmtProviderCost(null, "usd"), "—");
    assert.equal(fmtProviderCost(undefined, null), "—");
    assert.equal(fmtProviderCost(12.5, "usd"), "$12.50");
    assert.equal(fmtProviderCost(0.0123, "usd"), "$0.0123");
    assert.equal(fmtProviderCost(40, "credits"), "40 credits");
    assert.equal(fmtProviderCost(3, "mixed"), "3 (mixed)");
  });
  it("signed amounts use the type, not the stored sign", () => {
    assert.deepEqual(signedAmount("credit", -5), { sign: "+", text: "5" });
    assert.deepEqual(signedAmount("debit", 1500), { sign: "−", text: "1,500" });
  });
});

describe("transaction filter options", () => {
  it("falls back when the server sends nothing", () => {
    const f = normaliseTxnFilters(undefined);
    assert.ok(f.groups.some((g) => g.id === "models"));
    assert.ok(f.categories.some((c) => c.id === "ai_generation"));
    assert.deepEqual(f.statuses, ["completed", "pending", "failed"]);
  });
  it("accepts a server group map in object and array shapes", () => {
    const a = normaliseTxnFilters({ groups: { models: { label: "Models", categories: ["ai_generation"] }, games: ["ai_game_reward"] }, categories: ["ai_generation", "ai_game_reward"] });
    assert.deepEqual(a.groups.map((g) => g.id), ["models", "games"]);
    assert.equal(a.categories.find((c) => c.id === "ai_game_reward")?.group, "games");
    const b = normaliseTxnFilters({ groups: [{ id: "bounties", label: "Bounties", categories: ["bounty_fee"] }, "payouts"], categories: [{ id: "bounty_fee", label: "Burn" }] });
    assert.equal(b.categories[0].group, "bounties");
    assert.equal(b.categories[0].label, "Burn");
    assert.equal(b.groups[1].label, "Payouts");
  });
  it("prunes categories that leave the chosen group", () => {
    const { categories } = normaliseTxnFilters(undefined);
    assert.deepEqual(pruneCategories(["ai_generation", "payout"], categories, "payouts"), ["payout"]);
    assert.deepEqual(pruneCategories(["ai_generation", "payout"], categories, "all"), ["ai_generation", "payout"]);
    assert.ok(categoriesForGroup(categories, "games").every((c) => c.group === "games"));
  });
});

import { fmtCostBreakdown, fmtJoulesOrDash } from "../components/dashboard/analytics/admin/adminTable.ts";
describe("provider cost breakdown and unavailable figures", () => {
  it("labels units plainly and never merges them", () => {
    assert.equal(fmtCostBreakdown([{ unit: "credits", provider: "kie", amount: 154.8 }]), "154.8 Kie credits");
    assert.equal(fmtCostBreakdown([{ unit: "usd", provider: "openai", amount: 1.2 }]), "$1.20");
    assert.equal(fmtCostBreakdown([{ unit: "credits", provider: "kie", amount: 5 }, { unit: "usd", provider: "openai", amount: 1.5 }]), "5 Kie credits + $1.50");
    assert.equal(fmtCostBreakdown([]), "—");
    assert.equal(fmtCostBreakdown(null), "—");
  });
  it("shows a dash, not 0, when a figure is unavailable", () => {
    assert.equal(fmtJoulesOrDash(null), "—");
    assert.equal(fmtJoulesOrDash(0), "0");
    assert.equal(fmtJoulesOrDash(12.5), "12.5");
  });
});
