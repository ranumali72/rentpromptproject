"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { formatDay, useWindowParams, windowText, type AnalyticsFilter } from "@/app/hooks/use-analytics";

/**
 * GET /api/announcements/analytics (payload-backend
 * src/endpoints/announcements/announcementAnalytics.ts). Admin-only; the backend caches each
 * (window, id) report for 60s, so this polls no faster than that. The window (range / from / to / tz)
 * comes from the shared analytics filter in the URL; it is part of the query key.
 */

export const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001";

export type AnnouncementMetrics = {
  impressions: number;
  uniqueViewers: number;
  impressionsSignedIn: number;
  impressionsGuest: number;
  impressionsMobile: number;
  impressionsTablet: number;
  impressionsDesktop: number;
  /** Views from recognised people (signed in, or accepted analytics cookies). */
  impressionsIdentified: number;
  dismissals: number;
  primaryClicks: number;
  secondaryClicks: number;
  couponCopies: number;
  clicks: number;
  uniqueDismissers: number;
  /** People whose first click / coupon copy was in the range (whenever they were first reached). */
  uniqueClickers: number;
  /** People first reached in the range, and how many of them clicked: the two sides of `conversionRate` (newer backends). */
  cohortViewers?: number;
  cohortClickers?: number;
  ctr: number;
  dismissRate: number;
  conversionRate: number;
};

export type AnnouncementRow = AnnouncementMetrics & {
  id: string;
  title: string;
  status: "live" | "scheduled" | "expired" | "disabled" | "deleted";
  placement: string;
  template: string | null;
  priority: number;
  startAt: string | null;
  endAt: string | null;
};

export type AnnouncementTrendPoint = { date: string; impressions: number; uniqueViewers: number; dismissals: number; clicks: number };

export type AnnouncementReport = {
  range: string;
  /** The window every number covers: inclusive calendar days in `tz` (from null = since the first record). */
  window: {
    range?: string;
    tz?: string;
    from: string | null;
    to: string;
    bucketing?: string;
    /** 'utc-today': the 24h preset covers today's UTC day only (00:00 UTC until now), never yesterday too. */
    coverage?: string;
    label?: string;
    /** A custom range longer than `maxDays` was cut to its last `maxDays` days; `requestedFrom` is what was asked for. */
    clamped?: boolean;
    requestedFrom?: string;
    maxDays?: number;
  };
  generatedAt: string;
  /** `announcements` = with activity in the window; `total` = every announcement listed (newer backends). */
  totals: AnnouncementMetrics & { announcements: number; total?: number; live: number };
  trend: AnnouncementTrendPoint[];
  announcements: AnnouncementRow[];
};

type WindowQuery = { range: string; tz: string; from?: string; to?: string };

async function fetchReport(w: WindowQuery, id?: string): Promise<AnnouncementReport> {
  const params = new URLSearchParams(Object.entries(w).filter((e): e is [string, string] => !!e[1]));
  if (id) params.set("id", id);
  const res = await fetch(`${BACKEND_URL}/api/announcements/analytics?${params}`, { credentials: "include" });
  if (!res.ok) {
    throw new Error(
      res.status === 401 ? "Your session has expired. Sign in again." : res.status === 403 ? "Admin access required." : res.status === 400 ? "That date range is not valid." : "Could not load announcement analytics.",
    );
  }
  return res.json();
}

/** `id` narrows the report to one announcement (its own trend). Follows the shared filter. */
export function useAnnouncementAnalytics(id?: string, enabled = true) {
  const w = useWindowParams();
  return useQuery({
    queryKey: ["admin", "announcement-analytics", w, id ?? "all"],
    queryFn: () => fetchReport(w, id),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}

/** Status → the shared <Badge> variant (components/ui/badge.tsx). */
export const STATUS_BADGE: Record<AnnouncementRow["status"], "success" | "processing" | "pending" | "warning" | "failed"> = {
  live: "success",
  scheduled: "processing",
  expired: "pending",
  disabled: "warning",
  deleted: "failed",
};

/**
 * The window sentence for this report. Announcement counters are daily UTC buckets, so the 24h preset is TODAY's UTC day
 * (the backend marks it `coverage: 'utc-today'`), and a custom range longer than the report reads is cut to its last days
 * (`clamped`): both are said here instead of the generic "Last 24 hours" / requested range.
 */
export function announcementWindowText(filter: AnalyticsFilter, w: AnnouncementReport["window"] | undefined, opts: { zone?: boolean } = {}): string {
  const base = w?.coverage === "utc-today" && w.from ? `Today so far (${formatDay(w.from)}, 00:00 UTC until now) · UTC days` : windowText(filter, w, opts);
  return w?.clamped && w.requestedFrom ? `${base} · cut to the last ${w.maxDays ?? 366} days (from ${formatDay(w.requestedFrom)} was asked)` : base;
}

export const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString() : "0");
export const fmtPct = (n: number) => `${Number.isFinite(n) ? n.toFixed(1).replace(/\.0$/, "") : 0}%`;
