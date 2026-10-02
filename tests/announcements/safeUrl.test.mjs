// Unit tests for lib/announcements/safeUrl.ts — the render-time CTA link check.
// Same cases as payload-backend tests/unit/announcements/ctaUrl.spec.ts: the two must agree.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { safeHref } from "../../lib/announcements/safeUrl.ts";

describe("safeHref", () => {
  for (const url of [
    "/pricing",
    "/blog/new-models?ref=banner#top",
    "/",
    "https://rentprompts.com/offers",
    "mailto:support@rentprompts.com",
    "tel:+911234567890",
  ]) {
    it(`allows ${url}`, () => assert.equal(safeHref(url), url));
  }

  for (const url of [
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "  javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\u0001javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "http://rentprompts.com",
    "//evil.com",
    "/\\evil.com",
    "https://rentprompts.com@evil.com",
    "pricing",
    "",
    "/a b",
  ]) {
    it(`rejects ${JSON.stringify(url)}`, () => assert.equal(safeHref(url), null));
  }

  it("rejects non-strings and over-long links", () => {
    assert.equal(safeHref(undefined), null);
    assert.equal(safeHref({ href: "/x" }), null);
    assert.equal(safeHref("/" + "a".repeat(2048)), null);
  });
});

