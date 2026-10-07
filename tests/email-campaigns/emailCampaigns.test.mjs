import test from "node:test";
import assert from "node:assert/strict";
import {
  formatCompact,
  formatExact,
  formatPct,
  formatAge,
  campaignStatusLine,
  isHexColor,
  contrastRatio,
  whiteTextContrast,
  typeLabel,
  formatCaps,
  UNKNOWN_TYPE_LABEL,
  findPlaceholders,
  SETTING_FIELDS,
  sortRows,
  sortValue,
  filterRows,
  campaignsToCsv,
  windowToParams,
  reportWindow,
  bounceTone,
  complaintTone,
  formatInr,
  formatUsd,
  formatDuration,
  agentRunsToCsv,
  proposalNoDraftNote,
  countChange,
  rateChange,
  unsubscribeTone,
  describeAudience,
} from "../../components/dashboard/email-campaigns/lib/display.ts";

/* ---------------- Numbers ---------------- */

test("formatCompact: spec table", () => {
  const table = [
    [0, "0"],
    [999, "999"],
    [999.6, "1000"],
    [1000, "1k"],
    [1250, "1.3k"],
    [5000, "5k"],
    [12_500, "12.5k"],
    [99_960, "100k"],
    [322_400, "322k"],
    [999_950, "1M"],
    [1_200_000, "1.2M"],
    [10_000_000, "10M"],
    [2_500_000_000, "2.5B"],
    [-1500, "-1.5k"],
    [Number.NaN, "0"],
    [null, "0"],
  ];
  for (const [input, expected] of table) assert.equal(formatCompact(input), expected, `formatCompact(${input})`);
});

test("formatCompact: invalid input and unit promotion", () => {
  for (const v of [undefined, "12", Infinity, -Infinity, {}]) assert.equal(formatCompact(v), "0");
  assert.equal(formatCompact(999_999_999), "1B");
  assert.equal(formatCompact(1_000_000), "1M");
  assert.equal(formatCompact(35_000), "35k");
  assert.equal(formatCompact(-999_950), "-1M");
});

test("formatExact: en-US grouping, falls back to 0", () => {
  assert.equal(formatExact(1234567), "1,234,567");
  assert.equal(formatExact(12345), "12,345");
  for (const v of [0, null, undefined, Number.NaN, Infinity]) assert.equal(formatExact(v), "0");
});

test("formatPct: one decimal, trailing .0 stripped, invalid gives 0%", () => {
  for (const v of [0, null, undefined, Number.NaN, Infinity]) assert.equal(formatPct(v), "0%");
  assert.equal(formatPct(0.125), "12.5%");
  assert.equal(formatPct(0.12), "12%");
  assert.equal(formatPct(0.01), "1%");
  assert.equal(formatPct(1), "100%");
  assert.equal(formatPct(0.2349), "23.5%");
  assert.equal(formatPct(0.0046), "0.5%");
});

/* ---------------- Analytics helpers ---------------- */

const rates = (o = {}) => ({ deliveryRate: 0, openRate: 0, clickRate: 0, bounceRate: 0, complaintRate: 0, unsubscribeRate: 0, ...o });
const counts = (o = {}) => ({ sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0, unsubscribed: 0, ...o });
const row = (name, o = {}) => ({
  name,
  typeLabel: "Newsletter",
  status: "sent",
  firstSentAt: null,
  lastSentAt: null,
  counts: counts(o.counts),
  rates: rates(o.rates),
  ...o.top,
});

const WIN_NOW = Date.parse("2026-10-05T12:00:00Z");

test("windowToParams: presets pass through, unknown range falls back to 30d", () => {
  for (const r of ["24h", "7d", "30d", "90d", "all"]) assert.deepEqual(windowToParams({ range: r }, WIN_NOW), { range: r });
  assert.deepEqual(windowToParams({ range: "junk" }, WIN_NOW), { range: "30d" });
  assert.deepEqual(windowToParams({ range: "custom" }, WIN_NOW), { range: "30d" });
  assert.deepEqual(windowToParams({ range: "custom", from: "bad", to: "2026-09-10" }, WIN_NOW), { range: "30d" });
});

test("windowToParams: 60/180/365 days become custom UTC-day ranges ending today", () => {
  assert.deepEqual(windowToParams({ range: "60d" }, WIN_NOW), { range: "custom", from: "2026-08-07", to: "2026-10-05" });
  assert.deepEqual(windowToParams({ range: "180d" }, WIN_NOW), { range: "custom", from: "2026-04-09", to: "2026-10-05" });
  assert.deepEqual(windowToParams({ range: "365d" }, WIN_NOW), { range: "custom", from: "2025-10-06", to: "2026-10-05" });
  const p = windowToParams({ range: "365d" }, WIN_NOW);
  assert.equal((Date.parse(p.to) - Date.parse(p.from)) / 86_400_000 + 1, 365);
});

test("windowToParams: custom range is passed through, clamped to today and to 366 days", () => {
  assert.deepEqual(windowToParams({ range: "custom", from: "2026-09-01", to: "2026-09-10" }, WIN_NOW), {
    range: "custom",
    from: "2026-09-01",
    to: "2026-09-10",
  });
  // future `to` clamps to today
  assert.deepEqual(windowToParams({ range: "custom", from: "2026-09-01", to: "2026-12-31" }, WIN_NOW), {
    range: "custom",
    from: "2026-09-01",
    to: "2026-10-05",
  });
  // from after to: from collapses to to
  assert.deepEqual(windowToParams({ range: "custom", from: "2026-09-20", to: "2026-09-10" }, WIN_NOW), {
    range: "custom",
    from: "2026-09-10",
    to: "2026-09-10",
  });
  // span over 366 days: from clamps to to - 365 days
  const r = windowToParams({ range: "custom", from: "2024-01-01", to: "2026-09-10" }, WIN_NOW);
  assert.equal(r.to, "2026-09-10");
  assert.equal(r.from, new Date(Date.parse("2026-09-10T00:00:00Z") - 365 * 86_400_000).toISOString().slice(0, 10));
  assert.equal((Date.parse(r.to) - Date.parse(r.from)) / 86_400_000 + 1, 366);
});

test("reportWindow: rolling 24h, inclusive UTC-day custom windows, invalid input", () => {
  const f = { from: "2026-09-01T00:00:00.000Z", to: "2026-09-11T00:00:00.000Z" };
  assert.equal(reportWindow("30d", null), null);
  assert.equal(reportWindow("30d", undefined), null);
  assert.deepEqual(reportWindow("24h", f), { range: "24h", tz: "UTC" });
  assert.deepEqual(reportWindow("custom", f), {
    range: "custom",
    tz: "UTC",
    from: "2026-09-01",
    to: "2026-09-10",
    bucketing: "utc-day",
  });
  assert.equal(reportWindow("custom", { from: "nope", to: f.to }), null);
  assert.equal(reportWindow("custom", { from: f.from, to: "nope" }), null);
});

test("windowToParams: sends the filter's tz and uses today in that zone", () => {
  assert.deepEqual(windowToParams({ range: "7d", tz: "Asia/Kolkata" }, WIN_NOW), { range: "7d", tz: "Asia/Kolkata" });
  assert.deepEqual(windowToParams({ range: "junk", tz: "UTC" }, WIN_NOW), { range: "30d", tz: "UTC" });
  assert.deepEqual(windowToParams({ range: "custom", from: "2026-09-01", to: "2026-09-10", tz: "America/Los_Angeles" }, WIN_NOW), {
    range: "custom",
    from: "2026-09-01",
    to: "2026-09-10",
    tz: "America/Los_Angeles",
  });
  // 23:30 UTC is already the next calendar day in Kolkata (+05:30).
  const late = Date.parse("2026-10-05T23:30:00Z");
  assert.deepEqual(windowToParams({ range: "60d", tz: "Asia/Kolkata" }, late), { range: "custom", from: "2026-08-08", to: "2026-10-06", tz: "Asia/Kolkata" });
  assert.deepEqual(windowToParams({ range: "60d", tz: "UTC" }, late), { range: "custom", from: "2026-08-07", to: "2026-10-05", tz: "UTC" });
  assert.equal(windowToParams({ range: "custom", from: "2026-10-01", to: "2026-12-31", tz: "Asia/Kolkata" }, late).to, "2026-10-06");
});

test("reportWindow: uses the response's tz, fromDay, toDay and bucketing", () => {
  const f = { from: "2026-08-31T18:30:00.000Z", to: "2026-09-10T18:30:00.000Z", tz: "Asia/Kolkata", fromDay: "2026-09-01", toDay: "2026-09-10", bucketing: "tz-day" };
  assert.deepEqual(reportWindow("custom", f), { range: "custom", tz: "Asia/Kolkata", from: "2026-09-01", to: "2026-09-10", bucketing: "tz-day" });
  assert.deepEqual(reportWindow("24h", f), { range: "24h", tz: "Asia/Kolkata" });
  assert.deepEqual(reportWindow("30d", { ...f, tz: "UTC", bucketing: "utc-day" }), { range: "30d", tz: "UTC", from: "2026-09-01", to: "2026-09-10", bucketing: "utc-day" });
});

test("bounceTone / complaintTone thresholds and low-volume neutral", () => {
  assert.equal(bounceTone(0.5, 49), "neutral");
  assert.equal(bounceTone(0.01, 50), "good");
  assert.equal(bounceTone(0.02, 50), "warn");
  assert.equal(bounceTone(0.05, 50), "bad");
  assert.equal(complaintTone(0.5, 10), "neutral");
  assert.equal(complaintTone(0.0005, 100), "good");
  assert.equal(complaintTone(0.001, 100), "warn");
  assert.equal(complaintTone(0.003, 100), "bad");
});

test("sortValue: null/undefined fall back safely", () => {
  assert.equal(sortValue(row("Abc"), "name"), "abc");
  assert.equal(sortValue(row("a", { counts: { sent: 7 } }), "sent"), 7);
  assert.equal(sortValue(row("a"), "lastSentAt"), 0);
  assert.equal(sortValue(row("a", { top: { lastSentAt: "not a date" } }), "lastSentAt"), 0);
  assert.equal(sortValue(row("a", { top: { lastSentAt: "2024-01-01T00:00:00Z" } }), "lastSentAt"), Date.parse("2024-01-01T00:00:00Z"));
  const r = row("a");
  r.rates.openRate = undefined;
  assert.equal(sortValue(r, "openRate"), 0);
  r.rates.openRate = null;
  assert.equal(sortValue(r, "openRate"), 0);
});

test("sortRows: asc and desc by rate, does not mutate input", () => {
  const rows = [row("a", { rates: { openRate: 0.2 } }), row("b", { rates: { openRate: 0.5 } }), row("c", { rates: { openRate: 0.1 } })];
  const copy = [...rows];
  assert.deepEqual(sortRows(rows, "openRate", "asc").map((r) => r.name), ["c", "a", "b"]);
  assert.deepEqual(sortRows(rows, "openRate", "desc").map((r) => r.name), ["b", "a", "c"]);
  assert.deepEqual(rows, copy);
});

test("sortRows: ties break by volume (desc) then name (asc), in both directions", () => {
  const rows = [
    row("beta", { rates: { clickRate: 0.1 }, counts: { sent: 10 } }),
    row("alpha", { rates: { clickRate: 0.1 }, counts: { sent: 10 } }),
    row("big", { rates: { clickRate: 0.1 }, counts: { sent: 99 } }),
  ];
  assert.deepEqual(sortRows(rows, "clickRate", "asc").map((r) => r.name), ["big", "alpha", "beta"]);
  assert.deepEqual(sortRows(rows, "clickRate", "desc").map((r) => r.name), ["big", "alpha", "beta"]);
});

test("sortRows: name is case-insensitive; missing dates sort as oldest; null rates as 0", () => {
  const byName = [row("banana"), row("Apple"), row("cherry")];
  assert.deepEqual(sortRows(byName, "name", "asc").map((r) => r.name), ["Apple", "banana", "cherry"]);
  const dates = [row("a", { top: { lastSentAt: "2024-05-01T00:00:00Z" } }), row("b"), row("c", { top: { lastSentAt: "2024-06-01T00:00:00Z" } })];
  assert.deepEqual(sortRows(dates, "lastSentAt", "desc").map((r) => r.name), ["c", "a", "b"]);
  const nulls = [row("x", { rates: { bounceRate: 0.1 } }), row("y")];
  nulls[1].rates.bounceRate = null;
  assert.deepEqual(sortRows(nulls, "bounceRate", "desc").map((r) => r.name), ["x", "y"]);
});

test("filterRows: blank returns same rows, matches name and type, case-insensitive", () => {
  const rows = [row("Welcome"), row("Promo", { top: { typeLabel: "Announcement" } })];
  assert.equal(filterRows(rows, "   "), rows);
  assert.deepEqual(filterRows(rows, "WELC").map((r) => r.name), ["Welcome"]);
  assert.deepEqual(filterRows(rows, "announce").map((r) => r.name), ["Promo"]);
  assert.deepEqual(filterRows(rows, "zzz"), []);
});

test("campaignsToCsv: header, CRLF lines, percent formatting", () => {
  const csv = campaignsToCsv([row("Welcome", { counts: { sent: 10, delivered: 9 }, rates: { deliveryRate: 0.9, openRate: 0.12345 } })]);
  const lines = csv.split("\r\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith("Campaign,Type,Status,First sent,Last sent,Sent,Delivered,"));
  assert.ok(lines[0].includes('"Opened (unique, approx.)"'));
  assert.equal(lines[0].split(",").length, 19); // one header contains a quoted comma
  assert.equal(lines[1], "Welcome,Newsletter,sent,,,10,9,0,0,0,0,0,90.00,12.35,0.00,0.00,0.00,0.00");
  assert.equal(campaignsToCsv([]).split("\r\n").length, 1);
});

test("campaignsToCsv: quotes commas, quotes and newlines", () => {
  const csv = campaignsToCsv([row('He said "hi", ok\nbye')]);
  assert.ok(csv.includes('"He said ""hi"", ok\nbye"'));
});

test("campaignsToCsv: neutralises formula injection", () => {
  for (const evil of ["=SUM(A1)", "+1", "-1", "@cmd", "\tx", "\rx"]) {
    const csv = campaignsToCsv([row(evil)]);
    const body = csv.slice(csv.indexOf("\r\n") + 2);
    const cell = JSON.stringify(evil);
    assert.ok(body.startsWith(`'${evil}`) || body.startsWith(`"'${evil}`), `unsafe cell for ${cell}: ${JSON.stringify(body.slice(0, 20))}`);
  }
  // safe values are untouched; an injected value that also needs quoting stays quoted
  assert.ok(campaignsToCsv([row("Plain")]).includes("\r\nPlain,"));
  assert.ok(campaignsToCsv([row('=HYPERLINK("x","y")')]).includes(`"'=HYPERLINK(""x"",""y"")"`));
});

/* ---------------- Status line ---------------- */

const NOW = Date.parse("2026-10-01T12:00:00Z");
const eng = (health, extra = {}) => ({
  health,
  lastTickAt: null,
  secondsSinceLastTick: 7,
  lastTick: null,
  leaseUntil: null,
  message: `msg-${health}`,
  ...extra,
});
const line = (o) => campaignStatusLine({ now: NOW, sendAt: null, engine: null, ...o });

test("formatAge", () => {
  assert.equal(formatAge(4), "4s");
  assert.equal(formatAge(59.9), "59s");
  assert.equal(formatAge(90), "1 min");
  assert.equal(formatAge(3600), "1 h");
  assert.equal(formatAge(7300), "2 h");
  assert.equal(formatAge(null), "unknown time");
  assert.equal(formatAge(-1), "unknown time");
  assert.equal(formatAge(Number.NaN), "unknown time");
});

test("status line: scheduled in the future", () => {
  const r = line({ status: "scheduled", sendAt: "2026-10-02T12:00:00Z", engine: eng("ok") });
  assert.equal(r.tone, "info");
  assert.match(r.text, /^Sends at .+\.$/);
});

test("status line: scheduled and due, sender ok", () => {
  const r = line({ status: "scheduled", sendAt: "2026-10-01T11:59:30Z", engine: eng("ok") });
  assert.deepEqual(r, { text: "Starting shortly (sender ran 7s ago).", tone: "info" });
  const r2 = line({ status: "scheduled", sendAt: null, engine: eng("ok", { secondsSinceLastTick: 125 }) });
  assert.equal(r2.text, "Starting shortly (sender ran 2 min ago).");
});

test("status line: scheduled and due, stale/never show red message; disabled is amber", () => {
  const sendAt = "2026-10-01T11:59:00Z";
  assert.deepEqual(line({ status: "scheduled", sendAt, engine: eng("stale") }), { text: "msg-stale", tone: "error" });
  assert.deepEqual(line({ status: "scheduled", sendAt, engine: eng("never") }), { text: "msg-never", tone: "error" });
  assert.deepEqual(line({ status: "scheduled", sendAt, engine: eng("disabled") }), { text: "msg-disabled", tone: "warn" });
});

test("status line: future send with a bad sender appends its message", () => {
  const r = line({ status: "scheduled", sendAt: "2026-10-02T12:00:00Z", engine: eng("stale") });
  assert.equal(r.tone, "error");
  assert.match(r.text, /^Sends at .+\. msg-stale$/);
});

test("status line: waiting longer than expected with healthy sender", () => {
  const r = line({ status: "scheduled", sendAt: "2026-10-01T11:55:00Z", engine: eng("ok") });
  assert.deepEqual(r, { text: "Waiting longer than expected: msg-ok", tone: "warn" });
});

test("status line: null engine", () => {
  const r = line({ status: "scheduled", sendAt: "2026-10-01T11:00:00Z", engine: null });
  assert.deepEqual(r, { text: "Starting shortly.", tone: "info" });
});

test("status line: preparing and sending", () => {
  assert.equal(line({ status: "preparing", engine: eng("ok") }).text, "Preparing recipients…");
  assert.equal(line({ status: "sending", engine: eng("ok"), pending: 42 }).text, "Sending · 42 left");
  assert.equal(line({ status: "sending", engine: eng("ok"), pending: 1250 }).text, "Sending · 1.3k left");
  assert.equal(line({ status: "sending", engine: eng("ok") }).text, "Sending in batches.");
  assert.deepEqual(line({ status: "sending", engine: eng("stale"), pending: 3 }), { text: "msg-stale", tone: "error" });
});

test("status line: paused and terminal states produce no line", () => {
  for (const status of ["paused", "completed", "failed", "cancelled", "draft"]) {
    assert.equal(line({ status, engine: eng("ok") }), null);
  }
});

/* ---------------- Design ---------------- */

test("isHexColor accepts only #RRGGBB", () => {
  assert.equal(isHexColor("#4f46e5"), true);
  for (const bad of ["#fff", "4f46e5", "#gggggg", "#4f46e5ff", "red", "", null]) assert.equal(isHexColor(bad), false);
});

test("contrastRatio known pairs", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff") * 100) / 100, 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
});

test("whiteTextContrast", () => {
  assert.ok(whiteTextContrast("#4f46e5") > 4.5);
  assert.ok(whiteTextContrast("#ffff00") < 2);
  assert.equal(whiteTextContrast("nope"), null);
});

/* ---------------- Types ---------------- */

const meta = {
  types: [{ key: "welcome_onboarding", label: "Welcome" }],
};

test("typeLabel prefers the live type label", () => {
  assert.equal(typeLabel(meta, "welcome_onboarding"), "Welcome");
});

test("typeLabel falls back to a generic label for an unknown type", () => {
  assert.equal(typeLabel(meta, "service_notice"), UNKNOWN_TYPE_LABEL);
  assert.equal(UNKNOWN_TYPE_LABEL, "Unknown type");
});

test("typeLabel tolerates missing meta or type", () => {
  assert.equal(typeLabel(undefined, "x"), UNKNOWN_TYPE_LABEL);
  assert.equal(typeLabel({}, "x"), UNKNOWN_TYPE_LABEL);
  assert.equal(typeLabel(meta, ""), "-");
  assert.equal(typeLabel(meta, undefined), "-");
});

test("formatCaps", () => {
  assert.equal(formatCaps(14, 2), "Once per 14d · max 2/person");
  assert.equal(formatCaps(0, 2), "max 2/person");
  assert.equal(formatCaps(7, 0), "Once per 7d");
  assert.equal(formatCaps(0, 0), "");
  assert.equal(formatCaps(undefined, undefined), "");
});

/* ---------------- Settings ---------------- */

test("findPlaceholders finds [Like this] markers", () => {
  assert.deepEqual(findPlaceholders("Hi [Feature name], code [CODE] today"), ["[Feature name]", "[CODE]"]);
  assert.deepEqual(findPlaceholders("No markers here"), []);
  assert.deepEqual(findPlaceholders(""), []);
});

test("findPlaceholders ignores too short, too long and multi-line brackets", () => {
  assert.deepEqual(findPlaceholders("[x] and [] and [a\nb]"), []);
  assert.deepEqual(findPlaceholders(`[${"a".repeat(41)}]`), []);
  assert.deepEqual(findPlaceholders(`[${"a".repeat(40)}]`), [`[${"a".repeat(40)}]`]);
});

test("findPlaceholders is repeatable (global regex state does not leak) and de-duplicates", () => {
  assert.deepEqual(findPlaceholders("[Date] and [Date]"), ["[Date]"]);
  assert.deepEqual(findPlaceholders("[Date]"), ["[Date]"]);
  assert.deepEqual(findPlaceholders("[Date]"), ["[Date]"]);
});

test("SETTING_FIELDS covers the six numeric settings with short help", () => {
  assert.deepEqual(
    SETTING_FIELDS.map((f) => f.key),
    ["monthlyEmailLimit", "transactionalReserve", "dailyCampaignCap", "perUserWeeklyCap", "sendRatePerMinute", "largeCampaignThreshold"],
  );
  for (const f of SETTING_FIELDS) {
    assert.ok(f.label && f.unit, f.key);
    assert.ok(f.help.length <= 70, `${f.key} help too long`);
  }
});

test("agent cost formatting: tiny AI costs keep their precision, unknown cost is '-' and never ₹0", () => {
  assert.equal(formatInr(0.0716), "₹0.0716");
  assert.equal(formatInr(0.25), "₹0.2500");
  assert.equal(formatInr(12.4), "₹12.40");
  assert.equal(formatInr(123456.789), "₹1,23,456.79");
  assert.equal(formatInr(0), "₹0");
  assert.equal(formatInr(null), "-");
  assert.equal(formatUsd(0.00081375), "$0.000814");
  assert.equal(formatUsd(null), "-");
  assert.equal(formatDuration(12_300), "12.3s");
  assert.equal(formatDuration(125_000), "2m 5s");
  assert.equal(formatDuration(null), "-");
});

test("agent runs CSV: one line per run with tokens, cost and proposal outcomes; formula injection is neutralised", () => {
  const csv = agentRunsToCsv([
    {
      startedAt: "2026-10-05T11:00:00.000Z",
      trigger: "manual",
      status: "completed",
      durationMs: 12_800,
      model: "gpt-4o-mini",
      inputTokens: 2425,
      outputTokens: 750,
      costUsd: 0.00081375,
      costInr: 0.0716,
      proposalsCreated: 2,
      proposals: [{ status: "launched" }, { status: "rejected" }],
      error: "=HYPERLINK(1)",
    },
  ]);
  const [head, row] = csv.split("\r\n");
  assert.match(head, /Total tokens/);
  assert.match(head, /Cost \(INR\)/);
  assert.match(row, /,2425,750,3175,/);
  assert.match(row, /,0\.0716,2,1,1,0,/);
  assert.doesNotMatch(row, /,=HYPERLINK/);
});

test("proposalNoDraftNote explains a missing draft by proposal status", () => {
  assert.match(proposalNoDraftNote("proposed"), /No draft yet/);
  assert.match(proposalNoDraftNote("rejected"), /rejected/);
  assert.match(proposalNoDraftNote("expired"), /expired/);
  assert.match(proposalNoDraftNote("failed"), /re-check/);
  assert.match(proposalNoDraftNote("launched"), /deleted/);
});

test("countChange: relative, neutral, and absent without a previous base", () => {
  assert.deepEqual(countChange(110, 100), { text: "+10%", tone: "neutral" });
  assert.deepEqual(countChange(50, 100), { text: "−50%", tone: "neutral" });
  assert.deepEqual(countChange(100, 100), { text: "No change", tone: "neutral" });
  assert.equal(countChange(100, 0), null);
  assert.equal(countChange(100, undefined), null);
});

test("rateChange: percentage points, good or bad by direction, null without a previous denominator", () => {
  // 2% -> 3% click rate is +1 pt, not +50%
  assert.deepEqual(rateChange(0.03, 0.02, 500, "up"), { text: "+1 pt", tone: "good" });
  assert.deepEqual(rateChange(0.018, 0.03, 500, "up"), { text: "−1.2 pts", tone: "bad" });
  // bounces going up is bad
  assert.deepEqual(rateChange(0.05, 0.02, 500, "down"), { text: "+3 pts", tone: "bad" });
  assert.deepEqual(rateChange(0.2001, 0.2, 500, "up"), { text: "No change", tone: "neutral" });
  assert.equal(rateChange(0.3, 0.2, 0, "up"), null);
  assert.equal(rateChange(0.3, null, 100, "up"), null);
});

test("unsubscribeTone: neutral under 50 delivered, warn from 1%, bad from 2%", () => {
  assert.equal(unsubscribeTone(0.5, 10), "neutral");
  assert.equal(unsubscribeTone(0.005, 1000), "good");
  assert.equal(unsubscribeTone(0.01, 1000), "warn");
  assert.equal(unsubscribeTone(0.024, 1000), "bad");
});

test("describeAudience: one plain line per active filter, nothing for neutral ones", () => {
  const base = {
    verification: "any",
    roles: ["user"],
    authProviders: [],
    onboarding: "any",
    isPremium: "any",
    hasPurchased: "any",
    hasCreatedProduct: "any",
    hasReferrals: "any",
    signedUpWithinDays: null,
    signedUpOlderThanDays: null,
    lastActiveWithinDays: null,
    inactiveForDays: null,
    minCoinBalance: null,
    maxCoinBalance: null,
    minFreeGenerations: null,
    maxFreeGenerations: null,
    includeEmails: [],
    excludeEmails: [],
  };
  assert.deepEqual(describeAudience(base), ["Roles: User"]);
  const lines = describeAudience({ ...base, verification: "verified", hasPurchased: "no", inactiveForDays: 30, lastActiveWithinDays: 365, excludeEmails: ["a@b.co"] });
  assert.deepEqual(lines, ["Verified users only", "Roles: User", "Has never bought", "Inactive for 30+ days, but active in the last 365 days", "1 address excluded"]);
  assert.ok(describeAudience({ ...base, abandonedCheckout: { minHours: 1, maxHours: 72 } }).includes("Started a top-up 1 to 72 hours ago and has not paid"));
});
