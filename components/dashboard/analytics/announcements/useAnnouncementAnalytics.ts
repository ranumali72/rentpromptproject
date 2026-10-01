"use client";

import { useQuery } from "@tanstack/react-query";

/**
 * GET /api/announcements/analytics (payload-backend
 * src/endpoints/announcements/announcementAnalytics.ts). Admin-only; the backend caches each
 * (range, id) report for 60s, so this polls no faster than that.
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
  /** The UTC days every number covers, both inclusive (from null = since the first record). */
  window: { from: string | null; to: string };
  generatedAt: string;
  totals: AnnouncementMetrics & { announcements: number; live: number };
  trend: AnnouncementTrendPoint[];
  announcements: AnnouncementRow[];
};

/** A custom window is written "YYYY-MM-DD..YYYY-MM-DD" (UTC days, inclusive) — the backend's own label for it. */
export const CUSTOM_RANGE = /^(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})$/;

/** `range` is a preset (24h, 7d, 30d, 90d, all) or a custom "from..to" window. */
async function fetchReport(range: string, id?: string): Promise<AnnouncementReport> {
  const custom = CUSTOM_RANGE.exec(range);
  const params = new URLSearchParams(custom ? { from: custom[1], to: custom[2] } : { range });
  if (id) params.set("id", id);
  const res = await fetch(`${BACKEND_URL}/api/announcements/analytics?${params}`, { credentials: "include" });
  if (!res.ok) {
    throw new Error(
      res.status === 401 ? "Your session has expired. Sign in again." : res.status === 403 ? "Admin access required." : res.status === 400 ? "That date range is not valid." : "Could not load announcement analytics.",
    );
  }
  return res.json();
}

export function useAnnouncementAnalytics(range: string, id?: string, enabled = true) {
  return useQuery({
    queryKey: ["admin", "announcement-analytics", range, id ?? "all"],
    queryFn: () => fetchReport(range, id),
    enabled,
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
