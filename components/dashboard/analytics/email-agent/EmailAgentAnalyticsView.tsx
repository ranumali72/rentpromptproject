"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Bot, CheckCircle2, ChevronDown, ChevronUp, ExternalLink, Info, MinusCircle, RefreshCw, XCircle } from "lucide-react";
import { useAnalyticsFilter, windowText } from "@/app/hooks/use-analytics";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmailAgentReport } from "@/components/dashboard/email-campaigns/hooks";
import type { AgentAnalytics, AgentCheck, AgentRunRow } from "@/components/dashboard/email-campaigns/api";
import { AgentTrendChart, ExportCsvButton, Notice, Panel, Pill, Stat } from "@/components/dashboard/email-campaigns/ui";
import {
  AGENT_HEALTH,
  AGENT_MANAGE_HREF,
  AGENT_OUTCOME_LABEL,
  PROPOSAL_STATUS_BADGE,
  PROPOSAL_STATUS_LABEL,
  proposalNoDraftNote,
  STATUS_BADGE,
  STATUS_LABEL,
  agentRunsToCsv,
  formatCompact,
  formatDateTime,
  formatDuration,
  formatExact,
  formatInr,
  formatPct,
  formatUsd,
  reportWindow,
  type BadgeVariant,
} from "@/components/dashboard/email-campaigns/lib/display";
import { csvCell } from "@/lib/csv";
import { cn } from "@/lib/utils";

/**
 * Admin analytics, Email Agent: when it ran, what each run cost (tokens, ₹), what it proposed, what became of each proposal
 * (draft, launch, rejection, expiry), how its campaigns did against manual ones, and a checklist that answers
 * "is the agent working the way we want?". The window is the page's shared filter (range / from / to / tz); the backend counts
 * the trend in calendar days of the viewer's zone and says which in `filters.tz` / `filters.bucketing`.
 */

/** Fields newer backends add to the report (not yet in api.ts): the run list can be shorter than the runs counted. */
type RunListInfo = { runListTruncated?: boolean; runListLimit?: number; agentCampaignsTruncated?: boolean };

/** "UTC days" / "days in Asia/Kolkata" from the response, never assumed. */
const dayBucketLabel = (filters: { tz?: string; bucketing?: string } | null | undefined): string => {
  const tz = filters?.tz || "UTC";
  return filters?.bucketing === "utc-day" || tz === "UTC" ? "UTC days" : `days in ${tz}`;
};

/** The runs CSV; when the list is shorter than the runs counted, a last line says so (a silent cut reads as complete). */
export function agentRunsCsvWithFooter(data: Pick<AgentAnalytics, "runList" | "runs"> & RunListInfo): string {
  const csv = agentRunsToCsv(data.runList);
  if (!data.runListTruncated) return csv;
  const note = `EXPORT INCOMPLETE: the newest ${data.runList.length} of ${data.runs.total} runs in this period are listed (the report lists at most ${data.runListLimit ?? data.runList.length}). Totals on screen cover all ${data.runs.total}. Pick a shorter range for a complete file.`;
  return `${csv}\r\n${csvCell(note)}\r\n`;
}

const RUN_BADGE: Record<string, BadgeVariant> = { completed: "success", failed: "failed", skipped: "secondary", running: "processing" };
const RUN_LABEL: Record<string, string> = { completed: "Completed", failed: "Failed", skipped: "Skipped (overlap)", running: "Running" };

/* ---------------- Health checklist ---------------- */

const CHECK_ICON: Record<AgentCheck["status"], { Icon: typeof CheckCircle2; cls: string; sr: string }> = {
  ok: { Icon: CheckCircle2, cls: "text-status-success", sr: "OK" },
  warn: { Icon: AlertTriangle, cls: "text-status-warning", sr: "Warning" },
  error: { Icon: XCircle, cls: "text-destructive", sr: "Problem" },
  off: { Icon: MinusCircle, cls: "text-muted-foreground", sr: "Off" },
  na: { Icon: MinusCircle, cls: "text-muted-foreground", sr: "Not enough data" },
};

function HealthPanel({ data }: { data: AgentAnalytics }) {
  const h = AGENT_HEALTH[data.health.status];
  return (
    <Panel
      title="Is the agent working as intended?"
      description={`Checked against the latest runs and the selected period. Last run: ${formatDateTime(data.health.lastRunAt)}.`}
      actions={<Pill variant={h.variant}>{h.text}</Pill>}
    >
      <ul className="divide-y divide-border">
        {data.health.checks.map((c) => {
          const { Icon, cls, sr } = CHECK_ICON[c.status];
          return (
            <li key={c.key} className="flex min-w-0 items-start gap-3 py-3">
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", cls)} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  <span className="sr-only">{sr}: </span>
                  {c.label}
                </p>
                <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{c.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ---------------- Runs ---------------- */

function RunCard({ run, typeLabels }: { run: AgentRunRow; typeLabels: ReadonlyMap<string, string> }) {
  const [open, setOpen] = useState(false);
  const panelId = `agent-run-${run.id}`;
  return (
    <li className="rounded-lg border">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="grid w-full min-w-0 grid-cols-2 items-center gap-x-4 gap-y-1 p-4 text-left text-sm sm:grid-cols-[minmax(0,1.6fr)_repeat(5,minmax(0,1fr))_auto] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0">
          <span className="block truncate font-medium">{formatDateTime(run.startedAt)}</span>
          <span className="block text-xs text-muted-foreground">{run.trigger === "schedule" ? "Scheduled" : run.trigger === "manual" ? "Run now" : "-"}</span>
        </span>
        <span>
          <Pill variant={RUN_BADGE[run.status] ?? "secondary"}>{RUN_LABEL[run.status] ?? run.status}</Pill>
        </span>
        <span className="tabular-nums" title={`${formatExact(run.inputTokens)} in + ${formatExact(run.outputTokens)} out`}>
          <span className="block text-xs text-muted-foreground sm:hidden">Tokens</span>
          {formatCompact(run.totalTokens)} tokens
        </span>
        <span className="tabular-nums" title={formatUsd(run.costUsd)}>
          <span className="block text-xs text-muted-foreground sm:hidden">Cost</span>
          {formatInr(run.costInr)}
        </span>
        <span className="tabular-nums">
          <span className="block text-xs text-muted-foreground sm:hidden">Duration</span>
          {formatDuration(run.durationMs)}
        </span>
        <span className="tabular-nums">
          <span className="block text-xs text-muted-foreground sm:hidden">Proposed</span>
          {run.proposalsCreated} proposed
        </span>
        <span className="justify-self-end text-muted-foreground">{open ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}</span>
      </button>

      {open ? (
        <div id={panelId} className="space-y-4 border-t p-4 text-sm">
          {run.error ? <Notice tone="error" title="Run failed">{run.error}</Notice> : null}
          {run.summary ? <p className="text-muted-foreground [overflow-wrap:anywhere]">“{run.summary}”</p> : null}
          <p className="text-xs text-muted-foreground">
            Model {run.model || "-"} · {formatExact(run.inputTokens)} input + {formatExact(run.outputTokens)} output tokens · {formatUsd(run.costUsd)} ({formatInr(run.costInr)})
          </p>

          {run.decisions.length ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Decision per campaign type</p>
              <ul className="space-y-2">
                {run.decisions.map((d, i) => (
                  <li key={`${d.type}-${i}`} className="min-w-0 rounded-md bg-secondary/40 p-2">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{typeLabels.get(d.type) ?? d.type.replace(/_/g, " ")}</span>
                      <Pill variant={d.outcome === "proposed" ? "success" : d.outcome === "dropped" ? "warning" : "secondary"}>{AGENT_OUTCOME_LABEL[d.outcome] ?? d.outcome}</Pill>
                      {d.audienceNow !== null ? <span className="text-xs text-muted-foreground">{formatExact(d.audienceNow)} users matched</span> : null}
                    </p>
                    <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{d.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {run.proposals.length ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Proposals and drafts from this run</p>
              <ul className="space-y-2">
                {run.proposals.map((p) => (
                  <li key={p.id} className="min-w-0 rounded-md border p-3">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 truncate font-medium" title={p.name}>{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.typeLabel} · {formatExact(p.audienceEstimate)} people</span>
                      <Pill variant={PROPOSAL_STATUS_BADGE[p.status] ?? "secondary"}>{PROPOSAL_STATUS_LABEL[p.status] ?? p.status}</Pill>
                    </p>
                    {p.decisionNote ? <p className="text-xs text-muted-foreground">Note: {p.decisionNote}</p> : null}
                    {p.failureReason ? <p className="text-xs text-destructive">{p.failureReason}</p> : null}
                    {p.campaign ? (
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <Link href={`/dashboard/email-campaigns/${encodeURIComponent(p.campaign.id)}`} className="inline-flex items-center gap-1 underline underline-offset-2">
                          Campaign <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </Link>
                        <Pill variant={STATUS_BADGE[p.campaign.status as keyof typeof STATUS_BADGE] ?? "secondary"}>
                          {STATUS_LABEL[p.campaign.status as keyof typeof STATUS_LABEL] ?? p.campaign.status}
                        </Pill>
                        <span className="tabular-nums">Sent {formatExact(p.campaign.counts.sent)}</span>
                        <span className="tabular-nums">Delivered {formatPct(p.campaign.rates.deliveryRate)}</span>
                        <span className="tabular-nums">Opened {formatPct(p.campaign.rates.openRate)}</span>
                        <span className="tabular-nums">Clicked {formatPct(p.campaign.rates.clickRate)}</span>
                        <span className="tabular-nums">Unsubscribed {formatExact(p.campaign.counts.unsubscribed)}</span>
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">{proposalNoDraftNote(p.status)}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/* ---------------- View ---------------- */

/** Range and time zone come from the shared control on the page; this view only reads them. */
export function EmailAgentAnalyticsView() {
  const filter = useAnalyticsFilter();
  const { data, isLoading, isError, refetch, isFetching } = useEmailAgentReport();
  const [showAllRuns, setShowAllRuns] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading agent analytics">
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }
  // No report to show at all: the full error. With an older report in hand a failed refetch only warns (below).
  if (!data) {
    return (
      <Notice tone="error" title="Could not load the agent analytics" onRetry={() => refetch()} />
    );
  }

  const u = data.usage;
  const r = data.runs;
  const p = data.proposals;
  const runs = showAllRuns ? data.runList : data.runList.slice(0, 20);
  const typeLabels = new Map(data.decisionsByType.map((t) => [t.type, t.label]));
  const executed = r.total - r.skipped - r.running;

  return (
    <div className="min-w-0 space-y-6 whitespace-normal">
      {isError ? <Notice tone="warn">Could not refresh just now. Showing the last numbers we loaded.</Notice> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Bot className="h-5 w-5 shrink-0" aria-hidden="true" /> Email agent
          </h2>
          <p className="text-sm text-muted-foreground" suppressHydrationWarning>
            Runs in {windowText(filter, reportWindow(filter.range, data.filters), { zone: false })} · model {data.model} · updated {formatDateTime(data.generatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn("mr-2 h-4 w-4", isFetching && "animate-spin")} aria-hidden="true" /> Refresh
          </Button>
          <Button asChild size="sm">
            <Link href={AGENT_MANAGE_HREF}>Manage agent</Link>
          </Button>
        </div>
      </div>

      {!data.enabled ? <Notice tone="info" title="The agent is switched off">It does not run until an admin turns it on in Email campaigns → Agent. Past runs are still shown.</Notice> : null}
      {data.truncated ? <Notice tone="warn">More runs than one report holds: totals cover the newest 1,000. Pick a shorter range.</Notice> : null}
      {(data as AgentAnalytics & RunListInfo).agentCampaignsTruncated ? (
        <Notice tone="warn">More than 1,000 agent campaigns could have sent in this period: the agent vs manual comparison covers the newest 1,000.</Notice>
      ) : null}

      <HealthPanel data={data} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Runs" value={formatExact(r.total)} sub={`${r.completed} completed · ${r.failed} failed · ${r.scheduled} scheduled · ${r.manual} manual`} />
        <Stat label="Success rate" value={executed ? formatPct(r.successRate) : "-"} sub={`Avg duration ${formatDuration(r.avgDurationMs)}`} tone={!executed ? "neutral" : r.successRate >= 0.8 ? "good" : r.successRate >= 0.5 ? "warn" : "bad"} />
        <Stat label="Tokens used" value={formatCompact(u.totalTokens)} sub={`${formatCompact(u.inputTokens)} in · ${formatCompact(u.outputTokens)} out`} title={formatExact(u.totalTokens)} />
        <Stat label="AI cost" value={formatInr(u.costInr)} sub={`${formatUsd(u.costUsd)}${u.unpricedRuns ? ` · ${u.unpricedRuns} run(s) without a price` : ""}`} />
        <Stat label="Avg cost per run" value={formatInr(u.avgCostInrPerRun)} sub={u.costInrPerLaunch !== null ? `${formatInr(u.costInrPerLaunch)} per launched campaign` : "No launches yet"} />
        <Stat label="Proposals" value={formatExact(p.total)} sub={`${p.waiting} waiting · ${p.expired} expired`} />
        <Stat label="Drafts / launched" value={`${formatExact(p.draftsCreated)} / ${formatExact(p.launched)}`} sub={`Approval rate ${formatPct(p.approvalRate)} · ${p.rejected} rejected`} />
        <Stat label="Emails from agent campaigns" value={formatCompact(data.results.agent.sent)} sub={`Opened ${formatPct(data.results.agent.rates.openRate)} · clicked ${formatPct(data.results.agent.rates.clickRate)}`} title={formatExact(data.results.agent.sent)} />
      </div>

      <Panel title="Runs and cost per day" description={`Bars: runs. Line: AI cost in rupees (${dayBucketLabel(data.filters)}).`}>
        <AgentTrendChart trend={data.trend} />
      </Panel>

      <Panel title="Every run" description="When it ran, what it cost, and what it decided. Open a run to see each decision and the drafts it led to.">
        {(data as AgentAnalytics & RunListInfo).runListTruncated ? (
          <Notice tone="warn">
            Listing the newest {formatExact(data.runList.length)} of {formatExact(r.total)} runs. The totals above cover all of them; this list and the CSV export do not.
            Pick a shorter range to see every run.
          </Notice>
        ) : null}
        {data.runList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No runs in this period.</p>
        ) : (
          <div className="space-y-3">
            <ul className="space-y-2">
              {runs.map((run) => (
                <RunCard key={run.id} run={run} typeLabels={typeLabels} />
              ))}
            </ul>
            {data.runList.length > 20 ? (
              <Button variant="outline" size="sm" onClick={() => setShowAllRuns((v) => !v)}>
                {showAllRuns ? "Show fewer" : `Show all ${data.runList.length} runs`}
              </Button>
            ) : null}
          </div>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Decisions by campaign type" description="Dropped = the rules refused the AI's suggestion. Skipped while users waited = the AI declined a type that had enough people.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-2 pr-2 font-medium">Type</th>
                  <th className="py-2 pr-2 text-right font-medium">Proposed</th>
                  <th className="py-2 pr-2 text-right font-medium">Dropped</th>
                  <th className="py-2 pr-2 text-right font-medium">Skipped</th>
                  <th className="py-2 text-right font-medium">Skipped while users waited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.decisionsByType.map((d) => (
                  <tr key={d.type}>
                    <td className="py-2 pr-2">{d.label}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{d.proposed}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{d.dropped}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{d.skipped + d.notAddressed}</td>
                    <td className={cn("py-2 text-right tabular-nums", d.skippedWithUsersWaiting > 0 && "font-medium text-status-warning")}>{d.skippedWithUsersWaiting}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Why suggestions were dropped" description="The rules in code that refused the AI's suggestions most often.">
          {data.topDropReasons.length === 0 ? (
            <p className="text-sm text-muted-foreground">No suggestion was dropped in this period.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.topDropReasons.map((d) => (
                <li key={d.reason} className="flex min-w-0 items-start justify-between gap-4 py-2 text-sm">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{d.reason}</span>
                  <span className="shrink-0 tabular-nums font-medium">{d.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Agent campaigns vs manual campaigns" description={data.notes.results}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="py-2 pr-2 font-medium">Created by</th>
                <th className="py-2 pr-2 text-right font-medium">Campaigns</th>
                <th className="py-2 pr-2 text-right font-medium">Sent</th>
                <th className="py-2 pr-2 text-right font-medium">Delivered</th>
                <th className="py-2 pr-2 text-right font-medium">Opened (est.)</th>
                <th className="py-2 pr-2 text-right font-medium">Clicked</th>
                <th className="py-2 pr-2 text-right font-medium">Unsubscribed</th>
                <th className="py-2 text-right font-medium">Spam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {([
                ["AI agent", data.results.agent],
                ["Admins", data.results.manual],
              ] as const).map(([label, x]) => (
                <tr key={label}>
                  <td className="py-2 pr-2 font-medium">{label}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{formatExact(x.campaigns)}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{formatExact(x.sent)}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{x.sent ? formatPct(x.rates.deliveryRate) : "-"}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{x.delivered ? formatPct(x.rates.openRate) : "-"}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{x.delivered ? formatPct(x.rates.clickRate) : "-"}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{x.delivered ? formatPct(x.rates.unsubscribeRate) : "-"}</td>
                  <td className="py-2 text-right tabular-nums">{x.delivered ? formatPct(x.rates.complaintRate) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="[overflow-wrap:anywhere]">
          {data.notes.cost} Current price for {data.model}:{" "}
          {data.pricing.inputUsdPer1M === null ? "unknown" : `$${data.pricing.inputUsdPer1M} / $${data.pricing.outputUsdPer1M} per 1M input / output tokens`} at ₹{data.pricing.usdInr}/USD.
        </span>
      </p>
    </div>
  );
}

/** Toolbar button: one line per run in the selected window, as CSV (with an EXPORT INCOMPLETE line when it is cut). */
export function EmailAgentExportButton() {
  const { data } = useEmailAgentReport();
  const rows = data?.runList ?? [];
  return <ExportCsvButton name="email_agent_runs" disabled={!data || !rows.length} csv={() => (data ? agentRunsCsvWithFooter(data) : "")} />;
}
