"use client";

import * as React from "react";
import { useEffect, useId, useState } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, ChevronDown, Download, Info, PauseCircle, RefreshCw } from "lucide-react";
import { dayInTz, useAnalyticsFilter } from "@/app/hooks/use-analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TableHead } from "@/components/ui/table";
import { downloadCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import type { CampaignCounts, PeriodComparison, Rates } from "./api";
import { useEngineStatus } from "./hooks";
import {
  BADGE_CHIP,
  HEALTH_TARGET,
  METRICS,
  SKIP_REASON_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  TONE_TEXT,
  bounceTone,
  campaignStatusLine,
  complaintTone,
  countChange,
  formatCompact,
  formatExact,
  formatPct,
  labelFor,
  rateChange,
  unsubscribeTone,
  type BadgeVariant,
  type Change,
  type StatusLineTone,
  type Tone,
} from "./lib/display";

/* ---------------- Layout ---------------- */

/** Page title row: title and description on the left, actions on the right. */
export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      {/* basis-60: on a phone the actions wrap below instead of squeezing the title to a few letters. */}
      <div className="min-w-0 flex-1 basis-60 space-y-1">
        <h1 className="line-clamp-2 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]" title={title}>
          {title}
        </h1>
        {description ? <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Card section with a title, optional description and optional right-aligned actions. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-4 space-y-0 p-4 pb-0 sm:p-6 sm:pb-0">
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="truncate text-base font-semibold" title={title}>
            {title}
          </h2>
          {description ? <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6">{children}</CardContent>
    </Card>
  );
}

const CHANGE_TEXT: Record<Tone, string> = {
  good: "text-status-success",
  warn: "text-status-warning",
  bad: "text-destructive",
  neutral: "text-muted-foreground",
};

/** KPI tile. Put it in `grid grid-cols-2 gap-3 md:grid-cols-4`. `change` is the move since the previous period. */
export function Stat({
  label,
  value,
  sub,
  title,
  tone = "neutral",
  change,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  title?: string;
  tone?: Tone;
  change?: Change | null;
}) {
  return (
    <div className="min-w-0 rounded-lg border bg-secondary/40 p-4" title={title}>
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className={cn("text-2xl font-semibold tabular-nums", TONE_TEXT[tone])}>{value}</p>
      {sub ? <p className="line-clamp-1 text-xs text-muted-foreground">{sub}</p> : null}
      {change ? (
        <p className="line-clamp-1 text-xs">
          <span className={cn("font-medium tabular-nums", CHANGE_TEXT[change.tone])}>{change.text}</span>
          <span className="text-muted-foreground"> vs previous period</span>
        </p>
      ) : null}
    </div>
  );
}

const of = (n: number, total: number, word: string) => `${formatCompact(n)} of ${formatCompact(total)} ${word}`;
/** A rate is only a number once its denominator exists: 0 of 0 is "—", never 0%. */
const rateOf = (rate: number, denominator: number) => (denominator > 0 ? formatPct(rate) : "—");

/**
 * The four numbers that answer "did it work": volume, then the funnel. With `previous` each one moves against the previous
 * period. Used by the analytics report, its dashboard card, the campaign drawer and the campaign page.
 */
export function FunnelStats({
  counts: c,
  rates: r,
  previous,
  sentLabel = METRICS.sent.label,
  sentSub,
  clickedSub,
  className = "md:grid-cols-4",
}: {
  counts: Pick<CampaignCounts, "sent" | "delivered" | "opened" | "clicked">;
  rates: Pick<Rates, "deliveryRate" | "openRate" | "clickRate">;
  previous?: PeriodComparison | null;
  sentLabel?: string;
  sentSub?: React.ReactNode;
  clickedSub?: React.ReactNode;
  className?: string;
}) {
  const p = previous ?? null;
  return (
    <div className={cn("grid grid-cols-2 gap-3", className)}>
      <Stat label={sentLabel} value={formatCompact(c.sent)} title={formatExact(c.sent)} sub={sentSub} change={countChange(c.sent, p?.totals.sent)} />
      <Stat
        label={METRICS.delivered.label}
        value={rateOf(r.deliveryRate, c.sent)}
        title={`${formatExact(c.delivered)} delivered`}
        sub={of(c.delivered, c.sent, "sent")}
        change={rateChange(r.deliveryRate, p?.rates.deliveryRate, p?.totals.sent, "up")}
      />
      <Stat
        label={METRICS.opened.label}
        value={rateOf(r.openRate, c.delivered)}
        title={`${formatExact(c.opened)} unique opens. ${METRICS.opened.caveat}`}
        sub={of(c.opened, c.delivered, "delivered")}
        change={rateChange(r.openRate, p?.rates.openRate, p?.totals.delivered, "up")}
      />
      <Stat
        label={METRICS.clicked.label}
        value={rateOf(r.clickRate, c.delivered)}
        title={`${formatExact(c.clicked)} unique clicks: the most reliable engagement number`}
        sub={clickedSub ?? of(c.clicked, c.delivered, "delivered")}
        change={rateChange(r.clickRate, p?.rates.clickRate, p?.totals.delivered, "up")}
      />
    </div>
  );
}

/** "In-app: 1,234 notifications, 40% read." Nothing when no in-app message was created. */
export function InAppLine({ created, readRate }: { created: number; readRate: number }) {
  if (!(created > 0)) return null;
  return (
    <p className="text-sm text-muted-foreground">
      In-app: <span className="font-medium tabular-nums text-foreground">{formatExact(created)}</span> notifications,{" "}
      <span className="font-medium tabular-nums text-foreground">{formatPct(readRate)}</span> read.
    </p>
  );
}

/** A sortable table column header. `children` sit beside the sort button (e.g. a metric info icon). */
export function SortHead({
  label,
  active,
  dir,
  onSort,
  className,
  children,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onSort: () => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  const button = (
    <button
      type="button"
      onClick={onSort}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      <Icon className={cn("h-3 w-3 shrink-0", active ? "opacity-100" : "opacity-40")} aria-hidden="true" />
    </button>
  );
  return (
    <TableHead scope="col" className={className} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}>
      {children ? (
        <span className="inline-flex items-center justify-end gap-1">
          {button}
          {children}
        </span>
      ) : (
        button
      )}
    </TableHead>
  );
}

/** Saves a Blob as a file through a temporary link. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * "Export CSV" for the admin analytics toolbar: `csv()` saved as `<name>_<window>_<today>.csv` through the shared lib/csv writer,
 * which adds the UTF-8 BOM (Excel then reads ₹, emoji and non-Latin campaign names correctly). `csv()` keeps its own
 * formula-injection guard.
 */
export function ExportCsvButton({ name, disabled, csv }: { name: string; disabled: boolean; csv: () => string }) {
  const { range, from, to, tz } = useAnalyticsFilter();
  return (
    <Button
      variant="outline"
      className="h-12 gap-2"
      disabled={disabled}
      onClick={() => downloadCsv(`${name}_${range === "custom" && from && to ? `${from}_to_${to}` : range}_${dayInTz(new Date(), tz)}.csv`, csv())}
    >
      <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
    </Button>
  );
}

/** The recharts charts (charts.tsx), fetched only when one is rendered. */
export const EmailTrendChart = dynamic(() => import("./charts").then((m) => m.EmailTrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full" />,
});
export const AgentTrendChart = dynamic(() => import("./charts").then((m) => m.AgentTrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-56 w-full" />,
});

/** A number: compact text, exact value on hover. With `exact` it renders the full number. */
export function Num({ value, exact = false }: { value: number | null | undefined; exact?: boolean }) {
  const full = formatExact(value);
  return (
    <span className="tabular-nums" title={full}>
      {exact ? full : formatCompact(value)}
    </span>
  );
}

const DOT: Record<Tone, string> = {
  good: "bg-status-success",
  warn: "bg-status-warning",
  bad: "bg-destructive",
  neutral: "bg-muted-foreground/40",
};

/**
 * Bounce, spam and unsubscribe rates against their targets: the three numbers that decide whether every later email still
 * reaches the inbox. Below 50 emails the dot stays grey, because a single bounce would read as an alarm.
 */
export function ReputationRow({
  counts,
  rates,
  previous,
}: {
  counts: Pick<CampaignCounts, "sent" | "delivered" | "bounced" | "complained" | "unsubscribed">;
  rates: Pick<Rates, "bounceRate" | "complaintRate" | "unsubscribeRate">;
  previous?: PeriodComparison | null;
}) {
  const items = [
    {
      key: "bounced",
      label: "Bounced",
      rate: rates.bounceRate,
      n: counts.bounced,
      base: counts.sent,
      of: "sent",
      tone: bounceTone(rates.bounceRate, counts.sent),
      change: rateChange(rates.bounceRate, previous?.rates.bounceRate, previous?.totals.sent, "down"),
    },
    {
      key: "complained",
      label: "Spam reports",
      rate: rates.complaintRate,
      n: counts.complained,
      base: counts.delivered,
      of: "delivered",
      tone: complaintTone(rates.complaintRate, counts.delivered),
      change: rateChange(rates.complaintRate, previous?.rates.complaintRate, previous?.totals.delivered, "down"),
    },
    {
      key: "unsubscribed",
      label: "Unsubscribed",
      rate: rates.unsubscribeRate,
      n: counts.unsubscribed,
      base: counts.delivered,
      of: "delivered",
      tone: unsubscribeTone(rates.unsubscribeRate, counts.delivered),
      change: rateChange(rates.unsubscribeRate, previous?.rates.unsubscribeRate, previous?.totals.delivered, "down"),
    },
  ] as const;
  const alarm = items.find((i) => i.tone === "bad") ?? items.find((i) => i.tone === "warn");
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="min-w-0 space-y-3 rounded-lg border p-4">
      <h3 id={headingId} className="text-sm font-semibold">
        Sender reputation
      </h3>
      <dl className="grid gap-4 sm:grid-cols-3">
        {items.map((i) => (
          <div key={i.key} className="min-w-0 space-y-0.5" title={`${formatExact(i.n)} of ${formatExact(i.base)} ${i.of}`}>
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className={cn("h-2 w-2 shrink-0 rounded-full", DOT[i.tone])} aria-hidden="true" />
              {i.label}
            </dt>
            <dd className={cn("text-lg font-semibold tabular-nums", TONE_TEXT[i.tone])}>{i.base > 0 ? formatPct(i.rate) : "—"}</dd>
            <dd className="text-xs text-muted-foreground">
              {formatCompact(i.n)} · {HEALTH_TARGET[i.key]}
            </dd>
            {i.change ? (
              <dd className={cn("text-xs font-medium tabular-nums", CHANGE_TEXT[i.change.tone])}>
                {i.change.text} <span className="font-normal text-muted-foreground">vs previous period</span>
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
      {alarm ? (
        <Notice tone={alarm.tone === "bad" ? "error" : "warn"}>
          {alarm.label} is {formatPct(alarm.rate)} ({HEALTH_TARGET[alarm.key].toLowerCase()}). Clean the audience before the next send: campaigns pause automatically when
          these get too high.
        </Notice>
      ) : null}
    </section>
  );
}

/**
 * Recipients not emailed (yet): waiting in the queue, skipped by a rule (and why), or failed. `counts={false}` shows only
 * the reasons, for pages that already show the three numbers.
 */
export function NotSentBreakdown({
  queued,
  skipped,
  failed,
  reasons,
  counts = true,
}: {
  queued: number;
  skipped: number;
  failed: number;
  reasons: ReadonlyArray<{ reason: string; count: number }>;
  counts?: boolean;
}) {
  const cells: Array<[string, number]> = [
    ["Waiting to send", queued],
    ["Skipped", skipped],
    ["Failed", failed],
  ];
  return (
    <div className="min-w-0 space-y-4">
      {counts ? (
        <dl className="grid grid-cols-3 gap-3">
          {cells.map(([label, n]) => (
            <div key={label} className="min-w-0 rounded-lg border bg-secondary/40 p-3">
              <dt className="truncate text-xs text-muted-foreground">{label}</dt>
              <dd className="text-xl font-semibold tabular-nums" title={formatExact(n)}>
                {formatCompact(n)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {reasons.length ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Why people were skipped</p>
          <ul className="space-y-2">
            {reasons.map((r) => (
              <li key={r.reason} className="space-y-1">
                <div className="flex items-start justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words">{labelFor(SKIP_REASON_LABEL, r.reason)}</span>
                  <span className="shrink-0 font-medium tabular-nums" title={formatExact(r.count)}>
                    {formatCompact(r.count)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-status-warning/70"
                    style={{
                      width: `${skipped > 0 ? Math.min(100, (r.count / skipped) * 100) : 0}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : skipped === 0 ? (
        <p className="text-sm text-muted-foreground">Nobody was skipped.</p>
      ) : null}
    </div>
  );
}

const NOTICE_TONE: Record<"info" | "warn" | "error", string> = {
  info: "border-status-info/40 bg-status-info/10 text-foreground",
  warn: "border-status-warning/40 bg-status-warning/10 text-foreground",
  error: "border-destructive/40 bg-destructive/10 text-destructive",
};

const NOTICE_ICON: Record<"info" | "warn" | "error", string> = {
  info: "text-status-info",
  warn: "text-status-warning",
  error: "text-destructive",
};

/** Inline message box. `action` sits on the right (or wraps below on narrow screens); `onRetry` puts the standard Retry button there. */
export function Notice({
  tone,
  title,
  children,
  action,
  onRetry,
}: {
  tone: "info" | "warn" | "error";
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  onRetry?: () => void;
}) {
  const Icon = tone === "info" ? Info : AlertTriangle;
  const actions =
    action ??
    (onRetry ? (
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Retry
      </Button>
    ) : null);
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex min-w-0 flex-wrap items-start gap-3 rounded-md border p-4 text-sm", NOTICE_TONE[tone])}>
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", NOTICE_ICON[tone])} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1 break-words [overflow-wrap:anywhere]">
        {title ? <p className={cn("font-medium", tone === "warn" && "text-status-warning")}>{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}

/** Small coloured chip: the shared badge look for statuses and outcomes. */
export function Pill({ variant, children }: { variant: BadgeVariant; children: React.ReactNode }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 whitespace-nowrap", BADGE_CHIP[variant])}>
      {children}
    </Badge>
  );
}

/** Campaign status pill with the shared label and colour. */
export function StatusBadge({ status }: { status: string }) {
  const known = status in STATUS_LABEL;
  return <Pill variant={known ? STATUS_BADGE[status as keyof typeof STATUS_BADGE] : "secondary"}>{known ? STATUS_LABEL[status as keyof typeof STATUS_LABEL] : status}</Pill>;
}

/* ---------------- Forms ---------------- */

/** DOM id of a form field: FormField sets it, error summaries focus it. */
export const fieldId = (key: string) => `f-${key.replace(/[^a-zA-Z0-9]+/g, "-")}`;

/** Exact match first, then any nested key (e.g. server "audience.includeEmails.3" for "audience.includeEmails"). */
function errorFor(errors: Record<string, string>, key: string): string | undefined {
  if (errors[key]) return errors[key];
  const nested = Object.keys(errors).find((k) => k.startsWith(`${key}.`));
  return nested ? errors[nested] : undefined;
}

export function Counter({ value, max, id }: { value: string; max: number; id?: string }) {
  const n = value.length;
  const over = n > max;
  return (
    <span id={id} className={cn("shrink-0 text-xs tabular-nums", over ? "font-medium text-destructive" : "text-muted-foreground")}>
      {n}/{max}
      {over ? " (too long)" : ""}
    </span>
  );
}

/** Label + control + help + error, wired with aria-describedby. The control must use the passed `id`. */
export function FormField({
  name,
  label,
  errors,
  help,
  hint,
  counter,
  required,
  className,
  children,
}: {
  name: string;
  label: string;
  errors: Record<string, string>;
  /** Short helper line (alias of `hint`). */
  help?: React.ReactNode;
  hint?: React.ReactNode;
  counter?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: (p: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => React.ReactNode;
}) {
  const id = fieldId(name);
  const err = errorFor(errors, name);
  const helper = help ?? hint;
  const describedBy = [helper ? `${id}-hint` : null, err ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} title={label} className="min-w-0 truncate">
          {label}
          {required ? (
            <span aria-hidden="true" className="text-destructive">
              {" *"}
            </span>
          ) : null}
        </Label>
        {counter}
      </div>
      {children({ id, "aria-invalid": !!err, "aria-describedby": describedBy })}
      {helper ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {helper}
        </p>
      ) : null}
      {err ? (
        <p id={`${id}-err`} className="break-words text-xs font-medium text-destructive [overflow-wrap:anywhere]">
          {err}
        </p>
      ) : null}
    </div>
  );
}

/**
 * A section the admin can fold. It opens by itself when `forceOpen` (it holds an error) and only the admin folds it again,
 * so fixing the error or clearing the last filter never collapses it under their cursor. `card` matches a Panel.
 */
export function Folding({
  title,
  description,
  badge,
  defaultOpen = false,
  forceOpen = false,
  card = false,
  children,
}: {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  card?: boolean;
  children: React.ReactNode;
}) {
  const [opened, setOpened] = useState(defaultOpen || forceOpen);
  if (forceOpen && !opened) setOpened(true);
  const pad = card ? "p-4 sm:p-6" : "p-4";
  return (
    <details
      open={opened}
      onToggle={(e) => setOpened(e.currentTarget.open)}
      className={cn("group min-w-0 rounded-lg border border-border", card && "bg-card text-card-foreground shadow-sm")}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden",
          pad,
        )}
      >
        <span className="min-w-0">
          <span className={cn("block font-semibold", card ? "text-base" : "text-sm")}>{title}</span>
          {description ? <span className="block truncate text-xs text-muted-foreground sm:text-sm">{description}</span> : null}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {badge}
          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      <div className={cn("min-w-0 space-y-4 border-t border-border", pad)}>{children}</div>
    </details>
  );
}

/** A radio or checkbox drawn as a card: title, one line of help, optional icon. Use inside a fieldset with a legend. */
export function ChoiceCard({
  type,
  id,
  name,
  checked,
  onChange,
  title,
  description,
  icon: Icon,
  disabled,
}: {
  type: "radio" | "checkbox";
  id: string;
  name?: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-w-0 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 text-sm transition-colors hover:bg-secondary/40",
        "has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        disabled && "cursor-not-allowed opacity-60 hover:bg-transparent",
      )}
    >
      <input type={type} id={id} name={name} checked={checked} onChange={onChange} disabled={disabled} className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
      {Icon ? <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /> : null}
      <span className="min-w-0">
        <span className="block font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
    </label>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-4 rounded-lg border border-border p-4">
      <div className="min-w-0 space-y-1">
        <h3 className="truncate text-sm font-semibold" title={title}>
          {title}
        </h3>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

/* ---------------- Sender status ---------------- */

const PILL = "inline-flex max-w-full min-w-0 items-start gap-2 rounded-full border px-3 py-1 text-left text-sm [overflow-wrap:anywhere]";

/** One-line sender heartbeat for the dashboard header. Renders nothing when unknown. */
export function EngineStatusBadge({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const q = useEngineStatus();
  const e = q.data;
  if (q.isError || !e) return null;
  const title = e.lastTick?.firstError ?? e.message;

  if (e.health === "disabled") {
    return (
      <span role="status" title={title} className={cn(PILL, "border-status-warning/40 bg-status-warning/10 text-status-warning")}>
        <PauseCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          {e.message}
          {onOpenSettings ? (
            <>
              {" "}
              <button
                type="button"
                onClick={onOpenSettings}
                className="underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              >
                Open settings
              </button>
            </>
          ) : null}
        </span>
      </span>
    );
  }

  if (e.health === "stale" || e.health === "never") {
    return (
      <span role="status" title={title} className={cn(PILL, "border-destructive/40 bg-destructive/10 text-destructive")}>
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">{e.message}</span>
      </span>
    );
  }

  if (e.health === "errors") {
    return (
      <span role="status" title={title} className={cn(PILL, "border-status-warning/40 bg-status-warning/10 text-status-warning")}>
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">{e.message}</span>
      </span>
    );
  }

  return (
    <span role="status" title={title} className={cn(PILL, "border-border text-muted-foreground")}>
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" aria-hidden="true" />
      <span className="min-w-0">{e.message}</span>
    </span>
  );
}

const STATUS_LINE_TONE: Record<StatusLineTone, string> = {
  info: "border-status-info/40 bg-status-info/10 text-status-info",
  warn: "border-status-warning/40 bg-status-warning/10 text-status-warning",
  error: "border-destructive/40 bg-destructive/10 text-destructive",
};

/** One plain-language line explaining what a scheduled, preparing or sending campaign is waiting for. */
export function CampaignStatusLine({ status, sendAt, pending }: { status: string; sendAt: string | null | undefined; pending?: number | null }) {
  const engineQ = useEngineStatus();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  const line = campaignStatusLine({
    status,
    sendAt,
    now,
    engine: engineQ.data ?? null,
    pending,
  });
  if (!line) return null;
  const Icon = line.tone === "info" ? Info : AlertTriangle;
  return (
    <div role="status" className={cn("flex min-w-0 items-start gap-2 rounded-md border px-3 py-2 text-sm [overflow-wrap:anywhere]", STATUS_LINE_TONE[line.tone])}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0">{line.text}</span>
    </div>
  );
}
