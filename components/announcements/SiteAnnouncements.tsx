"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useUser } from "@/app/context/UserContext";
import { markDismissed, markShown, pickVisible, shouldDisplay } from "@/lib/announcements/display";
import { markVisit, pruneStoredRecords, readRecords, visitFlags, writeRecord } from "@/lib/announcements/storage";
import { trackAnnouncement, type AnnouncementEventType } from "@/lib/announcements/track";
import type { ActiveAnnouncementsResponse, Announcement } from "@/lib/announcements/types";
import { clampAnnouncement } from "@/lib/announcements/limits";
import { AnnouncementBar } from "./AnnouncementBar";
import { AnnouncementModal } from "./AnnouncementModal";

/**
 * <SiteAnnouncements> — the admin-managed top bar and pop-up (Payload → Marketing →
 * Announcements). Rendered once, in LayoutWrapper, above the header.
 *
 * Data: GET /api/announcements/active?path=<current path>. The backend applies schedule,
 * page targeting, audience and priority; this component applies what only the browser knows —
 * whether this visitor already closed it, and how often it may come back (lib/announcements/
 * display.ts). Up to MAX_BARS bars (paged) and one modal per page view.
 *
 * Layout: the site header is position:fixed at the top, so the bar is fixed too and an
 * in-flow spacer of the same height pushes the page down. The height is published as the
 * CSS variable --rp-announcement-h, which the header, the sidebar and other sticky elements
 * add to their `top` offset. With no bar the variable is 0px and nothing moves.
 */

const MAX_BARS = 3;
const BAR_DWELL_MS = 7500;
const BAR_AUTO_CYCLES = 2;
const MODAL_DELAY_MS = 1200;
const OFFSET_VAR = "--rp-announcement-h";

const API_BASE = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? "";

const subscribeNever = () => () => {};

function isAnnouncement(value: unknown): value is Announcement {
  if (!value || typeof value !== "object") return false;
  const a = value as Partial<Record<keyof Announcement, unknown>>;
  return typeof a.id === "string" && typeof a.title === "string" && (a.placement === "bar" || a.placement === "modal");
}

type FetchedAnnouncements = ActiveAnnouncementsResponse & { receivedAt: number; personalized: boolean };

/**
 * `forViewer` false → the public list (no cookies; identical for everyone, edge-cached, and
 * never pays the server's per-request user lookup). true → `?viewer=1` with the session, for
 * pages where the public response says audience rules apply.
 */
async function fetchActiveAnnouncements(path: string, forViewer: boolean, signal?: AbortSignal): Promise<FetchedAnnouncements> {
  const receivedAt = Date.now();
  const empty = { announcements: [], serverTime: new Date(receivedAt).toISOString(), receivedAt, personalized: false };
  try {
    const params = new URLSearchParams({ path });
    if (forViewer) params.set("viewer", "1");
    const res = await fetch(`${API_BASE}/api/announcements/active?${params}`, {
      credentials: forViewer ? "include" : "omit",
      signal,
    });
    if (!res.ok) return empty;
    const body = await res.json();
    // clampAnnouncement: never render copy longer than the placement allows (one-line bar).
    const list = Array.isArray(body?.announcements) ? body.announcements.filter(isAnnouncement).map(clampAnnouncement) : [];
    return {
      announcements: list,
      serverTime: typeof body?.serverTime === "string" ? body.serverTime : empty.serverTime,
      receivedAt: Date.now(),
      personalized: body?.personalized === true,
    };
  } catch {
    // Announcements are never worth breaking a page over.
    return empty;
  }
}

export default function SiteAnnouncements() {
  const pathname = usePathname() || "/";
  const { user } = useUser();
  const userName = user?.user_name ?? null;

  const signedIn = Boolean(user?.id);

  const queryOptions = {
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
    // Keep the current bar up while the next page's list loads, instead of collapsing it and
    // shifting the whole page twice.
    placeholderData: keepPreviousData,
  } as const;
  const { data: publicData } = useQuery({
    queryKey: ["announcements", "active", pathname],
    queryFn: ({ signal }) => fetchActiveAnnouncements(pathname, false, signal),
    ...queryOptions,
  });
  // Only when this page has audience rules and the visitor is signed in.
  const needViewer = signedIn && publicData?.personalized === true;
  const { data: viewerData } = useQuery({
    queryKey: ["announcements", "active", pathname, "viewer", user?.id],
    queryFn: ({ signal }) => fetchActiveAnnouncements(pathname, true, signal),
    enabled: needViewer,
    ...queryOptions,
  });
  const data = needViewer ? viewerData : publicData;

  // Storage is browser-only: nothing renders until mounted, so SSR and hydration match.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);

  // The time the visible set was last worked out. Moved forward by a dismissal (storage
  // changed) and when a showing announcement reaches its end time.
  const [clock, refresh] = useReducer(() => Date.now(), 0, () => Date.now());

  const serverOffsetMs = useMemo(() => {
    const t = data ? Date.parse(data.serverTime) : NaN;
    return data && Number.isFinite(t) ? t - data.receivedAt : 0;
  }, [data]);

  const { bars, modalCandidate } = useMemo(() => {
    if (!mounted || !data) return { bars: [] as Announcement[], modalCandidate: null as Announcement | null };
    const now = Math.max(clock, data.receivedAt);
    const serverNow = now + serverOffsetMs;
    const records = readRecords();
    const { bars, modal } = pickVisible(
      data.announcements,
      (a) => {
        // The list can be up to a minute old; never show something past its end time.
        if (a.endAt && Date.parse(a.endAt) <= serverNow) return false;
        return shouldDisplay(a, records[a.id], visitFlags(a.id, a.revision, a.placement), now);
      },
      MAX_BARS,
    );
    return { bars, modalCandidate: modal };
  }, [mounted, data, serverOffsetMs, clock]);

  useEffect(() => {
    if (mounted && data) pruneStoredRecords(data.announcements.map((a) => a.id), Date.now());
  }, [mounted, data]);

  // Re-evaluate when the soonest visible announcement ends.
  useEffect(() => {
    const ends = [...bars, ...(modalCandidate ? [modalCandidate] : [])]
      .map((a) => (a.endAt ? Date.parse(a.endAt) - (Date.now() + serverOffsetMs) : Infinity))
      .filter((ms) => ms > 0 && ms < 2 ** 31 - 1);
    if (!ends.length) return;
    const t = setTimeout(refresh, Math.min(...ends) + 50);
    return () => clearTimeout(t);
  }, [bars, modalCandidate, serverOffsetMs]);

  // ── Bar ────────────────────────────────────────────────────────────────────────────────
  const [barIndex, setBarIndex] = useState(0);
  const index = bars.length ? Math.min(barIndex, bars.length - 1) : 0;
  const currentBar = bars[index] ?? null;

  // Auto-rotation: each bar shows BAR_DWELL_MS, for BAR_AUTO_CYCLES full passes, then it settles
  // on the first (highest priority) bar and stops. After that the dots / arrows still work.
  // It also stops for good once the visitor navigates by hand, and holds while the bar is hovered
  // or focused (WCAG 2.2.2), the tab is hidden, or the visitor prefers reduced motion.
  const [interacting, setInteracting] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  // Passes and hand-navigation belong to one set of bars; a different set starts afresh.
  // (Clicking the dot of the bar already showing changes no index, and must still end rotation.)
  const barSetKey = bars.map((b) => `${b.id}:${b.revision}`).join("|");
  const [rotation, setRotation] = useState({ key: barSetKey, advances: 0, manual: false });
  const { advances, manual } = rotation.key === barSetKey ? rotation : { advances: 0, manual: false };

  // The bar can unmount under the pointer (last one dismissed), so no mouseleave / blur arrives.
  if (!currentBar && interacting) setInteracting(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(motion.matches);
    const syncVisibility = () => setTabHidden(document.hidden);
    syncMotion();
    syncVisibility();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const autoRotating = bars.length > 1 && !reduceMotion && !manual && advances < bars.length * BAR_AUTO_CYCLES;

  useEffect(() => {
    if (!autoRotating || interacting || tabHidden) return;
    // Re-armed on every index change, so a pause or a manual step restarts a full dwell.
    const t = setTimeout(() => {
      setRotation({ key: barSetKey, advances: advances + 1, manual: false });
      setBarIndex((i) => (Math.min(i, bars.length - 1) + 1) % bars.length);
    }, BAR_DWELL_MS);
    return () => clearTimeout(t);
  }, [autoRotating, interacting, tabHidden, index, bars.length, barSetKey, advances]);

  const goToBar = useCallback(
    (next: number) => {
      setRotation({ key: barSetKey, advances: 0, manual: true });
      setBarIndex(next);
    },
    [barSetKey],
  );

  // Analytics: one view per announcement per page session (the backend also dedupes per day).
  const trackedViews = useRef(new Set<string>());
  const track = useCallback((a: Announcement, type: AnnouncementEventType) => trackAnnouncement(a, type), []);
  const trackView = useCallback((a: Announcement) => {
    const key = `${a.id}:${a.revision}`;
    if (trackedViews.current.has(key)) return;
    trackedViews.current.add(key);
    trackAnnouncement(a, "impression");
  }, []);

  // Record a showing once per visit (for once/daily/weekly frequencies).
  useEffect(() => {
    if (!currentBar) return;
    trackView(currentBar);
    if (visitFlags(currentBar.id, currentBar.revision, currentBar.placement).shownThisVisit) return;
    writeRecord(currentBar.id, markShown(currentBar, readRecords()[currentBar.id], Date.now()));
    markVisit(currentBar.id, currentBar.revision, currentBar.placement, "shown");
  }, [currentBar, trackView]);

  const barRef = useRef<HTMLElement | null>(null);
  const [barHeight, setBarHeight] = useState(0);

  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el) {
      setBarHeight(0);
      return;
    }
    // Exact, not rounded: at browser zoom the bar is fractional (44.8px) and rounding up left
    // a sub-pixel strip of page between the bar and the header.
    const measure = () => setBarHeight(el.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [currentBar?.id]);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty(OFFSET_VAR, `${barHeight}px`);
  }, [barHeight]);
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty(OFFSET_VAR);
    },
    [],
  );

  // After a dismissal, keep keyboard focus somewhere sensible instead of dropping it on <body>.
  const refocusAfterDismiss = useRef(false);
  useEffect(() => {
    if (!refocusAfterDismiss.current) return;
    refocusAfterDismiss.current = false;
    // Two queries, not one selector list: a list matches in document order, which would pick
    // the CTA link before the close button.
    const next =
      barRef.current?.querySelector<HTMLElement>('[data-testid="announcement-dismiss"]') ??
      barRef.current?.querySelector<HTMLElement>("button, a");
    if (next) {
      next.focus();
      return;
    }
    const main = document.querySelector<HTMLElement>("main");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  }, [bars]);

  const dismiss = useCallback((a: Announcement, reason: "dismiss" | "primary" | "secondary" = "dismiss") => {
    trackAnnouncement(a, reason === "dismiss" ? "dismiss" : reason === "primary" ? "primary_click" : "secondary_click");
    markVisit(a.id, a.revision, a.placement, "dismissed");
    if (a.dismissMode !== "session") writeRecord(a.id, markDismissed(a, readRecords()[a.id], Date.now()));
    refresh();
  }, []);

  const dismissBar = useCallback(
    (a: Announcement) => {
      refocusAfterDismiss.current = barRef.current?.contains(document.activeElement) ?? false;
      dismiss(a);
    },
    [dismiss],
  );

  // ── Modal ──────────────────────────────────────────────────────────────────────────────
  // Held in state once opened: showing it marks it "shown this visit", which would otherwise
  // make it drop out of modalCandidate and unmount mid-animation. At most one modal per page:
  // a second one queued for the same page waits for the next page view.
  const [modal, setModal] = useState<Announcement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const modalShownOnPath = useRef<string | null>(null);

  useEffect(() => {
    if (!modalCandidate || modal || modalShownOnPath.current === pathname) return;
    const candidate = modalCandidate;
    const t = setTimeout(() => {
      writeRecord(candidate.id, markShown(candidate, readRecords()[candidate.id], Date.now()));
      markVisit(candidate.id, candidate.revision, candidate.placement, "shown");
      trackView(candidate);
      modalShownOnPath.current = pathname;
      setModal(candidate);
      setModalOpen(true);
    }, MODAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [modalCandidate, modal, pathname, trackView]);

  // Following a modal's button also closes it for the configured time, but counts as a click.
  const closeModal = useCallback(
    (reason: "dismiss" | "primary" | "secondary") => {
      if (modal) dismiss(modal, reason);
      setModalOpen(false);
    },
    [modal, dismiss],
  );

  // Unmount after the close animation, so another page can show its own modal later.
  useEffect(() => {
    if (modalOpen || !modal) return;
    const t = setTimeout(() => setModal(null), 300);
    return () => clearTimeout(t);
  }, [modalOpen, modal]);

  if (!mounted) return null;

  return (
    <>
      {/* In-flow spacer: reserves the fixed bar's height so it never covers page content. */}
      <div aria-hidden className="shrink-0" style={{ height: currentBar ? barHeight : 0 }} />
      {currentBar && (
        <div
          className="fixed inset-x-0 top-0 z-[60]"
          onPointerEnter={(e) => e.pointerType === "mouse" && setInteracting(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setInteracting(false)}
          onFocus={() => setInteracting(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
          }}
        >
          <AnnouncementBar
            ref={barRef}
            bars={bars}
            index={index}
            autoRotating={autoRotating}
            onIndexChange={goToBar}
            onDismiss={dismissBar}
            onTrack={track}
            userName={userName}
            serverOffsetMs={serverOffsetMs}
          />
        </div>
      )}
      {modal && (
        <AnnouncementModal
          announcement={modal}
          open={modalOpen}
          onClose={closeModal}
          onCouponCopied={() => track(modal, "coupon_copy")}
          userName={userName}
          serverOffsetMs={serverOffsetMs}
        />
      )}
    </>
  );
}
