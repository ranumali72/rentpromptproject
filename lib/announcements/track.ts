import { getConsent } from "@/lib/consent/store";

/**
 * Announcement analytics from the browser → POST /api/announcements/events.
 *
 * Cheap for the visitor: events are queued and sent in one small request a couple of seconds
 * later (or immediately when the tab is hidden/closed), with `keepalive` so a click that
 * navigates away still gets counted. Nothing is awaited and every failure is swallowed — a
 * tracking problem can never affect the page.
 *
 * Privacy: the visitor id is a random value, never derived from the account or device, and
 * the backend stores only an HMAC of it. Visitors who have not allowed analytics cookies get
 * a per-tab id (sessionStorage) instead of a persistent one, so they are counted but cannot
 * be recognised across visits.
 */

export type AnnouncementEventType = "impression" | "dismiss" | "primary_click" | "secondary_click" | "coupon_copy";

type QueuedEvent = { id: string; revision: number; type: AnnouncementEventType };

const API_BASE = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? "";
const ENDPOINT = `${API_BASE}/api/announcements/events`;
const VISITOR_KEY = "rp_ann_vid";
const FLUSH_DELAY_MS = 2000;
/** Must match MAX_EVENTS_PER_BATCH on the backend. */
const MAX_BATCH = 20;

let queue: QueuedEvent[] = [];
let signedIn = false;

/** Whether the visitor is signed in — sent as a hint for the report's signed-in/out split. */
export function setAnnouncementViewerSignedIn(value: boolean): void {
  signedIn = value;
}
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

function randomId(): string {
  try {
    return crypto.randomUUID().replace(/-/g, "");
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.slice(0, 32);
  }
}

function visitorId(): string {
  let persistent = false;
  try {
    persistent = getConsent().analytics === true;
  } catch {
    persistent = false;
  }
  const primary = persistent ? window.localStorage : window.sessionStorage;
  try {
    const existing = primary.getItem(VISITOR_KEY);
    if (existing && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) return existing;
    const id = randomId();
    primary.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    // Storage blocked: a per-page id still lets this page's events count once each.
    return randomId();
  }
}

function send(events: QueuedEvent[]): void {
  if (!events.length) return;
  try {
    void fetch(ENDPOINT, {
      method: "POST",
      // text/plain keeps this a CORS "simple" request: no OPTIONS preflight round trip before
      // each batch (and keepalive requests that need a preflight are unreliable across
      // browsers). The body is still JSON; the backend parses the raw text itself.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ visitorId: visitorId(), signedIn, events }),
      // No cookies: the backend never needs the session here, and sending it would make every
      // batch pay the server's per-request user lookup.
      credentials: "omit",
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

export function flushAnnouncementEvents(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const pending = queue;
  queue = [];
  for (let i = 0; i < pending.length; i += MAX_BATCH) send(pending.slice(i, i + MAX_BATCH));
}

function listenForPageHide(): void {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const onHide = () => flushAnnouncementEvents();
  window.addEventListener("pagehide", onHide);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") onHide();
  });
}

export function trackAnnouncement(announcement: { id: string; revision: number }, type: AnnouncementEventType): void {
  if (typeof window === "undefined") return;
  listenForPageHide();
  if (queue.some((e) => e.id === announcement.id && e.type === type)) return;
  queue.push({ id: announcement.id, revision: announcement.revision, type });
  // A click usually navigates: send at once rather than risk losing it.
  if (type !== "impression" || queue.length >= MAX_BATCH) {
    flushAnnouncementEvents();
    return;
  }
  if (!timer) timer = setTimeout(flushAnnouncementEvents, FLUSH_DELAY_MS);
}
