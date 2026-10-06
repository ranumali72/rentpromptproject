"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useWindowParams } from "@/app/hooks/use-analytics";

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
  uniqueClickers: number;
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
  window: { range?: string; tz?: string; from: string | null; to: string; bucketing?: string };
  generatedAt: string;
  totals: AnnouncementMetrics & { announcements: number; live: number };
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

export const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString() : "0");
export const fmtPct = (n: number) => `${Number.isFinite(n) ? n.toFixed(1).replace(/\.0$/, "") : 0}%`;
