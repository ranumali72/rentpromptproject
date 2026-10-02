/**
 * Client-side display rules: whether a visitor who has seen or closed an announcement should
 * see it again. Pure functions of (announcement, stored record, session flags, now) — storage
 * lives in ./storage.ts — so every rule is unit-tested in tests/announcements/display.test.mjs.
 *
 * Kept free of imports (types are declared locally) so that test can load it with plain
 * `node --test` and no build step.
 *
 * Vocabulary:
 *   visit   = one browser-tab session (sessionStorage). Navigating around the site is one visit.
 *   record  = what localStorage remembers per announcement, keyed by id and tied to its
 *             revision AND placement: an admin "Show again" bumps the revision, and switching
 *             an announcement between top bar and pop-up is a new presentation — either way
 *             every old record (shown, dismissed) stops counting.
 *
 * Rules, in order:
 *   1. Closed → hidden for the configured time: this visit ("session"), N days, or forever.
 *   2. Otherwise the frequency decides whether it comes back on a new visit:
 *        every_visit  every visit                 once   only the first visit ever
 *        daily        24h after it was last shown weekly 7 days     custom  N days
 *      A bar already shown this visit stays up while the visitor moves between pages.
 *   3. A modal pops up at most once per visit, whatever the frequency — re-opening a dialog
 *      on every navigation would make the site unusable.
 */

export type DisplayRules = {
  id: string;
  revision: number;
  placement: "bar" | "modal";
  dismissible: boolean;
  dismissMode: "session" | "days" | "forever";
  dismissDurationDays: number | null;
  frequency: "every_visit" | "once" | "daily" | "weekly" | "custom";
  frequencyDays: number | null;
};

export type SeenRecord = {
  rev: number;
  /** Placement the record was made for; a record for the bar never governs the pop-up. */
  placement?: "bar" | "modal";
  /** Epoch ms of the first showing in the most recent visit. */
  lastShownAt?: number;
  /** Number of visits it was shown in. */
  visits?: number;
  /** Epoch ms until which it stays closed. */
  dismissedUntil?: number;
  dismissedForever?: boolean;
  /** Epoch ms of the last write, for pruning. */
  touchedAt?: number;
};

export type SessionFlags = {
  /** Already shown during this visit. */
  shownThisVisit: boolean;
  /** Closed during this visit (covers dismissMode "session"). */
  dismissedThisVisit: boolean;
};

export const DAY_MS = 24 * 60 * 60 * 1000;

/** A record from an older revision, or made while it had a different placement, no longer applies. */
export function currentRecord(
  rules: Pick<DisplayRules, "revision" | "placement">,
  record: SeenRecord | undefined,
): SeenRecord | undefined {
  return record && record.rev === rules.revision && record.placement === rules.placement ? record : undefined;
}

export function frequencyIntervalMs(rules: DisplayRules): number | null {
  switch (rules.frequency) {
    case "daily":
      return DAY_MS;
    case "weekly":
      return 7 * DAY_MS;
    case "custom":
      return Math.max(1, rules.frequencyDays ?? 1) * DAY_MS;
    default:
      return null;
  }
}

export function isDismissed(rules: DisplayRules, record: SeenRecord | undefined, session: SessionFlags, now: number): boolean {
  if (!rules.dismissible) return false;
  if (session.dismissedThisVisit) return true;
  const rec = currentRecord(rules, record);
  if (!rec) return false;
  if (rec.dismissedForever) return true;
  return typeof rec.dismissedUntil === "number" && now < rec.dismissedUntil;
}

export function isDueByFrequency(rules: DisplayRules, record: SeenRecord | undefined, session: SessionFlags, now: number): boolean {
  if (session.shownThisVisit) return rules.placement === "bar";
  const rec = currentRecord(rules, record);
  if (!rec || !rec.lastShownAt) return true;
  if (rules.frequency === "every_visit") return true;
  if (rules.frequency === "once") return false;
  const interval = frequencyIntervalMs(rules);
  return interval === null || now - rec.lastShownAt >= interval;
}

export function shouldDisplay(rules: DisplayRules, record: SeenRecord | undefined, session: SessionFlags, now: number): boolean {
  return !isDismissed(rules, record, session, now) && isDueByFrequency(rules, record, session, now);
}

/** Record the first showing in a visit. Call once per visit (not on every page). */
export function markShown(rules: DisplayRules, record: SeenRecord | undefined, now: number): SeenRecord {
  const rec = currentRecord(rules, record) ?? { rev: rules.revision };
  return { ...rec, rev: rules.revision, placement: rules.placement, lastShownAt: now, visits: (rec.visits ?? 0) + 1, touchedAt: now };
}

/** Record a close. "session" closes are kept in sessionStorage only, so nothing changes here. */
export function markDismissed(rules: DisplayRules, record: SeenRecord | undefined, now: number): SeenRecord {
  const rec = currentRecord(rules, record) ?? { rev: rules.revision };
  const next: SeenRecord = { ...rec, rev: rules.revision, placement: rules.placement, touchedAt: now };
  if (rules.dismissMode === "forever") next.dismissedForever = true;
  if (rules.dismissMode === "days") next.dismissedUntil = now + Math.max(1, rules.dismissDurationDays ?? 1) * DAY_MS;
  return next;
}

/**
 * Drop records for announcements no longer being served that have not been touched in
 * `maxAgeMs`, so localStorage does not grow forever. A still-served announcement keeps its
 * record however old.
 */
export function pruneRecords(
  records: Record<string, SeenRecord>,
  liveIds: Set<string>,
  now: number,
  maxAgeMs = 90 * DAY_MS,
): Record<string, SeenRecord> {
  const out: Record<string, SeenRecord> = {};
  for (const [id, rec] of Object.entries(records)) {
    if (!rec || typeof rec !== "object") continue;
    if (liveIds.has(id) || now - (rec.touchedAt ?? 0) < maxAgeMs) out[id] = rec;
  }
  return out;
}

/** Choose what to render: up to `maxBars` bars and at most one modal, keeping API order (priority). */
export function pickVisible<T extends DisplayRules>(
  announcements: T[],
  isVisible: (a: T) => boolean,
  maxBars = 3,
): { bars: T[]; modal: T | null } {
  const bars: T[] = [];
  let modal: T | null = null;
  for (const a of announcements) {
    if (!isVisible(a)) continue;
    if (a.placement === "bar" && bars.length < maxBars) bars.push(a);
    else if (a.placement === "modal" && !modal) modal = a;
  }
  return { bars, modal };
}

// A letter, then letters or combining marks (the vowel signs in "राहुल"). Built with the
// constructor because tsconfig's ES5 target rejects a `u` flag on a regex literal.
const LEADING_WORD = new RegExp("^\\p{L}[\\p{L}\\p{M}]*", "u");

/**
 * A greeting name from the account's user_name, which is a unique handle rather than a real
 * name — often generated, like "rahul-1715234234234" or "priya.sharma99". Takes the leading
 * run of letters ("rahul", "priya"), capitalised; anything without one (a phone number, "x1")
 * gives null. Capped so a long name cannot stretch the one-line bar.
 */
export function greetingName(userName: string | null | undefined): string | null {
  const word = (userName ?? "").trim().match(LEADING_WORD)?.[0] ?? "";
  const letters = Array.from(word).slice(0, 20);
  if (letters.length < 2) return null;
  return letters[0].toLocaleUpperCase() + letters.slice(1).join("");
}

/** "{{name}}" → the viewer's first name, or "there" when unknown. */
export function personalize(text: string, userName: string | null | undefined): string {
  return text.replace(/\{\{\s*name\s*\}\}/gi, greetingName(userName) ?? "there");
}

/** "2d 4h", "3h 12m", "4m 09s"; null once the end has passed. */
export function formatCountdown(endAt: string | null, now: number): string | null {
  if (!endAt) return null;
  const end = Date.parse(endAt);
  if (!Number.isFinite(end)) return null;
  const ms = end - now;
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}
