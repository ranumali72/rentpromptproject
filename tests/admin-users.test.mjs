// Unit tests for the pure logic behind the admin All users table and drawer.
// Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVITY_PAGE_SIZE, AUTO_LOAD_LIMIT, COLUMNS, COLUMN_PREFS_KEY, DEFAULT_ACTIVITY_FILTERS, DEFAULT_VISIBLE, FIRST_PAGE,
  USERS_URL_KEYS, columnSort, currentCursor, defaultUsersState, drawerTabsFor, fmtDuration, fmtMetaValue, fmtRelative,
  groupEvents, labelize, loadColumnPrefs, normaliseQuery, pageNumber, parseDrawerUrl, parseUsersUrlState, popCursor,
  pushCursor, saveColumnPrefs, toActivityParams, toListParams, toUsersUrlState, visibleColumns,
  sortOptionsFor, withValidSort, prettyRoute, ROLE_LABEL, spendLabel,
} from "../components/dashboard/analytics/admin/users/usersTable.ts";

const getter = (obj) => ({ get: (k) => (k in obj && obj[k] !== null ? obj[k] : null) });
const urlOf = (changes) => getter(Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== null)));
const memoryStore = (initial) => {
  const m = new Map(initial === undefined ? [] : [[COLUMN_PREFS_KEY, initial]]);
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), raw: () => m.get(COLUMN_PREFS_KEY) };
};
const WIN = { range: "30d", tz: "Asia/Kolkata" };
const USER_ID = "a".repeat(24);
const GUEST_KEY = `g_${"b".repeat(32)}`;

describe("users URL state", () => {
  it("defaults when the URL is empty or missing", () => {
    assert.deepEqual(parseUsersUrlState(null), defaultUsersState("users"));
    assert.deepEqual(parseUsersUrlState(getter({})), defaultUsersState("users"));
  });
  it("keeps a default state out of the URL", () => {
    assert.ok(Object.values(toUsersUrlState(defaultUsersState("users"))).every((v) => v === null));
    assert.equal(toUsersUrlState(defaultUsersState("guests")).uactor, "guests");
    assert.equal(toUsersUrlState(defaultUsersState("guests")).usort, null);
  });
  it("round-trips a fully filtered users state", () => {
    const s = { actor: "users", q: "asha", provider: "github", status: "suspended", verified: "no", role: "admin", scope: "active", sort: "mostRuns" };
    assert.deepEqual(parseUsersUrlState(urlOf(toUsersUrlState(s))), s);
  });
  it("round-trips a guests state", () => {
    const s = { ...defaultUsersState("guests"), scope: "active", sort: "topSpend" };
    assert.deepEqual(parseUsersUrlState(urlOf(toUsersUrlState(s))), s);
  });
  it("rejects unknown values and falls back to defaults", () => {
    const s = parseUsersUrlState(getter({ uprov: "myspace", ustatus: "gone", uverified: "maybe", urole: "root", uscope: "never", usort: "__proto__" }));
    assert.deepEqual(s, defaultUsersState("users"));
  });
  it("drops filters that do not exist for guests and sorts the guest list cannot serve", () => {
    const s = parseUsersUrlState(getter({ uactor: "guests", uq: "x@y.z", uprov: "google", uscope: "signedUp", usort: "newest" }));
    assert.deepEqual(s, defaultUsersState("guests"));
  });
  it("clamps the search text", () => {
    assert.equal(parseUsersUrlState(getter({ uq: "x".repeat(500) })).q.length, 80);
  });
  it("exposes every key the section owns", () => {
    for (const k of ["uq", "uprov", "ustatus", "uverified", "urole", "uscope", "usort", "uactor", "user", "utab"]) assert.ok(USERS_URL_KEYS.includes(k), k);
  });
});

describe("drawer URL state", () => {
  it("accepts a user id or a guest key and nothing else", () => {
    assert.equal(parseDrawerUrl(getter({ user: USER_ID })).user, USER_ID);
    assert.equal(parseDrawerUrl(getter({ user: GUEST_KEY })).user, GUEST_KEY);
    for (const bad of ["../etc", "u_" + USER_ID, USER_ID.slice(1), "g_short", "A".repeat(24), "a".repeat(24) + "/x", ""]) assert.equal(parseDrawerUrl(getter({ user: bad })).user, null, bad);
  });
  it("defaults the tab and ignores tabs a guest does not have", () => {
    assert.equal(parseDrawerUrl(getter({ user: USER_ID })).tab, "overview");
    assert.equal(parseDrawerUrl(getter({ user: USER_ID, utab: "purchases" })).tab, "purchases");
    assert.equal(parseDrawerUrl(getter({ user: GUEST_KEY, utab: "purchases" })).tab, "overview");
    assert.equal(parseDrawerUrl(getter({ user: USER_ID, utab: "nope" })).tab, "overview");
    assert.deepEqual([...drawerTabsFor(GUEST_KEY)], ["overview", "activity", "usage"]);
  });
});

describe("request params", () => {
  it("sends only documented params, omitting defaults, and the window only when a scope needs it", () => {
    const base = toListParams(defaultUsersState("users"), null, 25, WIN);
    assert.deepEqual(base, { actor: "users", q: undefined, provider: undefined, status: undefined, verified: undefined, role: undefined, scope: undefined, sort: "newest", limit: 25, cursor: undefined });
    const scoped = toListParams({ ...defaultUsersState("users"), scope: "signedUp", provider: "email", q: "  ab " }, "CUR", 25, WIN);
    assert.equal(scoped.scope, "signedUp");
    assert.equal(scoped.range, "30d");
    assert.equal(scoped.tz, "Asia/Kolkata");
    assert.equal(scoped.provider, "email");
    assert.equal(scoped.q, "ab");
    assert.equal(scoped.cursor, "CUR");
  });
  it("never sends user-only filters for guests", () => {
    const p = toListParams({ ...defaultUsersState("guests"), q: "zz", provider: "google" }, null, 25, WIN);
    assert.equal(p.actor, "guests");
    assert.equal(p.q, undefined);
    assert.equal(p.provider, undefined);
  });
  it("normalises search text", () => {
    assert.equal(normaliseQuery("a"), "");
    assert.equal(normaliseQuery("  ab\u0007c  "), "abc");
    assert.equal(normaliseQuery("x".repeat(200)).length, 80);
  });
  it("builds activity params from the filters", () => {
    assert.deepEqual(toActivityParams(DEFAULT_ACTIVITY_FILTERS, WIN, null), { category: undefined, minor: undefined, outcome: undefined, includeGuest: undefined, limit: ACTIVITY_PAGE_SIZE, cursor: undefined, ...WIN });
    const p = toActivityParams({ categories: ["run", "auth"], keyOnly: false, failsOnly: true, includeGuest: false }, WIN, "C2");
    assert.equal(p.category, "auth,run");
    assert.equal(p.minor, 1);
    assert.equal(p.outcome, "fail");
    assert.equal(p.includeGuest, 0);
    assert.equal(p.cursor, "C2");
  });
});

describe("cursor stack", () => {
  it("pushes, pops and never drops the first page", () => {
    let s = FIRST_PAGE;
    assert.equal(pageNumber(s), 1);
    assert.equal(currentCursor(s), null);
    s = pushCursor(s, "c2");
    s = pushCursor(s, "c3");
    assert.equal(pageNumber(s), 3);
    assert.equal(currentCursor(s), "c3");
    s = popCursor(popCursor(popCursor(s)));
    assert.equal(pageNumber(s), 1);
    assert.equal(currentCursor(s), null);
  });
  it("ignores a missing next cursor and does not mutate", () => {
    assert.equal(pushCursor(FIRST_PAGE, null), FIRST_PAGE);
    pushCursor(FIRST_PAGE, "x");
    assert.deepEqual([...FIRST_PAGE], [null]);
  });
});

describe("columns", () => {
  it("has unique ids and a locked user column", () => {
    assert.equal(new Set(COLUMNS.map((c) => c.id)).size, COLUMNS.length);
    assert.ok(COLUMNS.find((c) => c.id === "user")?.locked);
  });
  it("loads defaults when nothing is stored", () => {
    assert.deepEqual(loadColumnPrefs(memoryStore()), [...DEFAULT_VISIBLE]);
    assert.deepEqual(loadColumnPrefs(null), [...DEFAULT_VISIBLE]);
  });
  it("survives corruption", () => {
    for (const raw of ["{not json", "42", '"str"', "null", '{"a":1}']) assert.deepEqual(loadColumnPrefs(memoryStore(raw)), [...DEFAULT_VISIBLE], raw);
  });
  it("drops unknown ids, restores the locked column and keeps table order", () => {
    assert.deepEqual(loadColumnPrefs(memoryStore('["runs","hacker","country","runs"]')), ["user", "runs", "country"]);
  });
  it("saves ids only and tolerates a throwing store", () => {
    const store = memoryStore();
    saveColumnPrefs(["user", "runs", "bogus"], store);
    assert.equal(store.raw(), '["user","runs"]');
    assert.doesNotThrow(() => saveColumnPrefs(["user"], { getItem: () => null, setItem: () => { throw new Error("quota"); } }));
    assert.deepEqual(loadColumnPrefs({ getItem: () => { throw new Error("blocked"); }, setItem() {} }), [...DEFAULT_VISIBLE]);
  });
  it("shows only the columns that exist for the view", () => {
    const guest = visibleColumns("guests", COLUMNS.map((c) => c.id)).map((c) => c.id);
    assert.ok(!guest.includes("provider") && !guest.includes("balance") && !guest.includes("signedUp"));
    assert.ok(guest.includes("user") && guest.includes("lastSeen"));
  });
  it("maps header clicks to the backend sorts", () => {
    const col = (id) => COLUMNS.find((c) => c.id === id);
    assert.equal(columnSort(col("user"), "newest"), null);
    assert.deepEqual(columnSort(col("runs"), "mostRuns"), { aria: "descending", next: "mostRuns" });
    assert.deepEqual(columnSort(col("runs"), "newest"), { aria: "none", next: "mostRuns" });
    assert.deepEqual(columnSort(col("signedUp"), "newest"), { aria: "descending", next: "oldest" });
    assert.deepEqual(columnSort(col("signedUp"), "oldest"), { aria: "ascending", next: "newest" });
    assert.deepEqual(columnSort(col("signedUp"), "balance"), { aria: "none", next: "newest" });
  });
});

describe("fmtRelative", () => {
  const now = Date.parse("2026-10-21T12:00:00Z");
  const ago = (ms) => new Date(now - ms).toISOString();
  it("covers each unit", () => {
    assert.equal(fmtRelative(ago(10_000), now), "just now");
    assert.equal(fmtRelative(ago(5 * 60_000), now), "5m ago");
    assert.equal(fmtRelative(ago(3 * 3_600_000), now), "3h ago");
    assert.equal(fmtRelative(ago(2 * 86_400_000), now), "2d ago");
    assert.equal(fmtRelative(ago(15 * 86_400_000), now), "2w ago");
    assert.equal(fmtRelative(ago(90 * 86_400_000), now), "3mo ago");
    assert.equal(fmtRelative(ago(800 * 86_400_000), now), "2y ago");
  });
  it("handles future, missing and invalid dates", () => {
    assert.equal(fmtRelative(new Date(now + 60_000).toISOString(), now), "just now");
    assert.equal(fmtRelative(null, now), "—");
    assert.equal(fmtRelative(undefined, now), "—");
    assert.equal(fmtRelative("not a date", now), "—");
  });
});

describe("formatters", () => {
  it("fmtDuration", () => {
    assert.equal(fmtDuration(45), "45s");
    assert.equal(fmtDuration(125), "2m 05s");
    assert.equal(fmtDuration(3720), "1h 02m");
    assert.equal(fmtDuration(null), "—");
    assert.equal(fmtDuration(-1), "—");
  });
  it("labelize and fmtMetaValue", () => {
    assert.equal(labelize("costJoules"), "Cost joules");
    assert.equal(labelize("landing_route"), "Landing route");
    assert.equal(fmtMetaValue(true), "Yes");
    assert.equal(fmtMetaValue(null), "—");
    assert.equal(fmtMetaValue(1234.567), "1,234.57");
    assert.equal(fmtMetaValue(["a", "b"]), "a, b");
    assert.equal(fmtMetaValue([]), "—");
  });
});

describe("groupEvents", () => {
  const ev = (id, ts, sessionId) => ({ id, ts, sessionId });
  const dayOf = (iso) => iso.slice(0, 10);
  it("groups by day then by consecutive session without reordering", () => {
    const events = [
      ev("1", "2026-10-21T10:00:00Z", "s2"),
      ev("2", "2026-10-21T09:00:00Z", "s2"),
      ev("3", "2026-10-21T08:00:00Z", "s1"),
      ev("4", "2026-10-20T23:00:00Z", "s1"),
      ev("5", "2026-10-20T22:00:00Z", null),
    ];
    const g = groupEvents(events, dayOf);
    assert.deepEqual(g.map((d) => [d.day, d.count, d.sessions.map((s) => [s.sessionId, s.events.map((e) => e.id)])]), [
      ["2026-10-21", 3, [["s2", ["1", "2"]], ["s1", ["3"]]]],
      ["2026-10-20", 2, [["s1", ["4"]], [null, ["5"]]]],
    ]);
  });
  it("is empty for no events", () => assert.deepEqual(groupEvents([], dayOf), []));
  it("auto-load threshold matches the spec", () => assert.equal(AUTO_LOAD_LIMIT, 500));
});

describe("signups in the selected window (Users & growth)", () => {
  it("defaults registered users to 'signed up in this window' when a date range is set, and to everyone for all time", () => {
    assert.equal(parseUsersUrlState(getter({}), true).scope, "signedUp");
    assert.equal(parseUsersUrlState(getter({}), false).scope, "all");
    // Guests have no signup date: they always default to everyone.
    assert.equal(parseUsersUrlState(getter({ uactor: "guests" }), true).scope, "all");
  });

  it("keeps an explicit 'All time' choice while a range is set, and keeps the URL clean for the default", () => {
    const explicit = { ...defaultUsersState("users", true), scope: "all" };
    const url = toUsersUrlState(explicit, true);
    assert.equal(url.uscope, "all");
    assert.equal(parseUsersUrlState(urlOf(url), true).scope, "all");
    assert.ok(Object.values(toUsersUrlState(defaultUsersState("users", true), true)).every((v) => v === null));
  });

  it("sends the page window with the signup scope, so the table counts what the New users card counts", () => {
    const p = toListParams(parseUsersUrlState(getter({}), true), null, 25, { range: "custom", from: "2026-10-01", to: "2026-10-07", tz: "Asia/Kolkata" });
    assert.equal(p.scope, "signedUp");
    assert.equal(p.sort, "newest");
    assert.deepEqual([p.range, p.from, p.to, p.tz], ["custom", "2026-10-01", "2026-10-07", "Asia/Kolkata"]);
  });

  it("shows the signup-analysis columns by default and keeps last-seen location opt-in", () => {
    assert.deepEqual([...DEFAULT_VISIBLE], ["user", "provider", "verified", "signedUp", "referred", "stage", "status", "lastSeen"]);
    for (const id of ["country", "device", "activity"]) assert.ok(!DEFAULT_VISIBLE.includes(id), id);
    assert.deepEqual(visibleColumns("guests", DEFAULT_VISIBLE).map((c) => c.id), ["user", "stage", "lastSeen"]);
  });

  it("drops column choices saved under the old layout key", () => {
    assert.equal(COLUMN_PREFS_KEY, "rp_admin_users_cols_v2");
  });
});

describe("QA round 1 fixes: consistent list meaning, readable routes", () => {
  it("offers only account orderings for signups and only activity orderings for active people", () => {
    assert.deepEqual(sortOptionsFor("users", "signedUp").map((o) => o.value), ["newest", "oldest", "balance", "lastLogin"]);
    assert.deepEqual(sortOptionsFor("users", "active").map((o) => o.value), ["lastSeen", "mostActive", "mostRuns", "topSpend"]);
    assert.equal(sortOptionsFor("users", "all").length, 8);
  });
  it("swaps in a supported ordering when the period changes", () => {
    assert.equal(withValidSort({ ...defaultUsersState("users"), scope: "active", sort: "newest" }).sort, "lastSeen");
    assert.equal(withValidSort({ ...defaultUsersState("users"), scope: "signedUp", sort: "topSpend" }).sort, "newest");
    assert.equal(withValidSort({ ...defaultUsersState("users"), scope: "signedUp", sort: "oldest" }).sort, "oldest");
  });
  it("never parses a URL into a meaningless combination", () => {
    assert.equal(parseUsersUrlState(getter({ uscope: "active", usort: "balance" })).sort, "lastSeen");
    assert.equal(parseUsersUrlState(getter({ uscope: "active" })).sort, "lastSeen");
  });
  it("has a staff-free role filter", () => {
    assert.equal(parseUsersUrlState(getter({ urole: "customers" })).role, "customers");
    assert.equal(ROLE_LABEL.customers, "Customers (no staff)");
  });
  it("shows routes the way an admin reads them", () => {
    assert.equal(prettyRoute("/generate/models/[[...filter]]"), "/generate/models");
    assert.equal(prettyRoute("/generate/image/[slug]"), "/generate/image/…");
    assert.equal(prettyRoute("Viewed /blog/[slug]"), "Viewed /blog/…");
    assert.equal(prettyRoute("/"), "/");
  });
});

describe("spendLabel", () => {
  it("shows rupees and Joules separately, never converted", () => {
    assert.equal(spendLabel({ spendInr: 0, spendJoules: 0 }), "—");
    assert.equal(spendLabel({ spendInr: 0, spendJoules: 88 }), "88 J");
    assert.equal(spendLabel({ spendInr: 1200, spendJoules: 340 }), "₹1,200 · 340 J");
    assert.equal(spendLabel({ spendInr: 49.5, spendJoules: 0 }), "₹49.5");
  });
});
