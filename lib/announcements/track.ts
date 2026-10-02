import { getConsent } from "@/lib/consent/store";
import { deviceClass, visitorIdFor } from "./visitor";

/**
 * Announcement analytics from the browser → POST /api/announcements/events.
 *
 * Cheap for the visitor: events are queued and sent in one small request a couple of seconds
 * later (or immediately when the tab is hidden/closed), with `keepalive` so a click that
 * navigates away still gets counted. Nothing is awaited and every failure is swallowed — a
 * tracking problem can never affect the page.
 *
 * Who is counted (lib/announcements/visitor.ts): a signed-in visitor is identified by the
 * session cookie sent with the batch; a signed-out one by a random id that is persistent after
 * analytics consent and replaced every UTC day without it. The backend stores only an HMAC.
 */

export type AnnouncementEventType = "impression" | "dismiss" | "primary_click" | "secondary_click" | "coupon_copy";

type QueuedEvent = { id: string; revision: number; type: AnnouncementEventType };

const API_BASE = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? "";
const ENDPOINT = `${API_BASE}/api/announcements/events`;
const FLUSH_DELAY_MS = 2000;
/** Must match MAX_EVENTS_PER_BATCH on the backend. */
const MAX_BATCH = 20;

let queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

function randomId(): string {
  try {
    return crypto.randomUUID().replace(/-/g, "");
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.slice(0, 32);
  }
}

function localStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function hasAnalyticsConsent(): boolean {
  try {
    return getConsent().analytics === true;
  } catch {
    return false;
  }
}

function send(events: QueuedEvent[]): void {
  if (!events.length) return;
  try {
    const visitor = visitorIdFor(localStore(), hasAnalyticsConsent(), new Date().toISOString().slice(0, 10), randomId);
    void fetch(ENDPOINT, {
      method: "POST",
      // text/plain keeps this a CORS "simple" request: no OPTIONS preflight round trip before
      // each batch (and keepalive requests that need a preflight are unreliable across
      // browsers). The body is still JSON; the backend parses the raw text itself.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({
        visitorId: visitor.id,
        idScope: visitor.scope,
        device: deviceClass(navigator.userAgent, navigator.maxTouchPoints ?? 0),
        events,
      }),
      // The session cookie identifies a signed-in visitor as one person on every device. The
      // page never waits for this request, so the server's session lookup costs it nothing.
      credentials: "include",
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
  if (queue.some((e) => e.id === announcement.id && e.revision === announcement.revision && e.type === type)) return;
  queue.push({ id: announcement.id, revision: announcement.revision, type });
  // A click usually navigates: send at once rather than risk losing it.
  if (type !== "impression" || queue.length >= MAX_BATCH) {
    flushAnnouncementEvents();
    return;
  }
  if (!timer) timer = setTimeout(flushAnnouncementEvents, FLUSH_DELAY_MS);
}
