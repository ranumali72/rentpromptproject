/**
 * Frontend twin of payload-backend `src/lib/announcements/ctaUrl.ts` — same allow-list, same
 * rejections. The backend already refuses unsafe links on save and strips them from the API
 * response; this check runs again right before an href is rendered, so a compromised or
 * misbehaving API still can never put a `javascript:` link on the page.
 *
 * Allowed: a site path ("/pricing"), https://, mailto:, tel:. Everything else returns null.
 *
 * Kept free of imports so tests/announcements/*.test.mjs can load it with plain `node --test`.
 */

const ALLOWED_SCHEMES = new Set(["https:", "mailto:", "tel:"]);
const MAX_URL_LENGTH = 2048;

export function safeHref(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const url = raw.trim();
  if (!url || url.length > MAX_URL_LENGTH) return null;
  // Control characters and whitespace: browsers drop tab/CR/LF inside URLs, turning
  // "java\tscript:" into a live javascript: link.
  if (/[\u0000-\u001F\u007F\s]/.test(url)) return null;
  // Browsers read "\" as "/" in URLs, so "/\evil.com" is protocol-relative.
  if (url.includes("\\")) return null;

  if (url.startsWith("/")) return url.startsWith("//") ? null : url;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!ALLOWED_SCHEMES.has(parsed.protocol)) return null;
  if (parsed.protocol === "https:" && (!parsed.hostname || parsed.username || parsed.password)) return null;
  return url;
}

