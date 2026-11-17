import { isIP } from "node:net";
import type { NextApiRequest } from "next";

/**
 * Next API auth routes call the backend server-to-server, so the backend would otherwise record every sign-in and
 * sign-up from this server's IP and user agent, without the visitor's cookies. These headers carry what the browser
 * sent; the backend honours them only on requests that also carry `x-internal-secret` (isTrustedInternalRequest), and
 * re-validates every value. The visitor's analytics id (rp_aid) and session (rp_sid) ride along so a sign-in can be
 * tied to the visit that preceded it. Nothing here is ever returned to the browser.
 */

export type AuthFlow = "form" | "oauth" | "one_tap";

const SID_RE = /^s_[0-9a-f-]{36}$/;
const AID_RE = /^[a-f0-9]{32}$/;
const COUNTRY_RE = /^[A-Za-z]{2}$/;
const MAX_UA_LENGTH = 300;

const firstHeader = (req: NextApiRequest, name: string): string | undefined => {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
};

/** Printable ASCII only: a header value must never be able to carry a line break. */
const printable = (value: string): string => value.replace(/[^\x20-\x7e]/g, "").trim();

/**
 * Headers to merge into a backend request made on behalf of `req`. Pass `internal: true` where the call does not
 * already send `x-internal-secret` itself (oauth-complete, logout).
 */
export function buildForwardHeaders(
  req: NextApiRequest,
  flow: AuthFlow,
  opts: { internal?: boolean } = {},
): Record<string, string> {
  const headers: Record<string, string> = { "x-rp-auth-flow": flow };

  // Same precedence as getClientIp (lib/ipRateLimit.ts), which cannot be imported here without breaking the node test runner.
  const ip =
    firstHeader(req, "cf-connecting-ip") ||
    firstHeader(req, "x-real-ip") ||
    (firstHeader(req, "x-forwarded-for") ?? "").split(",")[0].trim();
  if (isIP(ip)) headers["x-rp-client-ip"] = ip;

  const ua = printable(firstHeader(req, "user-agent") ?? "").slice(0, MAX_UA_LENGTH);
  if (ua) headers["x-rp-client-ua"] = ua;

  const country = firstHeader(req, "cf-ipcountry") ?? "";
  if (COUNTRY_RE.test(country)) {
    headers["x-rp-client-country"] = country.toUpperCase();
    // City / state from Cloudflare's visitor-location headers, percent-encoded so a non-ASCII name stays a valid
    // header value (the backend decodes and re-validates them).
    for (const [from, to] of [["cf-ipcity", "x-rp-client-city"], ["cf-region", "x-rp-client-region"]] as const) {
      const place = (firstHeader(req, from) ?? "").trim();
      if (place && place.length <= 60) headers[to] = encodeURIComponent(place);
    }
  }

  const sid = req.cookies?.rp_sid;
  if (sid && SID_RE.test(sid)) headers["x-rp-sid"] = sid;
  const aid = req.cookies?.rp_aid;
  if (aid && AID_RE.test(aid)) headers["x-rp-aid"] = aid;

  if (opts.internal) headers["x-internal-secret"] = process.env.INTERNAL_API_SECRET || "";
  return headers;
}
