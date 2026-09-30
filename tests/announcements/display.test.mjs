// Unit tests for lib/announcements/display.ts — the browser-side "show it again?" rules.
// Run: pnpm test:unit   (plain `node --test`; Node strips the TypeScript types itself)
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DAY_MS,
  formatCountdown,
  greetingName,
  isDismissed,
  isDueByFrequency,
  markDismissed,
  markShown,
  personalize,
  pickVisible,
  pruneRecords,
  shouldDisplay,
} from "../../lib/announcements/display.ts";

const NOW = Date.parse("2026-10-20T12:00:00.000Z");
const FRESH_VISIT = { shownThisVisit: false, dismissedThisVisit: false };
const SAME_VISIT = { shownThisVisit: true, dismissedThisVisit: false };

const rules = (overrides = {}) => ({
  id: "a1",
  revision: 1,
  placement: "bar",
  dismissible: true,
  dismissMode: "days",
  dismissDurationDays: 7,
  frequency: "every_visit",
  frequencyDays: null,
  ...overrides,
});

describe("dismissal", () => {
  it("'days' hides it for exactly that many days", () => {
    const r = rules({ dismissDurationDays: 3 });
    const rec = markDismissed(r, undefined, NOW);
    assert.equal(rec.dismissedUntil, NOW + 3 * DAY_MS);
    assert.equal(isDismissed(r, rec, FRESH_VISIT, NOW + 3 * DAY_MS - 1), true);
    assert.equal(isDismissed(r, rec, FRESH_VISIT, NOW + 3 * DAY_MS), false);
  });

  it("'forever' never expires", () => {
    const r = rules({ dismissMode: "forever" });
    const rec = markDismissed(r, undefined, NOW);
    assert.equal(isDismissed(r, rec, FRESH_VISIT, NOW + 3650 * DAY_MS), true);
  });

  it("'session' writes nothing lasting — only the visit flag hides it", () => {
    const r = rules({ dismissMode: "session" });
    const rec = markDismissed(r, undefined, NOW);
    assert.equal(rec.dismissedUntil, undefined);
    assert.equal(rec.dismissedForever, undefined);
    assert.equal(isDismissed(r, rec, { shownThisVisit: true, dismissedThisVisit: true }, NOW), true);
    assert.equal(isDismissed(r, rec, FRESH_VISIT, NOW + 1), false);
  });

  it("a new revision ('Show again') ignores the old dismissal", () => {
    const rec = markDismissed(rules({ dismissMode: "forever" }), undefined, NOW);
    assert.equal(isDismissed(rules({ revision: 2, dismissMode: "forever" }), rec, FRESH_VISIT, NOW), false);
  });

  it("a non-dismissible announcement is never hidden by a stale record", () => {
    const rec = markDismissed(rules({ dismissMode: "forever" }), undefined, NOW);
    assert.equal(isDismissed(rules({ dismissible: false }), rec, { shownThisVisit: false, dismissedThisVisit: true }, NOW), false);
  });

  it("keeps the showing history when dismissing", () => {
    const shown = markShown(rules(), undefined, NOW - 1000);
    const rec = markDismissed(rules(), shown, NOW);
    assert.equal(rec.visits, 1);
    assert.equal(rec.lastShownAt, NOW - 1000);
  });
});

describe("frequency", () => {
  const shownAt = (r, at) => markShown(r, undefined, at);

  it("never shown → due, whatever the frequency", () => {
    for (const frequency of ["every_visit", "once", "daily", "weekly", "custom"]) {
      assert.equal(isDueByFrequency(rules({ frequency, frequencyDays: 3 }), undefined, FRESH_VISIT, NOW), true, frequency);
    }
  });

  it("every_visit → due on every new visit", () => {
    const r = rules();
    assert.equal(isDueByFrequency(r, shownAt(r, NOW - 1000), FRESH_VISIT, NOW), true);
  });

  it("once → never again after the first visit", () => {
    const r = rules({ frequency: "once" });
    assert.equal(isDueByFrequency(r, shownAt(r, NOW - 1000), FRESH_VISIT, NOW + 365 * DAY_MS), false);
  });

  it("daily → again 24h after it was last shown", () => {
    const r = rules({ frequency: "daily" });
    const rec = shownAt(r, NOW);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + DAY_MS - 1), false);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + DAY_MS), true);
  });

  it("weekly → again after 7 days", () => {
    const r = rules({ frequency: "weekly" });
    const rec = shownAt(r, NOW);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + 6 * DAY_MS), false);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + 7 * DAY_MS), true);
  });

  it("custom → again after N days", () => {
    const r = rules({ frequency: "custom", frequencyDays: 3 });
    const rec = shownAt(r, NOW);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + 2 * DAY_MS), false);
    assert.equal(isDueByFrequency(r, rec, FRESH_VISIT, NOW + 3 * DAY_MS), true);
  });

  it("a bar already shown this visit stays up while browsing, even with 'once'", () => {
    const r = rules({ frequency: "once" });
    assert.equal(isDueByFrequency(r, shownAt(r, NOW), SAME_VISIT, NOW + 1000), true);
  });

  it("a modal never re-opens in the same visit, even with 'every_visit'", () => {
    const r = rules({ placement: "modal" });
    assert.equal(isDueByFrequency(r, shownAt(r, NOW), SAME_VISIT, NOW + 1000), false);
  });

  it("a new revision starts the frequency over", () => {
    const rec = shownAt(rules({ frequency: "once" }), NOW);
    assert.equal(isDueByFrequency(rules({ frequency: "once", revision: 2 }), rec, FRESH_VISIT, NOW + 1), true);
  });

  it("markShown counts visits and stamps the revision", () => {
    const r = rules();
    const rec = markShown(r, markShown(r, undefined, NOW - DAY_MS), NOW);
    assert.deepEqual({ rev: rec.rev, visits: rec.visits, lastShownAt: rec.lastShownAt }, { rev: 1, visits: 2, lastShownAt: NOW });
    assert.equal(markShown(rules({ revision: 5 }), rec, NOW).visits, 1);
  });
});

describe("placement change (admin switches bar ↔ pop-up)", () => {
  const asBar = rules({ placement: "bar" });
  const asModal = rules({ placement: "modal" });

  it("shown as a bar this visit does not stop it opening as a pop-up", () => {
    const rec = markShown(asBar, undefined, NOW);
    // The visit flag is keyed by placement too (storage.ts), so the pop-up's is fresh.
    assert.equal(shouldDisplay(asModal, rec, FRESH_VISIT, NOW + 1000), true);
  });

  it("dismissed as a bar does not hide the pop-up", () => {
    const rec = markDismissed(rules({ placement: "bar", dismissMode: "forever" }), undefined, NOW);
    assert.equal(isDismissed(rules({ placement: "modal", dismissMode: "forever" }), rec, FRESH_VISIT, NOW), false);
  });

  it("'once' restarts for the new placement", () => {
    const rec = markShown(rules({ placement: "bar", frequency: "once" }), undefined, NOW);
    assert.equal(isDueByFrequency(rules({ placement: "modal", frequency: "once" }), rec, FRESH_VISIT, NOW + DAY_MS), true);
  });

  it("records remember their placement", () => {
    assert.equal(markShown(asModal, undefined, NOW).placement, "modal");
    assert.equal(markDismissed(asBar, undefined, NOW).placement, "bar");
  });
});

describe("shouldDisplay", () => {
  it("dismissal wins over frequency", () => {
    const r = rules({ frequency: "every_visit" });
    assert.equal(shouldDisplay(r, markDismissed(r, undefined, NOW), FRESH_VISIT, NOW + 1), false);
  });

  it("shows when neither rule blocks it", () => {
    assert.equal(shouldDisplay(rules(), undefined, FRESH_VISIT, NOW), true);
  });
});

describe("pickVisible", () => {
  const list = [
    rules({ id: "m1", placement: "modal" }),
    rules({ id: "b1" }),
    rules({ id: "m2", placement: "modal" }),
    rules({ id: "b2" }),
    rules({ id: "b3" }),
    rules({ id: "b4" }),
  ];

  it("keeps API (priority) order, caps bars, takes the first modal", () => {
    const { bars, modal } = pickVisible(list, () => true, 3);
    assert.deepEqual(bars.map((b) => b.id), ["b1", "b2", "b3"]);
    assert.equal(modal.id, "m1");
  });

  it("skips hidden ones and falls through to the next", () => {
    const { bars, modal } = pickVisible(list, (a) => a.id !== "b1" && a.id !== "m1", 3);
    assert.deepEqual(bars.map((b) => b.id), ["b2", "b3", "b4"]);
    assert.equal(modal.id, "m2");
  });

  it("nothing visible → nothing", () => {
    assert.deepEqual(pickVisible(list, () => false), { bars: [], modal: null });
  });
});

describe("pruneRecords", () => {
  it("drops old records of announcements no longer served, keeps the rest", () => {
    const records = {
      live: { rev: 1, touchedAt: NOW - 400 * DAY_MS },
      recent: { rev: 1, touchedAt: NOW - DAY_MS },
      stale: { rev: 1, touchedAt: NOW - 100 * DAY_MS },
      junk: null,
    };
    assert.deepEqual(Object.keys(pruneRecords(records, new Set(["live"]), NOW)).sort(), ["live", "recent"]);
  });
});

describe("personalize", () => {
  it("uses the first name, or 'there'", () => {
    assert.equal(personalize("Hi {{name}}!", "Asha Rao"), "Hi Asha!");
    assert.equal(personalize("Hi {{ NAME }}!", null), "Hi there!");
    assert.equal(personalize("Hi {{name}}, {{name}}", "  "), "Hi there, there");
    assert.equal(personalize("No token", "Asha"), "No token");
  });

  it("turns a generated handle into a name, never showing digits or separators", () => {
    assert.equal(personalize("Hi {{name}}", "rahul-1715234234234"), "Hi Rahul");
    assert.equal(greetingName("priya.sharma99"), "Priya");
    assert.equal(greetingName("ankit_dev"), "Ankit");
    assert.equal(greetingName("sneha2024"), "Sneha");
    assert.equal(greetingName("राहुल-123"), "राहुल");
  });

  it("falls back to 'there' when no name can be read", () => {
    for (const handle of ["9876543210", "x1", "_abc", "", null, undefined]) {
      assert.equal(personalize("Hi {{name}}", handle), "Hi there", String(handle));
    }
  });

  it("caps the name at 20 letters", () => {
    assert.equal(greetingName("a".repeat(40)), "A" + "a".repeat(19));
  });
});

describe("formatCountdown", () => {
  const end = new Date(NOW + 2 * DAY_MS + 4 * 3600_000 + 5 * 60_000).toISOString();
  it("formats by magnitude", () => {
    assert.equal(formatCountdown(end, NOW), "2d 4h");
    assert.equal(formatCountdown(new Date(NOW + 3 * 3600_000 + 12 * 60_000).toISOString(), NOW), "3h 12m");
    assert.equal(formatCountdown(new Date(NOW + 4 * 60_000 + 9_000).toISOString(), NOW), "4m 09s");
  });
  it("null when ended, missing or invalid", () => {
    assert.equal(formatCountdown(new Date(NOW).toISOString(), NOW), null);
    assert.equal(formatCountdown(null, NOW), null);
    assert.equal(formatCountdown("soon", NOW), null);
  });
});

describe("personalize caps long names", () => {
  it("uses at most 20 characters of the first name", () => {
    assert.equal(personalize("Hi {{name}}", "A".repeat(50) + " B"), "Hi " + "A".repeat(20));
  });
});
