"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Eye, Megaphone, MousePointerClick, UserCheck, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { KpiTile, KpiTileSkeleton } from "../health/KpiTile";
import { Badge } from "@/components/ui/badge";
import { windowParams, useAnalyticsFilter } from "@/app/hooks/use-analytics";
import { announcementWindowText, fmt, fmtPct, STATUS_BADGE, useAnnouncementAnalytics } from "./useAnnouncementAnalytics";

/** Admin dashboard summary of site announcements — links to the full Announcements tab. */
export function AnnouncementStatsCard() {
  const filter = useAnalyticsFilter();
  const { data, isLoading, error, isPlaceholderData } = useAnnouncementAnalytics();
  const query = new URLSearchParams(windowParams(filter)).toString();

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <Skeleton className="mb-4 h-5 w-48" />
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <KpiTileSkeleton key={i} />
          ))}
        </div>
        <Skeleton className="h-24 rounded-lg" />
      </div>
    );
  }

  const totals = data?.totals;
  const tiles = [
    { label: "Views", value: fmt(totals?.impressions ?? 0), icon: Eye, color: "bg-blue-500/10 text-blue-500" },
    { label: "Unique reach", value: fmt(totals?.uniqueViewers ?? 0), icon: UserCheck, color: "bg-emerald-500/10 text-emerald-500" },
    { label: `Clicks · ${fmtPct(totals?.ctr ?? 0)} CTR`, value: fmt(totals?.clicks ?? 0), icon: MousePointerClick, color: "bg-violet-500/10 text-violet-500" },
    { label: `Dismissed · ${fmtPct(totals?.dismissRate ?? 0)}`, value: fmt(totals?.dismissals ?? 0), icon: XCircle, color: "bg-red-500/10 text-red-500" },
  ];
  const top = (data?.announcements ?? []).slice(0, 5);
  const maxViews = Math.max(...top.map((a) => a.impressions), 1);

  return (
    <div className="min-w-0 rounded-xl border bg-card p-3 shadow-sm sm:p-6" data-testid="announcement-stats-card">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Megaphone className="h-4 w-4 text-primary" />
          Site Announcements
        </h3>
        {totals && (
          <span className="text-xs text-muted-foreground">
            {totals.live} live · {totals.total ?? totals.announcements} total
          </span>
        )}
      </div>
      <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="min-w-0 text-xs text-muted-foreground">Top bars and pop-ups: reach, clicks and dismissals · <span suppressHydrationWarning>{announcementWindowText(filter, data?.window, { zone: false })}</span></p>
        <Link
          href={`/dashboard/analytics/admin/view/announcements?${query}`}
          className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-muted-foreground hover:text-primary"
        >
          See Details <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {error ? (
        <p className="py-4 text-center text-sm text-muted-foreground">{(error as Error).message}</p>
      ) : (
        <>
          <div className={`mb-5 grid grid-cols-2 gap-3 transition-opacity sm:grid-cols-4 ${isPlaceholderData ? "opacity-60" : ""}`}>
            {tiles.map((t) => (
              <KpiTile key={t.label} label={t.label} value={t.value} icon={t.icon} color={t.color} />
            ))}
          </div>

          {top.length > 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Most seen</p>
              {top.map((a) => (
                <div key={a.id}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <Badge variant={STATUS_BADGE[a.status]} className="shrink-0 px-1.5 py-0 text-[10px] capitalize">
                        {a.status}
                      </Badge>
                      <span className="truncate">{a.title}</span>
                    </span>
                    <span className="shrink-0 font-semibold">
                      {fmt(a.impressions)} <span className="font-normal text-muted-foreground">· {fmtPct(a.ctr)} CTR</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(a.impressions / maxViews) * 100}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full bg-primary/60"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">No announcements yet.</div>
          )}
        </>
      )}
    </div>
  );
}
