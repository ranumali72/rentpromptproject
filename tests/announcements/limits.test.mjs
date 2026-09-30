// Unit tests for lib/announcements/limits.ts — render-time clipping of announcement copy.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { clampAnnouncement, clip, TEXT_LIMITS } from "../../lib/announcements/limits.ts";

const base = { placement: "bar", title: "T", message: "", icon: null, couponCode: null, primaryCta: null, secondaryCta: null };
const len = (s) => [...s].length;

describe("clip", () => {
  it("ends with an ellipsis and never splits an emoji", () => {
    assert.equal(clip("abcdef", 4), "abc…");
    assert.equal(clip("abc", 4), "abc");
    assert.equal(clip("🎉🎉🎉🎉🎉", 3), "🎉🎉…");
  });
});

describe("clampAnnouncement", () => {
  it("bar: title 60, message 120 on one line, button 24", () => {
    const out = clampAnnouncement({
      ...base,
      title: "T".repeat(300),
      message: "word\n".repeat(100),
      primaryCta: { label: "L".repeat(80), url: "/x", openInNewTab: false, external: false },
      couponCode: "C".repeat(40),
    });
    assert.equal(len(out.title), TEXT_LIMITS.title.bar);
    assert.ok(out.title.endsWith("…"));
    assert.ok(len(out.message) <= TEXT_LIMITS.message.bar);
    assert.ok(!out.message.includes("\n"));
    assert.equal(len(out.primaryCta.label), TEXT_LIMITS.ctaLabel.bar);
    assert.equal(out.couponCode.length, TEXT_LIMITS.couponCode);
  });

  it("pop-up: larger limits, line breaks kept", () => {
    const out = clampAnnouncement({ ...base, placement: "modal", title: "T".repeat(200), message: "line\n".repeat(300) });
    assert.equal(len(out.title), TEXT_LIMITS.title.modal);
    assert.ok(out.message.includes("\n"));
    assert.ok(len(out.message) <= TEXT_LIMITS.message.modal);
  });

  it("leaves copy within limits untouched", () => {
    const a = { ...base, title: "Diwali sale — 50% off", message: "On every purchase" };
    const out = clampAnnouncement(a);
    assert.equal(out.title, a.title);
    assert.equal(out.message, a.message);
  });
});
