/**
 * Who is looking, as the browser tells the announcement analytics (lib/announcements/track.ts).
 * Kept free of imports so tests/announcements/visitor.test.mjs can load it with plain
 * `node --test`.
 *
 * The id is random — never derived from the account or the device — and the backend stores only
 * an HMAC of it. Signed-in visitors are identified by their session on the server instead.
 *
 *   analytics consent  one id kept in localStorage: the same person across days ("persistent").
 *   no consent         one id per browser per UTC day, replaced the next day ("daily"): each
 *                      visitor still counts once a day, however many tabs or pages they open,
 *                      but cannot be recognised on another day.
 */

export type IdScope = "persistent" | "daily";

type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const PERSISTENT_KEY = "rp_ann_vid";
export const DAILY_KEY = "rp_ann_vid_day";
const VALID_ID = /^[A-Za-z0-9_-]{16,64}$/;

export function visitorIdFor(
  store: KeyValueStore | null,
  analyticsConsent: boolean,
  today: string,
  newId: () => string,
): { id: string; scope: IdScope } {
  // No storage (blocked, private mode): an id for this page only, never counted as a person.
  if (!store) return { id: newId(), scope: "daily" };
  try {
    if (analyticsConsent) {
      const existing = store.getItem(PERSISTENT_KEY);
      if (existing && VALID_ID.test(existing)) return { id: existing, scope: "persistent" };
      const id = newId();
      store.setItem(PERSISTENT_KEY, id);
      return { id, scope: "persistent" };
    }
    // Consent withdrawn (or never given): no id may outlive the day.
    store.removeItem(PERSISTENT_KEY);
    const saved = JSON.parse(store.getItem(DAILY_KEY) || "null") as { day?: unknown; id?: unknown } | null;
    if (saved?.day === today && typeof saved.id === "string" && VALID_ID.test(saved.id)) {
      return { id: saved.id, scope: "daily" };
    }
    const id = newId();
    store.setItem(DAILY_KEY, JSON.stringify({ day: today, id }));
    return { id, scope: "daily" };
  } catch {
    return { id: newId(), scope: "daily" };
  }
}

export type Device = "mobile" | "tablet" | "desktop";

/** The server's user-agent rules, plus what only the browser knows: iPadOS Safari claims to be a Mac. */
export function deviceClass(userAgent: string, maxTouchPoints: number): Device {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i.test(userAgent)) return "mobile";
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return "tablet";
  return "desktop";
}
