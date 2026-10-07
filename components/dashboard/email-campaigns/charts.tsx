"use client";

import { useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import type { AgentAnalytics, TrendPoint } from "./api";
import { formatCompact, formatExact, formatInr } from "./lib/display";

/**
 * The recharts charts of the email campaigns UI. Loaded on demand through the lazy wrappers in ui.tsx, so recharts is only
 * downloaded when a chart is on screen. Every point is a UTC day.
 */

type SeriesKey = "sent" | "delivered" | "opened" | "clicked" | "bounced" | "unsubscribed";

const SERIES: Array<{ key: SeriesKey; label: string; color: string; dash?: string }> = [
  { key: "sent", label: "Sent", color: "hsl(var(--chart-1))" },
  { key: "delivered", label: "Delivered", color: "hsl(var(--chart-2))" },
  { key: "opened", label: "Opened (est.)", color: "hsl(var(--chart-3))", dash: "5 3" },
  { key: "clicked", label: "Clicked", color: "hsl(var(--chart-4))" },
  { key: "bounced", label: "Bounced", color: "hsl(var(--destructive))" },
  { key: "unsubscribed", label: "Unsubscribed", color: "hsl(var(--chart-5))", dash: "2 3" },
];

const DEFAULT_ON: SeriesKey[] = ["sent", "delivered", "clicked"];

function dayLabel(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" });
}

type TooltipProps = { active?: boolean; payload?: Array<{ dataKey?: string | number; value?: number; color?: string }>; label?: string };

function TooltipBox({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-2 text-xs shadow-md">
      <p className="font-medium">{label ? dayLabel(label) : ""} (UTC)</p>
      {children}
    </div>
  );
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <TooltipBox label={label}>
      <ul className="space-y-1">
        {payload.map((p) => {
          const s = SERIES.find((x) => x.key === p.dataKey);
          return (
            <li key={String(p.dataKey)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden="true" />
                {s?.label ?? String(p.dataKey)}
              </span>
              <span className="font-semibold tabular-nums">{formatExact(p.value)}</span>
            </li>
          );
        })}
      </ul>
    </TooltipBox>
  );
}

/** Daily activity. Each point is a send day (UTC); later opens, clicks and bounces count on that day. */
export function EmailTrendChart({ trend }: { trend: TrendPoint[] }) {
  const [on, setOn] = useState<SeriesKey[]>(DEFAULT_ON);
  const hasData = useMemo(() => trend.some((t) => t.sent > 0), [trend]);
  const toggle = (k: SeriesKey) => setOn((prev) => (prev.includes(k) ? (prev.length > 1 ? prev.filter((x) => x !== k) : prev) : [...prev, k]));
  const summary = `Daily email activity by send date: ${formatExact(trend.reduce((n, t) => n + t.sent, 0))} sent over ${trend.length} days.`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose which lines to show">
        {SERIES.map((s) => {
          const active = on.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(s.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-foreground/30 bg-secondary font-medium" : "border-border text-muted-foreground hover:bg-secondary/60",
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: active ? s.color : "transparent", boxShadow: `inset 0 0 0 1.5px ${s.color}` }}
                aria-hidden="true"
              />
              {s.label}
            </button>
          );
        })}
      </div>
      {!hasData ? (
        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-muted-foreground">
          No campaign messages in this period.
        </div>
      ) : (
        <div className="h-72 w-full" role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="date" tickFormatter={dayLabel} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" minTickGap={24} />
              <YAxis allowDecimals={false} tickFormatter={(v: number) => formatCompact(v)} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={44} />
              <Tooltip content={<ChartTooltip />} />
              {SERIES.filter((s) => on.includes(s.key)).map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray={s.dash}
                  dot={trend.length <= 14}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function AgentTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const v = (k: string) => payload.find((p) => p.dataKey === k)?.value ?? 0;
  return (
    <TooltipBox label={label}>
      <p>Runs: {formatExact(v("runs"))}</p>
      <p>Cost: {formatInr(v("costInr"))}</p>
    </TooltipBox>
  );
}

/** Email agent runs (bars) and AI cost in rupees (line) per day. */
export function AgentTrendChart({ trend }: { trend: AgentAnalytics["trend"] }) {
  if (!trend.some((t) => t.runs > 0)) return <p className="text-sm text-muted-foreground">No runs in this period.</p>;
  return (
    <div className="h-56 w-full" role="img" aria-label={`Agent runs and cost per day: ${formatExact(trend.reduce((n, t) => n + t.runs, 0))} runs.`}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis dataKey="date" tickFormatter={dayLabel} tick={{ fontSize: 11 }} minTickGap={24} />
          <YAxis yAxisId="runs" allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
          <YAxis yAxisId="cost" orientation="right" tick={{ fontSize: 11 }} width={48} tickFormatter={(v: number) => `₹${v < 1 ? v.toFixed(2) : Math.round(v)}`} />
          <Tooltip content={<AgentTooltip />} />
          <Bar yAxisId="runs" dataKey="runs" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} />
          <Line yAxisId="cost" dataKey="costInr" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} type="monotone" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
