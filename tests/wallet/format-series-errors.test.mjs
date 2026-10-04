// Unit tests for lib/wallet/format.ts, series.ts and errors.ts.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fmtAge, fmtKpi, flowLabel, fundedByLabel, fmtCompact, fmtDate, fmtDateTime, fmtJoules, fmtPct, fmtSigned, humanize, middleEllipsis, chartGranularity, hasActivity, sumPoints, supplySlices, toChartPoints, SERIES_OPTIONS, filenameFromDisposition, friendlyError, shouldRetry } from "../../lib/wallet/format.ts";
import { FLOW_OPTIONS, FUNDED_BY_OPTIONS } from "../../lib/wallet/filters.ts";

describe("fmtJoules", () => {
  it("groups the Indian way and caps decimals", () => {
    assert.equal(fmtJoules(1234567.891), "12,34,567.89");
    assert.equal(fmtJoules(1000), "1,000");
    assert.equal(fmtJoules(0.5), "0.5");
    assert.equal(fmtJoules(12.345678, 6), "12.345678");
  });
  it("never prints NaN or undefined", () => {
    for (const v of [NaN, undefined, null, Infinity, "abc"]) assert.equal(fmtJoules(v), "0");
  });
  it("does not turn a tiny negative into -0", () => assert.equal(fmtJoules(-0), "0"));
});

describe("fmtSigned", () => {
  it("always shows the direction in text, not just colour", () => {
    assert.equal(fmtSigned(1200), "+1,200");
    assert.equal(fmtSigned(-300), "-300");
    assert.equal(fmtSigned(0), "0");
    assert.equal(fmtSigned(NaN), "0");
  });
});

describe("fmtCompact / fmtPct / humanize / middleEllipsis", () => {
  it("compacts", () => {
    assert.equal(fmtCompact(12345), "12.3K");
    assert.equal(fmtCompact(1_250_000), "1.3M");
    assert.equal(fmtCompact(undefined), "0");
  });
  it("percentages, with no division by zero", () => {
    assert.equal(fmtPct(25, 100), "25%");
    assert.equal(fmtPct(1, 3, 1), "33.3%");
    assert.equal(fmtPct(5, 0), "—");
    assert.equal(fmtPct(24850, 25400500), "<1%", "a tiny but real share must not read as none");
    assert.equal(fmtPct(0, 100), "0%", "a genuinely zero share is still 0%");
    assert.equal(fmtPct(1, 2000, 1), "0.1%");
    assert.equal(fmtPct(1, 100000, 1), "<0.1%");
  });
  it("humanizes snake_case", () => {
    assert.equal(humanize("admin_grant"), "Admin Grant");
    assert.equal(humanize(null), "");
  });
  it("shortens only long identifiers", () => {
    assert.equal(middleEllipsis("short"), "short");
    const long = "order:" + "a".repeat(60) + ":credit";
    const out = middleEllipsis(long);
    assert.ok(out.length < long.length && out.includes("…"));
    assert.ok(out.startsWith("order:") && out.endsWith(":credit"));
  });
});

describe("fmtAge", () => {
  for (const [s, want] of [[0, "0s"], [45, "45s"], [60, "1m"], [190, "3m"], [3600, "1h"], [7500, "2h 5m"], [86_400, "1d"], [200_000, "2d 7h"], [-5, "0s"], [NaN, "0s"]])
    it(`${s}s -> ${want}`, () => assert.equal(fmtAge(s), want));
});

describe("fmtDateTime / fmtDate", () => {
  it("renders in the requested zone, so the screen matches the filter's day boundaries", () => {
    const at = "2026-10-03T18:30:00.000Z"; // exactly midnight on 4 Oct in India
    assert.match(fmtDateTime(at, "Asia/Kolkata"), /^04 Oct 2026, 12:00:00 am$/i);
    assert.match(fmtDateTime(at, "UTC"), /^03 Oct 2026, 06:30:00 pm$/i);
    assert.equal(fmtDate(at, "Asia/Kolkata"), "04 Oct 2026");
  });
  it("shows a dash for missing or invalid input, never 'Invalid Date'", () => {
    for (const v of [null, undefined, "", "not a date"]) {
      assert.equal(fmtDateTime(v, "UTC"), "—");
      assert.equal(fmtDate(v, "UTC"), "—");
    }
  });
  it("survives a bad time zone name", () => assert.match(fmtDateTime("2026-10-03T00:00:00Z", "Mars/Olympus"), /2026/));
});

describe("toChartPoints / sumPoints", () => {
  const buckets = [
    { label: "2026-10-01", issuedPaid: 100, issuedFree: 10, consumed: 30, commission: 5, redeemed: 40, minted: 0, adjustments: 0, transferred: 0, netCirculation: 35, entries: 4 },
    { label: "2026-10-02", issuedPaid: 0, issuedFree: 0, consumed: 0, commission: 0, redeemed: 0, minted: 0, adjustments: 0, transferred: 0, netCirculation: 0, entries: 0 },
  ];
  it("combines paid and free issuance, keeping the split available", () => {
    const [p] = toChartPoints(buckets, "day");
    assert.equal(p.issued, 110);
    assert.equal(p.issuedPaid, 100);
    assert.equal(p.issuedFree, 10);
    assert.equal(p.date, "2026-10-01");
  });
  it("month buckets are labelled YYYY-MM for the shared chart's tick formatter", () => {
    const [p] = toChartPoints([{ ...buckets[0], label: "2026-10-01" }], "month");
    assert.equal(p.date, "2026-10");
  });
  it("keeps quiet days as zero points (no gaps)", () => {
    const pts = toChartPoints(buckets, "day");
    assert.equal(pts.length, 2);
    assert.equal(pts[1].issued, 0);
  });
  it("handles a missing response", () => assert.deepEqual(toChartPoints(undefined, "day"), []));
  it("weeks are drawn as days; months as months", () => {
    assert.equal(chartGranularity("week"), "day");
    assert.equal(chartGranularity("day"), "day");
    assert.equal(chartGranularity("month"), "month");
  });
  it("hasActivity is false for an all-zero series (an empty state, not a flat line)", () => {
    assert.equal(hasActivity(toChartPoints([buckets[1]], "day")), false);
    assert.equal(hasActivity(toChartPoints(buckets, "day")), true);
    assert.equal(hasActivity([]), false);
  });
  it("sums exactly, without float drift", () => {
    const pts = toChartPoints(
      [0.1, 0.2, 0.3].map((v, i) => ({ ...buckets[0], label: `2026-10-0${i + 1}`, issuedPaid: v, issuedFree: 0, consumed: v, commission: 0, redeemed: 0, netCirculation: 0, entries: 1 })),
      "day",
    );
    const t = sumPoints(pts);
    assert.equal(t.issued, 0.6);
    assert.equal(t.consumed, 0.6);
    assert.equal(t.entries, 3);
  });
  it("every chart series has a distinct colour and label", () => {
    assert.equal(new Set(SERIES_OPTIONS.map((s) => s.color)).size, SERIES_OPTIONS.length);
    assert.equal(new Set(SERIES_OPTIONS.map((s) => s.label)).size, SERIES_OPTIONS.length);
  });
});

describe("supplySlices", () => {
  it("lists where the Joules are and drops empty places", () => {
    assert.deepEqual(supplySlices({ wallet: 0, outstanding: 70, escrow: 30 }).map((s) => s.name), ["Held by users", "Held for bounties"]);
    assert.equal(supplySlices({ wallet: 5, outstanding: 70, escrow: 30 }).length, 3);
  });
  it("is empty for no data, and ignores negative or non-numeric values", () => {
    assert.deepEqual(supplySlices(undefined), []);
    assert.deepEqual(supplySlices({ wallet: -5, outstanding: NaN, escrow: 0 }), []);
  });
});

describe("friendlyError", () => {
  it("rate limit, with the wait when the server says how long", () => {
    assert.match(friendlyError({ response: { status: 429, headers: { "retry-after": "60" } } }), /60 seconds/);
    assert.match(friendlyError({ response: { status: 429, headers: { "retry-after": "1" } } }), /1 second\./);
    assert.match(friendlyError({ response: { status: 429 } }), /Wait a moment/);
  });
  it("reads a Headers-like object too", () => {
    const headers = { get: (n) => (n === "retry-after" ? "30" : null) };
    assert.match(friendlyError({ response: { status: 429, headers } }), /30 seconds/);
  });
  it("shows the server's own validation message for a 400", () => {
    assert.equal(friendlyError({ response: { status: 400, data: { error: "\"from\" must not be after \"to\"." } } }), '"from" must not be after "to".');
    assert.match(friendlyError({ response: { status: 400, data: "<html>" } }), /not valid/);
  });
  it("never leaks a server error body", () => {
    const msg = friendlyError({ response: { status: 500, data: { error: "connection to mongodb://user:secret@host failed" } } });
    assert.ok(!/secret|mongodb/.test(msg));
  });
  it("403 and 401 say admin access", () => {
    assert.match(friendlyError({ response: { status: 403 } }), /admin/);
    assert.match(friendlyError({ response: { status: 401 } }), /admin/);
  });
  it("network failure and unknown errors", () => {
    assert.match(friendlyError({ code: "ERR_NETWORK" }), /Cannot reach/);
    assert.match(friendlyError(null, "the overview"), /the overview/);
  });
});

describe("shouldRetry", () => {
  it("never retries a client error or a rate limit", () => {
    for (const status of [400, 401, 403, 404, 429]) assert.equal(shouldRetry(0, { response: { status } }), false);
  });
  it("retries a server error or network blip, but not forever", () => {
    assert.equal(shouldRetry(0, { response: { status: 500 } }), true);
    assert.equal(shouldRetry(1, { code: "ERR_NETWORK" }), true);
    assert.equal(shouldRetry(2, { response: { status: 500 } }), false);
  });
});

describe("filenameFromDisposition", () => {
  it("reads a normal header", () => assert.equal(filenameFromDisposition('attachment; filename="wallet-ledger_30d_2026-10-03.csv"'), "wallet-ledger_30d_2026-10-03.csv"));
  it("falls back when missing or empty", () => {
    for (const h of [null, undefined, "", "attachment"]) assert.equal(filenameFromDisposition(h), "wallet-ledger.csv");
  });
  it("sanitises a hostile name", () => {
    const n = filenameFromDisposition('attachment; filename="../../etc/passwd"');
    assert.ok(!/[\\/]/.test(n) && !n.includes("..") && !n.startsWith("."));
  });
});

describe("fmtJoules — rounding at zero", () => {
  it("a tiny negative that rounds to zero reads 0, never -0", () => {
    assert.equal(fmtJoules(-0.001), "0");
    assert.equal(fmtJoules(-0.004), "0");
    assert.equal(fmtJoules(-0.005, 2), "-0.01");
    assert.equal(fmtSigned(-0.001), "0");
  });
});

describe("fmtKpi", () => {
  it("shows whole Joules below a million and compact from there", () => {
    assert.equal(fmtKpi(12345.6), "12,346");
    assert.equal(fmtKpi(999999), "9,99,999");
    assert.equal(fmtKpi(1_250_000), "1.3M");
    assert.equal(fmtKpi(-2_500_000), "-2.5M");
  });
  it("is safe on bad input", () => {
    assert.equal(fmtKpi(undefined), "0");
    assert.equal(fmtKpi(NaN), "0");
    assert.equal(fmtKpi(-0.2), "0");
  });
});

describe("flowLabel / fundedByLabel", () => {
  it("uses plain labels and agrees with the filter options", () => {
    assert.equal(flowLabel("issuance"), "Given to user");
    assert.equal(flowLabel("mint"), "New Joules created");
    assert.equal(fundedByLabel("cash"), "Paid with money");
    assert.equal(fundedByLabel("treasury"), "Platform reserve");
    for (const o of FLOW_OPTIONS) assert.equal(flowLabel(o.id), o.label);
    for (const o of FUNDED_BY_OPTIONS) assert.equal(fundedByLabel(o.id), o.label);
  });
  it("falls back to a readable form for unknown ids", () => {
    assert.equal(flowLabel("new_thing"), "New Thing");
    assert.equal(fundedByLabel(null), "—");
  });
});
