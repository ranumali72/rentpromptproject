// Parity between the browser-side activity catalog and the backend catalog (read as text: the backend file imports
// Payload-side modules the app cannot load). Skipped when the backend checkout is not next to this one.
// Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CLIENT_ACTIVITY_TYPES, CLIENT_EVENT_SPECS, LEGACY_EVENT_MAP, sanitizeClientMeta,
} from "../lib/activity/catalog.client.ts";

const BE_CATALOG = fileURLToPath(new URL("../../payload-backend/src/lib/activity/catalog.ts", import.meta.url));
const FE_TYPES = fileURLToPath(new URL("../components/dashboard/analytics/admin/users/activityTypes.ts", import.meta.url));
const present = existsSync(BE_CATALOG);

function parseBackend() {
  const text = readFileSync(BE_CATALOG, "utf8");
  const entries = new Map();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*'([a-z]+\.[a-z_]+)': def\('(\w+)', '(\w+)', '(client|server)'/);
    if (m) entries.set(m[1], { category: m[2], severity: m[3], src: m[4], line });
  }
  const cats = text.match(/export const CATEGORIES = \[([\s\S]*?)\] as const/);
  const categories = cats ? [...cats[1].matchAll(/'(\w+)'/g)].map((x) => x[1]) : [];
  return { entries, categories };
}

describe("activity catalog parity", { skip: !present && "backend checkout not found" }, () => {
  it("parses the backend catalog", () => {
    const { entries, categories } = parseBackend();
    assert.ok(entries.size > 90, `expected the full catalog, found ${entries.size}`);
    assert.equal(categories.length, 17);
  });

  it("client-allowed types match exactly", () => {
    const { entries } = parseBackend();
    const be = [...entries].filter(([, e]) => e.src === "client").map(([t]) => t).sort();
    assert.deepEqual([...CLIENT_ACTIVITY_TYPES].sort(), be);
  });

  it("categories match the backend list and each client type's category prefix", () => {
    const { entries, categories } = parseBackend();
    const feTypes = readFileSync(FE_TYPES, "utf8");
    const union = feTypes.match(/export type ActivityCategory = ([^\n]+)/)[1];
    const fe = [...union.matchAll(/'(\w+)'/g)].map((x) => x[1]);
    assert.deepEqual(fe, categories);
    for (const t of CLIENT_ACTIVITY_TYPES) assert.equal(entries.get(t)?.category, t.split(".")[0], t);
  });

  it("each client meta key is declared on the backend entry", () => {
    const { entries } = parseBackend();
    for (const t of CLIENT_ACTIVITY_TYPES) {
      const line = entries.get(t).line;
      for (const key of Object.keys(CLIENT_EVENT_SPECS[t])) assert.ok(new RegExp(`[{ ,]${key}:`).test(line), `${t}.${key}`);
    }
  });
});

describe("LEGACY_EVENT_MAP", () => {
  it("only targets client-allowed types", () => {
    for (const [event, m] of Object.entries(LEGACY_EVENT_MAP)) assert.ok(CLIENT_ACTIVITY_TYPES.includes(m.type), event);
  });
  it("never forwards events the server already records", () => {
    for (const e of ["CONTENT_LIKED", "USER_FOLLOWED", "PAYOUT_REQUESTED", "GAME_ROUND_SUBMITTED", "CONTACT_FORM_SUBMITTED"]) {
      assert.equal(LEGACY_EVENT_MAP[e], undefined);
    }
  });
  it("picks only whitelisted, valid meta", () => {
    const m = LEGACY_EVENT_MAP.CHECKOUT_STARTED;
    assert.deepEqual(sanitizeClientMeta(m.type, m.pick({ purchase_type: "course", item_name: "Secret", value: 499 })), { purchase: "course", value: 499 });
    const p = LEGACY_EVENT_MAP.PLAN_SELECTED;
    assert.deepEqual(sanitizeClientMeta(p.type, p.pick({ plan_name: "Pro Pack!", price: 9 })), { plan: "pro-pack" });
  });
});

describe("sanitizeClientMeta", () => {
  it("drops unknown keys, bad values and query-string routes", () => {
    assert.deepEqual(
      sanitizeClientMeta("explore.page_view", { route: "/apps/[slug]", dwellMs: 1500.6, scrollPct: 200, email: "a@b.c", ref: "internal", $x: 1 }),
      { route: "/apps/[slug]", dwellMs: 1501, ref: "internal" },
    );
    assert.deepEqual(sanitizeClientMeta("engage.auth_wall_shown", { route: "/a?token=1" }), {});
    assert.deepEqual(sanitizeClientMeta("referral.link_copied", null), {});
  });
});
