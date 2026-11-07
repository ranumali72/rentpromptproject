"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, ExternalLink, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCampaignStats } from "@/components/dashboard/email-campaigns/hooks";
import { errorMessage, type CampaignDetailStats } from "@/components/dashboard/email-campaigns/api";
import {
  EmailTrendChart,
  FunnelStats,
  InAppLine,
  NotSentBreakdown,
  Notice,
  Num,
  ReputationRow,
  SortHead,
  StatusBadge,
} from "@/components/dashboard/email-campaigns/ui";
import {
  MANAGE_HREF,
  METRICS,
  filterRows,
  formatCompact,
  formatExact,
  formatPct,
  formatShortDate,
  sortRows,
  typeLabelOf,
  type CampaignRowData,
  type MetricKey,
  type SortDir,
  type SortKey,
} from "@/components/dashboard/email-campaigns/lib/display";
import { MetricInfo } from "../health/MetricInfo";

/* ---------------- Table ---------------- */

const COLUMNS: Array<{ key: SortKey; label: string; metric: MetricKey }> = [
  { key: "sent", label: METRICS.sent.label, metric: "sent" },
  { key: "deliveryRate", label: METRICS.delivered.label, metric: "delivered" },
  { key: "openRate", label: METRICS.opened.label, metric: "opened" },
  { key: "clickRate", label: METRICS.clicked.label, metric: "clicked" },
  { key: "bounceRate", label: METRICS.bounced.label, metric: "bounced" },
  { key: "unsubscribeRate", label: "Unsub.", metric: "unsubscribed" },
];

/** Per-campaign performance for the selected period. Sortable; search by name or type. A row opens the drawer. */
export function EmailCampaignTable({ rows, totalCampaigns, onOpen }: { rows: CampaignRowData[]; totalCampaigns: number; onOpen: (row: CampaignRowData) => void }) {
  const [sortKey, setSortKey] = useState<SortKey>("sent");
  const [dir, setDir] = useState<SortDir>("desc");
  const [q, setQ] = useState("");

  const visible = useMemo(() => sortRows(filterRows(rows, q), sortKey, dir), [rows, q, sortKey, dir]);
  const onSort = (k: SortKey) => {
    if (k === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setDir(k === "name" ? "asc" : "desc");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or type" aria-label="Search campaigns" className="h-10 pl-9" />
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {q
            ? `${formatCompact(visible.length)} of ${formatCompact(rows.length)} shown`
            : `${formatCompact(rows.length)} ${rows.length === 1 ? "campaign" : "campaigns"}`}
          {totalCampaigns > rows.length ? ` (top ${formatCompact(rows.length)} of ${formatCompact(totalCampaigns)} by volume)` : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">No campaigns match &ldquo;{q}&rdquo;.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table className="w-full min-w-[640px]">
            <TableHeader>
              <TableRow>
                <SortHead label="Campaign" active={sortKey === "name"} dir={dir} onSort={() => onSort("name")} />
                <SortHead label="Status" active={sortKey === "status"} dir={dir} onSort={() => onSort("status")} />
                {COLUMNS.map((c) => (
                  <SortHead key={c.key} label={c.label} active={sortKey === c.key} dir={dir} onSort={() => onSort(c.key)} className="text-right">
                    <MetricInfo label={c.label}>
                      <p>{METRICS[c.metric].what}</p>
                      <p>{METRICS[c.metric].denominator}</p>
                    </MetricInfo>
                  </SortHead>
                ))}
                <TableHead scope="col" className="w-10">
                  <span className="sr-only">Open</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((r) => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => onOpen(r)}>
                  <TableCell className="align-top">
                    <div className="max-w-[280px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpen(r);
                        }}
                        title={r.name}
                        className="block max-w-full truncate text-left text-sm font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {r.name || "Untitled campaign"}
                      </button>
                      <p className="truncate text-xs text-muted-foreground" title={typeLabelOf(r)}>
                        {typeLabelOf(r)}
                        {r.lastSentAt ? ` · last sent ${formatShortDate(r.lastSentAt)}` : ""}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="align-top">
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="text-right align-top tabular-nums">{formatExact(r.counts.sent)}</TableCell>
                  <TableCell className="text-right align-top tabular-nums" title={`${formatExact(r.counts.delivered)} delivered`}>
                    {r.counts.sent > 0 ? formatPct(r.rates.deliveryRate) : "—"}
                  </TableCell>
                  <TableCell className="text-right align-top tabular-nums" title={`${formatExact(r.counts.opened)} unique opens`}>
                    {r.counts.delivered > 0 ? formatPct(r.rates.openRate) : "—"}
                  </TableCell>
                  <TableCell className="text-right align-top tabular-nums" title={`${formatExact(r.counts.clicked)} unique clicks`}>
                    {r.counts.delivered > 0 ? formatPct(r.rates.clickRate) : "—"}
                  </TableCell>
                  <TableCell className="text-right align-top tabular-nums" title={`${formatExact(r.counts.bounced)} bounced`}>
                    {r.counts.sent > 0 ? formatPct(r.rates.bounceRate) : "—"}
                  </TableCell>
                  <TableCell className="text-right align-top tabular-nums" title={`${formatExact(r.counts.unsubscribed)} unsubscribed`}>
                    {r.counts.delivered > 0 ? formatPct(r.rates.unsubscribeRate) : "—"}
                  </TableCell>
                  <TableCell className="align-top text-muted-foreground">
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Drawer ---------------- */

/** "UTC days" / "days in Asia/Kolkata" for GET /:id/stats (its `tz` / `bucketing` are newer than api.ts's type). */
function drawerDayLabel(stats: CampaignDetailStats): string {
  const s = stats as CampaignDetailStats & { tz?: string; bucketing?: string };
  const tz = s.tz || "UTC";
  return s.bucketing === "utc-day" || tz === "UTC" ? "UTC days" : `days in ${tz}`;
}

function DrawerBody({ stats, row }: { stats: CampaignDetailStats; row: CampaignRowData }) {
  const c = stats.counts;
  const r = stats.rates;
  return (
    <div className="space-y-6">
      <p className="rounded-lg border bg-secondary/40 p-4 text-xs text-muted-foreground">
        These numbers cover the whole campaign. In the period you picked it sent{" "}
        <span className="font-semibold text-foreground">
          <Num value={row.counts.sent} exact />
        </span>{" "}
        {row.counts.sent === 1 ? "email" : "emails"}
        {stats.firstSentAt ? ` (first ${formatShortDate(stats.firstSentAt)}, latest ${formatShortDate(stats.lastSentAt)})` : ""}.
      </p>

      {c.sent === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No emails sent for this campaign yet.</p>
      ) : (
        <>
          <section aria-labelledby="drawer-kpis" className="space-y-3">
            <h3 id="drawer-kpis" className="text-base font-semibold">
              Results
            </h3>
            <FunnelStats counts={c} rates={r} className="" />
            <ReputationRow counts={c} rates={r} />
          </section>

          <section aria-labelledby="drawer-trend" className="space-y-2">
            <h3 id="drawer-trend" className="text-base font-semibold">
              Activity by day
            </h3>
            {/* The backend says which days it used (`tz`, default UTC); older responses without it are UTC. */}
            <p className="text-xs text-muted-foreground">Counted on the day each email was sent ({drawerDayLabel(stats)}).</p>
            <EmailTrendChart trend={stats.daily} />
          </section>
        </>
      )}

      <InAppLine created={stats.inApp.created} readRate={stats.inApp.readRate} />

      {c.queued + c.skipped + c.failed > 0 ? (
        <section aria-labelledby="drawer-queue" className="space-y-2">
          <h3 id="drawer-queue" className="text-base font-semibold">
            Not sent
          </h3>
          <NotSentBreakdown queued={c.queued} skipped={c.skipped} failed={c.failed} reasons={stats.bySkipReason} />
        </section>
      ) : null}
    </div>
  );
}

/** In-page campaign detail. Reads GET /:id/stats; the recipient list and actions live in the management page. */
export function EmailCampaignDrawer({ row, onClose }: { row: CampaignRowData | null; onClose: () => void }) {
  const q = useCampaignStats(row?.id);
  return (
    <Sheet open={!!row} onOpenChange={(o) => (!o ? onClose() : undefined)}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        {row ? (
          <>
            <SheetHeader className="space-y-2 pr-8 text-left">
              <SheetTitle className="line-clamp-2 text-lg [overflow-wrap:anywhere]" title={row.name}>
                {row.name || "Untitled campaign"}
              </SheetTitle>
              <SheetDescription asChild>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={row.status} />
                  <span className="min-w-0 break-words text-sm text-muted-foreground">{typeLabelOf(row)}</span>
                </div>
              </SheetDescription>
            </SheetHeader>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" className="absolute right-4 top-4 h-8 w-8" aria-label="Close details">
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </SheetClose>

            <div className="mt-4 space-y-4">
              <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <Link href={`${MANAGE_HREF}/${encodeURIComponent(row.id)}`}>
                  Manage this campaign <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              {q.isLoading ? (
                <div className="space-y-4" aria-busy="true" aria-label="Loading campaign details">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : q.isError && !q.data ? (
                <Notice tone="error" onRetry={() => q.refetch()}>
                  {errorMessage(q.error, "Could not load this campaign.")}
                </Notice>
              ) : q.data ? (
                <DrawerBody stats={q.data} row={row} />
              ) : null}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
