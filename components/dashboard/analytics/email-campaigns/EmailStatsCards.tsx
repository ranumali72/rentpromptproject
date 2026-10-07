"use client";

import Link from "next/link";
import { ArrowRight, Bot, Mail, type LucideIcon } from "lucide-react";
import { useAnalyticsFilter, windowParams, windowText } from "@/app/hooks/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmailAgentReport, useEmailCampaignReport } from "@/components/dashboard/email-campaigns/hooks";
import { FunnelStats, Pill, Stat } from "@/components/dashboard/email-campaigns/ui";
import {
  AGENT_ANALYTICS_HREF,
  AGENT_HEALTH,
  AGENT_MANAGE_HREF,
  ANALYTICS_HREF,
  MANAGE_HREF,
  formatCompact,
  formatExact,
  formatInr,
  formatPct,
  reportWindow,
} from "@/components/dashboard/email-campaigns/lib/display";

/** Admin dashboard (Operations) summaries of email campaigns and the email agent, for the page's shared window. */

const LINK = "flex items-center gap-1 whitespace-nowrap text-muted-foreground hover:text-primary";

function StatsCard({
  icon: Icon,
  title,
  badge,
  description,
  details,
  manage,
  loading,
  error,
  testId,
  children,
}: {
  icon: LucideIcon;
  title: string;
  badge?: React.ReactNode;
  description: React.ReactNode;
  details: string;
  manage: { href: string; label: string };
  loading: boolean;
  error: string | null;
  testId: string;
  children: React.ReactNode;
}) {
  // "See details" keeps the selected window (?range=&from=&to=&tz=).
  const query = new URLSearchParams(windowParams(useAnalyticsFilter())).toString();
  if (loading) {
    return (
      <div className="whitespace-normal rounded-xl border bg-card p-6 shadow-sm">
        <Skeleton className="mb-4 h-5 w-48" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4 whitespace-normal rounded-xl border bg-card p-6 shadow-sm" data-testid={testId}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex min-w-0 items-center gap-2 text-base font-semibold">
          <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{title}</span>
        </h3>
        {badge}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-w-0 text-xs text-muted-foreground" suppressHydrationWarning>
          {description}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
          <Link href={`${details}?${query}`} className={LINK}>
            See details <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
          <Link href={manage.href} className={LINK}>
            {manage.label} <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
      {error ? <p className="text-sm text-muted-foreground">{error}</p> : children}
    </div>
  );
}

export function EmailCampaignStatsCard() {
  const filter = useAnalyticsFilter();
  const { data, isLoading, isError } = useEmailCampaignReport();
  const t = data?.totals;
  return (
    <StatsCard
      icon={Mail}
      title="Email campaigns"
      badge={
        t ? (
          <span className="text-xs text-muted-foreground">
            {formatCompact(t.campaigns)} {t.campaigns === 1 ? "campaign" : "campaigns"} sent
          </span>
        ) : null
      }
      description={`How many emails went out and how people responded · ${windowText(filter, reportWindow(filter.range, data?.filters), { zone: false })}`}
      details={ANALYTICS_HREF}
      manage={{ href: MANAGE_HREF, label: "Manage campaigns" }}
      loading={isLoading}
      error={isError && !data ? "Could not load email campaign numbers right now." : null}
      testId="email-campaign-stats-card"
    >
      {data ? <FunnelStats counts={data.totals} rates={data.rates} previous={data.previous} /> : null}
    </StatsCard>
  );
}

/** Runs, AI cost in rupees, proposals, launches and health of the AI email agent. */
export function EmailAgentStatsCard() {
  const filter = useAnalyticsFilter();
  const { data, isLoading, isError } = useEmailAgentReport();
  const health = data ? AGENT_HEALTH[data.health.status] : null;
  return (
    <StatsCard
      icon={Bot}
      title="Email agent"
      badge={health ? <Pill variant={health.variant}>{health.text}</Pill> : null}
      description={`AI-proposed campaigns: runs, cost and what was approved · ${windowText(filter, reportWindow(filter.range, data?.filters), { zone: false })}`}
      details={AGENT_ANALYTICS_HREF}
      manage={{ href: AGENT_MANAGE_HREF, label: "Manage agent" }}
      loading={isLoading}
      error={isError && !data ? "Could not load the agent numbers right now." : null}
      testId="email-agent-stats-card"
    >
      {data ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Runs" value={formatExact(data.runs.total)} sub={`${data.runs.failed} failed`} />
          <Stat label="AI cost" value={formatInr(data.usage.costInr)} sub={`${formatCompact(data.usage.totalTokens)} tokens`} title={`${formatExact(data.usage.totalTokens)} tokens`} />
          <Stat label="Proposals" value={formatExact(data.proposals.total)} sub={`${data.proposals.waiting} waiting · approval ${formatPct(data.proposals.approvalRate)}`} />
          <Stat label="Launched" value={formatExact(data.proposals.launched)} sub={`${formatCompact(data.results.agent.sent)} emails sent`} />
        </div>
      ) : null}
    </StatsCard>
  );
}
