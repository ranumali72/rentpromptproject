"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Info, Mail, MailPlus, RefreshCw } from "lucide-react";
import { useAnalyticsFilter, windowText } from "@/app/hooks/use-analytics";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmailCampaignReport } from "@/components/dashboard/email-campaigns/hooks";
import { errorMessage, type CampaignAnalytics } from "@/components/dashboard/email-campaigns/api";
import { EmailTrendChart, ExportCsvButton, FunnelStats, InAppLine, NotSentBreakdown, Notice, Panel, ReputationRow } from "@/components/dashboard/email-campaigns/ui";
import { MANAGE_HREF, campaignsToCsv, formatCompact, reportWindow, type CampaignRowData } from "@/components/dashboard/email-campaigns/lib/display";
import { cn } from "@/lib/utils";
import { EmailCampaignDrawer, EmailCampaignTable } from "./EmailCampaignTable";

/**
 * Admin analytics, Email Campaigns. The window is the page's shared filter (range / from / to); email numbers are
 * bucketed in UTC days, which the window text says. Management (create, launch, settings) stays at /dashboard/email-campaigns.
 */

function LoadingState() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading email campaign analytics">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-32" />
      <Skeleton className="h-80" />
    </div>
  );
}

function EmptyState() {
  return (
    <Panel title="Nothing to show">
      <div className="flex flex-col items-center gap-4 px-4 py-8 text-center">
        <div className="rounded-full bg-secondary p-3">
          <Mail className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <p className="text-sm text-muted-foreground">No campaign emails were sent in this period.</p>
        <Button asChild size="sm">
          <Link href={MANAGE_HREF}>
            <MailPlus className="mr-2 h-4 w-4" aria-hidden="true" /> New campaign
          </Link>
        </Button>
      </div>
    </Panel>
  );
}

function Report({ data, period, onOpen }: { data: CampaignAnalytics; period: string; onOpen: (r: CampaignRowData) => void }) {
  const t = data.totals;
  return (
    <div className="space-y-6">
      <FunnelStats
        counts={t}
        rates={data.rates}
        previous={data.previous}
        sentLabel="Emails sent"
        sentSub={`from ${formatCompact(t.campaigns)} ${t.campaigns === 1 ? "campaign" : "campaigns"}`}
      />
      <ReputationRow counts={t} rates={data.rates} previous={data.previous} />
      <InAppLine created={t.inAppCreated} readRate={data.rates.inAppReadRate} />

      <Panel title="Activity by day" description="Counted on the day each email was sent (UTC).">
        <EmailTrendChart trend={data.trend} />
      </Panel>

      <Panel title="Campaigns" description={`Results per campaign for ${period}. Click a row for its details.`}>
        <EmailCampaignTable rows={data.campaigns} totalCampaigns={t.campaigns} onOpen={onOpen} />
      </Panel>

      {t.queued + t.skipped + t.failed > 0 ? (
        <Panel title="Not sent" description="People these campaigns did not email, and why. All-time counts for these campaigns.">
          <NotSentBreakdown queued={t.queued} skipped={t.skipped} failed={t.failed} reasons={data.topSkipReasons} />
        </Panel>
      ) : null}

      <details className="rounded-lg border p-4 text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" /> About these numbers
        </summary>
        <ul className="mt-4 list-disc space-y-2 pl-4 text-muted-foreground">
          <li className="break-words">{data.notes.window}</li>
          <li className="break-words">{data.notes.opens}</li>
          <li className="break-words">Open, click, spam and unsubscribe rates use delivered emails; delivery and bounce rates use sent emails.</li>
          {data.previous ? (
            <li className="break-words">
              Changes compare with the same number of days just before this period. Older sends have had longer to collect opens and clicks, so the newest days can look
              slightly lower.
            </li>
          ) : null}
          <li className="break-words">For every email the platform sends (account emails and per-message status), open System Health, Delivery.</li>
        </ul>
      </details>
      {data.truncated ? (
        <p className="text-xs text-muted-foreground">
          More than 1,000 campaigns sent in this period: totals cover the newest 1,000. Pick a shorter range for exact numbers.
        </p>
      ) : null}
    </div>
  );
}

/** Range and time zone come from the shared control on the page; this view only reads them. */
export function EmailCampaignAnalyticsView() {
  const filter = useAnalyticsFilter();
  const q = useEmailCampaignReport();
  const [open, setOpen] = useState<CampaignRowData | null>(null);

  const data = q.data;
  const isEmpty = !!data && data.totals.sent === 0 && data.totals.inAppCreated === 0 && data.totals.queued === 0;
  const period = windowText(filter, reportWindow(filter.range, data?.filters), { zone: false });

  return (
    <div className="min-w-0 space-y-6 whitespace-normal">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-60 space-y-1">
          <h2 className="flex min-w-0 items-center gap-2 text-base font-semibold">
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="truncate">Campaign performance</span>
          </h2>
          <p className="line-clamp-2 text-sm text-muted-foreground" suppressHydrationWarning>
            Campaign emails sent in {period}
            {data ? `, updated ${new Date(data.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" className="h-10 gap-2" onClick={() => q.refetch()} disabled={q.isFetching} aria-label="Refresh">
            <RefreshCw className={q.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" /> Refresh
          </Button>
          <Button asChild className="h-10 gap-2">
            <Link href={MANAGE_HREF}>
              Manage campaigns <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      {q.isLoading ? (
        <LoadingState />
      ) : q.isError && !data ? (
        <Notice tone="error" onRetry={() => q.refetch()}>
          {errorMessage(q.error, "Could not load email campaign analytics.")}
        </Notice>
      ) : data ? (
        <div className={cn("space-y-6", q.isFetching && "opacity-70 transition-opacity")} aria-busy={q.isFetching}>
          {q.isError ? <Notice tone="warn">Could not refresh just now. Showing the last numbers we loaded.</Notice> : null}
          {isEmpty ? <EmptyState /> : <Report data={data} period={period} onOpen={setOpen} />}
        </div>
      ) : null}

      <EmailCampaignDrawer row={open} onClose={() => setOpen(null)} />
    </div>
  );
}

/** Toolbar button: the per-campaign table for the selected window, as CSV. */
export function EmailCampaignExportButton() {
  const { data } = useEmailCampaignReport();
  const rows = data?.campaigns ?? [];
  return <ExportCsvButton name="email_campaigns" disabled={!rows.length} csv={() => campaignsToCsv(rows)} />;
}
