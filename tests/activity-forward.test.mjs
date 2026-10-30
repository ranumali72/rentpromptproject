// Unit tests for buildForwardHeaders: the trusted client-context headers the Next auth routes send to the backend.
// Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildForwardHeaders } from "../lib/activityForward.ts";

const SID = "s_123e4567-e89b-42d3-a456-426614174000";
const AID = "0123456789abcdef0123456789abcdef";
const req = (headers = {}, cookies = {}) => ({ headers, cookies });

describe("buildForwardHeaders", () => {
  it("forwards the browser's network and visit context", () => {
    const h = buildForwardHeaders(
      req(
        { "cf-connecting-ip": "203.0.113.9", "user-agent": "Mozilla/5.0 (X11; Linux)", "cf-ipcountry": "in" },
        { rp_sid: SID, rp_aid: AID },
      ),
      "oauth",
    );
    assert.deepEqual(h, {
      "x-rp-auth-flow": "oauth",
      "x-rp-client-ip": "203.0.113.9",
      "x-rp-client-ua": "Mozilla/5.0 (X11; Linux)",
      "x-rp-client-country": "IN",
      "x-rp-sid": SID,
      "x-rp-aid": AID,
    });
  });

  it("takes the first x-forwarded-for hop and drops anything that is not an IP", () => {
    assert.equal(buildForwardHeaders(req({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" }), "form")["x-rp-client-ip"], "198.51.100.7");
    assert.equal("x-rp-client-ip" in buildForwardHeaders(req({ "x-forwarded-for": "not-an-ip" }), "form"), false);
    assert.equal("x-rp-client-ip" in buildForwardHeaders(req({}), "form"), false);
  });

  it("drops malformed cookies, countries and header-injection attempts", () => {
    const h = buildForwardHeaders(
      req({ "user-agent": "evil\r\nx-internal-secret: 1", "cf-ipcountry": "XXX" }, { rp_sid: "nope", rp_aid: "NOT-HEX" }),
      "one_tap",
    );
    assert.equal(h["x-rp-client-ua"], "evilx-internal-secret: 1");
    for (const k of ["x-rp-client-country", "x-rp-sid", "x-rp-aid"]) assert.equal(k in h, false);
  });

  it("forwards city and state percent-encoded, only with a valid country", () => {
    const h = buildForwardHeaders(req({ "cf-ipcountry": "IN", "cf-ipcity": "Navi Mumbai", "cf-region": "Maharashtra" }), "form");
    assert.equal(h["x-rp-client-city"], "Navi%20Mumbai");
    assert.equal(h["x-rp-client-region"], "Maharashtra");
    const crlf = buildForwardHeaders(req({ "cf-ipcountry": "IN", "cf-ipcity": "Pune\r\nx-internal-secret: 1" }), "form");
    assert.ok(!/[\r\n]/.test(crlf["x-rp-client-city"]));
    assert.equal("x-rp-client-city" in buildForwardHeaders(req({ "cf-ipcity": "Pune" }), "form"), false);
  });

  it("caps the user agent length", () => {
    assert.equal(buildForwardHeaders(req({ "user-agent": "a".repeat(1000) }), "form")["x-rp-client-ua"].length, 300);
  });

  it("adds the internal secret only when asked", () => {
    process.env.INTERNAL_API_SECRET = "s3cret";
    assert.equal("x-internal-secret" in buildForwardHeaders(req(), "form"), false);
    assert.equal(buildForwardHeaders(req(), "form", { internal: true })["x-internal-secret"], "s3cret");
  });
});
