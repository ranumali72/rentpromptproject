// Unit tests for lib/wallet/health.ts: every severity branch of the wallet verdict.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { walletHealth } from "../../lib/wallet/health.ts";

const NOW = new Date("2026-10-04T10:00:00Z");
const hoursAgo = (h) => new Date(NOW.getTime() - h * 3_600_000).toISOString();

const make = (over = {}) => ({
  walletStatus: "active",
  supply: { unaccounted: 0 },
  reconciliation: { status: "balanced", gap: 0, lastRunAt: hoursAgo(5) },
  outbox: { count: 0, stalled: false, oldestAgeSeconds: null },
  ...over,
});
const check = (h, id) => h.checks.find((c) => c.id === id);

describe("walletHealth", () => {
  it("ok when everything agrees", () => {
    const h = walletHealth(make(), NOW, "UTC");
    assert.equal(h.tone, "ok");
    assert.match(h.title, /^All good/);
    assert.equal(h.paused, false);
    assert.equal(h.action, undefined);
    assert.deepEqual(h.checks.map((c) => [c.id, c.tone]), [["totals", "ok"], ["nightly", "ok"], ["stuck", "ok"]]);
  });

  it("bad when the nightly run found drift", () => {
    const h = walletHealth(make({ reconciliation: { status: "drift", gap: -5, lastRunAt: hoursAgo(2) } }), NOW);
    assert.equal(h.tone, "bad");
    assert.equal(check(h, "totals").tone, "bad");
    assert.match(check(h, "totals").result, /Off by -5 J/);
    assert.match(h.body, /5 Joules fewer/);
    assert.ok(h.action);
    assert.equal(check(h, "nightly").tone, "ok", "drift is reported under the totals check, not the nightly one");
  });

  it("bad when the live totals are off by a whole Joule, even if last night balanced", () => {
    const h = walletHealth(make({ supply: { unaccounted: 3.5 } }), NOW);
    assert.equal(h.tone, "bad");
    assert.match(h.body, /3\.5 Joules more/);
  });

  it("tolerates a live gap under 1 Joule", () => {
    assert.equal(walletHealth(make({ supply: { unaccounted: 0.99 } }), NOW).tone, "ok");
    assert.equal(walletHealth(make({ supply: { unaccounted: -1 } }), NOW).tone, "bad");
  });

  it("warn when the last nightly check failed", () => {
    const h = walletHealth(make({ reconciliation: { status: "error", gap: 0, lastRunAt: hoursAgo(1) } }), NOW);
    assert.equal(h.tone, "warn");
    assert.match(h.title, /didn't finish/);
    assert.equal(check(h, "nightly").tone, "warn");
    assert.equal(check(h, "nightly").result, "Last run failed.");
  });

  it("muted when the check has never run", () => {
    const h = walletHealth(make({ reconciliation: { status: "never_run", gap: 0, lastRunAt: null } }), NOW);
    assert.equal(h.tone, "muted");
    assert.equal(h.title, "Not checked yet.");
    assert.equal(check(h, "nightly").tone, "muted");
    assert.equal(check(h, "nightly").result, "Hasn't run yet.");
  });

  it("warn when payments are stuck", () => {
    const h = walletHealth(make({ outbox: { count: 2, stalled: true, oldestAgeSeconds: 7500 } }), NOW);
    assert.equal(h.tone, "warn");
    assert.match(h.title, /stuck/);
    assert.equal(check(h, "stuck").tone, "bad");
    assert.equal(check(h, "stuck").result, "2 payments stuck for 2h 5m.");
  });

  it("warn when the nightly check is overdue (over 36 h), but not at 35 h", () => {
    const old = walletHealth(make({ reconciliation: { status: "balanced", gap: 0, lastRunAt: hoursAgo(40) } }), NOW);
    assert.equal(old.tone, "warn");
    assert.match(old.title, /hasn't run for over a day/);
    assert.equal(check(old, "nightly").tone, "warn");
    assert.match(check(old, "nightly").result, /^Last run 1d 16h ago/);
    const fresh = walletHealth(make({ reconciliation: { status: "balanced", gap: 0, lastRunAt: hoursAgo(35) } }), NOW);
    assert.equal(fresh.tone, "ok");
  });

  it("a paused wallet is a warning on its own, flagged as paused", () => {
    const h = walletHealth(make({ walletStatus: "frozen" }), NOW);
    assert.equal(h.tone, "warn");
    assert.equal(h.paused, true);
    assert.match(h.title, /paused/);
    assert.equal(h.checks.length, 3, "paused is not a check");
  });

  it("info when a few payments are finishing up", () => {
    const h = walletHealth(make({ outbox: { count: 1, stalled: false, oldestAgeSeconds: 20 } }), NOW);
    assert.equal(h.tone, "info");
    assert.equal(h.title, "All good: a few payments are finishing up.");
    assert.equal(check(h, "stuck").tone, "info");
    assert.equal(check(h, "stuck").result, "1 payment finishing up.");
  });

  it("keeps the severity order: drift beats a failed check, which beats stuck, which beats paused", () => {
    const all = make({
      walletStatus: "frozen",
      reconciliation: { status: "error", gap: 0, lastRunAt: hoursAgo(1) },
      outbox: { count: 1, stalled: true, oldestAgeSeconds: 900 },
      supply: { unaccounted: 10 },
    });
    assert.equal(walletHealth(all, NOW).tone, "bad");
    assert.match(walletHealth({ ...all, supply: { unaccounted: 0 } }, NOW).title, /didn't finish/);
    assert.match(walletHealth({ ...all, supply: { unaccounted: 0 }, reconciliation: { status: "balanced", gap: 0, lastRunAt: hoursAgo(1) } }, NOW).title, /stuck/);
    assert.match(walletHealth({ ...all, supply: { unaccounted: 0 }, reconciliation: { status: "balanced", gap: 0, lastRunAt: hoursAgo(1) }, outbox: { count: 0, stalled: false, oldestAgeSeconds: null } }, NOW).title, /paused/);
  });
});
