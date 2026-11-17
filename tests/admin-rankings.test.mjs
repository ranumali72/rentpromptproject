// Unit tests for the per-category config behind the admin ranking tables. Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  RANK_CATEGORIES, RANK_CONFIG, formatCell, formatKpi, humanizeCategory, moneyCurrency, isRankCategory, rankingParams, sortableKeys, validRankSort,
} from "../components/dashboard/analytics/admin/rankings/rankingConfig.ts";

// The server allow-list (payload-backend admin/rankings.ts SORT_KEYS): every sortable column must be a key the API accepts.
const SERVER_SORT_KEYS = {
  purchasers: ["total", "name", "count", "avg", "amount", "first", "last"],
  spenders: ["total", "name", "count", "avg", "first", "last"],
  creators: ["total", "name", "count", "avg", "first", "last"],
  community_earners: ["total", "name", "count", "avg", "first", "last"],
  referrers: ["total", "name", "count", "avg", "first", "last"],
  apps: ["runs", "name", "users", "charged", "compute", "earnings", "commission", "views", "price", "created"],
  assets: ["sales", "name", "users", "value", "paid", "views", "price", "created"],
  prompts: ["sales", "name", "users", "value", "paid", "views", "price", "created"],
  courses: ["sales", "name", "users", "card", "joule", "cardRevenue", "paid", "views", "price", "created"],
  workshops: ["sales", "name", "users", "cardRevenue", "views", "created"],
  blogs: ["views", "name", "users", "created"],
  battles: ["wins", "name", "battles", "earnings", "created"],
  remixes: ["remixes", "name", "likes", "earnings", "created"],
  search: ["searches", "name", "users", "last"],
};

describe("RANK_CONFIG", () => {
  it("covers every category exactly once", () => {
    assert.deepEqual([...RANK_CATEGORIES].sort(), Object.keys(RANK_CONFIG).sort());
    assert.deepEqual(Object.keys(SERVER_SORT_KEYS).sort(), [...RANK_CATEGORIES].sort());
  });
  for (const c of RANK_CATEGORIES) {
    it(`${c}: sortable columns and default sort are accepted by the server`, () => {
      const cfg = RANK_CONFIG[c];
      for (const k of sortableKeys(c)) assert.ok(SERVER_SORT_KEYS[c].includes(k), `${c}: ${k} is not a server sort key`);
      assert.ok(SERVER_SORT_KEYS[c].includes(cfg.defaultSort.replace(/^-/, "")));
      assert.equal(validRankSort(c, null), cfg.defaultSort);
    });
    it(`${c}: has a name column, unique fields and KPI cards`, () => {
      const cfg = RANK_CONFIG[c];
      assert.ok(cfg.columns.length >= 3);
      const fields = cfg.columns.map((x) => x.field);
      assert.equal(new Set(fields).size, fields.length);
      assert.ok(cfg.kpis.length >= 2);
      assert.ok(cfg.emptyText.length > 5);
    });
  }
});

describe("validRankSort", () => {
  it("keeps valid values in either direction", () => {
    assert.equal(validRankSort("apps", "-views"), "-views");
    assert.equal(validRankSort("apps", "name"), "name");
  });
  it("falls back for a key from another tab or garbage", () => {
    assert.equal(validRankSort("apps", "-sales"), "-runs");
    assert.equal(validRankSort("spenders", "$where"), "-total");
    assert.equal(validRankSort("blogs", ""), "-views");
  });
});

describe("rankingParams", () => {
  it("builds the request without empty filters and with a valid sort", () => {
    const p = rankingParams("assets", { search: "", sort: "-bogus", window: { range: "30d", tz: "UTC" } });
    assert.deepEqual(p, { range: "30d", tz: "UTC", category: "assets", search: undefined, sort: "-sales" });
    assert.equal(rankingParams("assets", { search: "icon", sort: "name", window: {} }).search, "icon");
  });
});

describe("formatCell / formatKpi", () => {
  it("never shows NaN or 0 for a missing value", () => {
    for (const k of ["int", "joules", "money", "date", "text"]) {
      assert.equal(formatCell(k, null), "—");
      assert.equal(formatCell(k, undefined), "—");
    }
    assert.equal(formatCell("int", "abc"), "—");
    assert.equal(formatCell("date", "not a date"), "—");
  });
  it("formats numbers and dates", () => {
    assert.equal(formatCell("int", 12345), "12,345");
    assert.equal(formatCell("int", 0), "0");
    assert.equal(formatCell("joules", 1234.56), "1,235");
    assert.equal(formatCell("joules", 12.345), "12.35");
    // Money always carries its currency: INR unless the row is tagged otherwise.
    assert.equal(formatCell("money", 90), "₹90");
    assert.equal(formatCell("money", 90.5), "₹90.50");
    assert.equal(formatCell("money", 90, "UTC", "USD"), "$90");
    assert.equal(formatCell("money", 90, "UTC", "MIXED"), "90 (mixed currencies)");
    assert.match(formatCell("date", "2026-05-04T10:00:00Z", "UTC"), /4 May 2026/);
    assert.equal(formatKpi("int", 1500), "1,500");
  });
  it("reads the currency tag of a money value", () => {
    assert.equal(moneyCurrency({ amount: 1 }, "amount"), "INR");
    assert.equal(moneyCurrency({ currency: "usd" }, "amount"), "USD");
    assert.equal(moneyCurrency({ cardRevenueCurrency: "EUR", currency: "INR" }, "cardRevenue"), "EUR");
    assert.equal(moneyCurrency({ currency: ["INR", "USD"] }, "amount"), "MIXED");
    assert.equal(moneyCurrency(null), "INR");
  });
  it("humanizes categories", () => {
    assert.equal(humanizeCategory("ai_generation"), "Ai generation");
    assert.equal(humanizeCategory(null), "—");
  });
});

describe("links", () => {
  it("users link to their profile, items to their public page, others to nothing", () => {
    assert.equal(RANK_CONFIG.spenders.link({ user_name: "alice" }), "/users/alice");
    assert.equal(RANK_CONFIG.spenders.link({ user_name: null }), null);
    assert.equal(RANK_CONFIG.apps.link({ slug: "logo" }), "/ai-apps/logo");
    assert.equal(RANK_CONFIG.assets.link({ slug: "pack" }), "/product/pack");
    assert.equal(RANK_CONFIG.courses.link({ slug: "p101" }), "/ai-academy/course/p101");
    assert.equal(RANK_CONFIG.blogs.link({ slug: "hello" }), "/blog/hello");
    assert.equal(RANK_CONFIG.battles.link({ id: "1" }), null);
    assert.ok(isRankCategory("apps") && !isRankCategory("gamers") && !isRankCategory(null));
  });
});
