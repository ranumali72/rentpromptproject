"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpDown,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Megaphone,
  MousePointerClick,
  Search,
  Ticket,
  UserCheck,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { KpiTile, KpiTileSkeleton } from "../health/KpiTile";
import { cn } from "@/lib/utils";
import {
  BACKEND_URL,
  STATUS_BADGE,
  fmt,
  fmtPct,
  useAnnouncementAnalytics,
  type AnnouncementMetrics,
  type AnnouncementReport,
  type AnnouncementRow,
  type AnnouncementTrendPoint,
} from "./useAnnouncementAnalytics";

/**
 * Admin analytics → Announcements. Everything the dashboard knows about each top bar and
 * pop-up: reach (views, unique viewers), engagement (clicks, CTR, coupon copies), fatigue
 * (dismissals, dismiss rate), who saw it (signed-in vs guest, device) and a daily trend —
 * for all announcements together and, expanded, for each one.
 */

type SortKey = "title" | "status" | "impressions" | "uniqueViewers" | "clicks" | "ctr" | "dismissals" | "dismissRate" | "couponCopies";

const SERIES = [
  { key: "impressions", label: "Views", color: "#6366f1" },
  { key: "uniqueViewers", label: "New unique viewers", color: "#10b981" },
  { key: "clicks", label: "Clicks", color: "#f59e0b" },
  { key: "dismissals", label: "Dismissals", color: "#ef4444" },
] as const;

function TrendChart({ trend, height = 260 }: { trend: AnnouncementTrendPoint[]; height?: number }) {
  const hasData = trend.some((t) => t.impressions || t.clicks || t.dismissals);
  if (!hasData) {
    return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">No activity in this range yet.</div>;
  }
  return (
    <div style={{ height }} role="img" aria-label="Daily views, new unique viewers, clicks and dismissals">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.key} id={`ann-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" minTickGap={16} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <Tooltip
            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {SERIES.map((s) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} fill={`url(#ann-${s.key})`} strokeWidth={2} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function SplitBars({ title, parts }: { title: string; parts: Array<{ label: string; value: number; color: string }> }) {
  const total = parts.reduce((n, p) => n + p.value, 0);
  return (
    <div className="rounded-lg border bg-card/50 p-4">
      <p className="mb-3 text-xs font-medium text-muted-foreground">{title}</p>
      <div className="mb-3 flex h-2.5 w-full overflow-hidden rounded-full bg-secondary/20">
        {parts.map((p) => (
          <div key={p.label} className={p.color} style={{ width: total ? `${(p.value / total) * 100}%` : 0 }} />
        ))}
      </div>
      <ul className="space-y-1.5 text-xs">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={cn("h-2 w-2 rounded-full", p.color)} aria-hidden />
              {p.label}
            </span>
            <span className="font-semibold">
              {fmt(p.value)} <span className="font-normal text-muted-foreground">({total ? fmtPct((p.value / total) * 100) : "0%"})</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Breakdown({ m }: { m: AnnouncementMetrics }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <SplitBars
        title="Who saw it"
        parts={[
          { label: "Signed in", value: m.impressionsSignedIn, color: "bg-indigo-500" },
          { label: "Signed out", value: m.impressionsGuest, color: "bg-slate-400" },
        ]}
      />
      <SplitBars
        title="Device"
        parts={[
          { label: "Mobile", value: m.impressionsMobile, color: "bg-emerald-500" },
          { label: "Tablet", value: m.impressionsTablet, color: "bg-amber-500" },
          { label: "Desktop", value: m.impressionsDesktop, color: "bg-blue-500" },
        ]}
      />
      <SplitBars
        title="What people did"
        parts={[
          { label: "Primary button", value: m.primaryClicks, color: "bg-violet-500" },
          { label: "Secondary link", value: m.secondaryClicks, color: "bg-fuchsia-400" },
          { label: "Copied coupon", value: m.couponCopies, color: "bg-teal-500" },
          { label: "Dismissed", value: m.dismissals, color: "bg-red-500" },
        ]}
      />
    </div>
  );
}

/** "30 Sep 2026" from a UTC day, without shifting it into the viewer's timezone. */
const utcDayLabel = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function KpiTiles({ report }: { report: AnnouncementReport }) {
  const t = report.totals;
  const people = "Recognised people only: signed-in users, and visitors who accepted analytics cookies.";
  const tiles = [
    { label: "Views", value: fmt(t.impressions), info: "Showings, counted once per visitor per day (every page and tab that day is one view). Bots are excluded.", icon: Eye, color: "bg-blue-500/10 text-blue-500" },
    { label: "Unique reach", value: fmt(t.uniqueViewers), info: `People seeing an announcement for the first time ever, summed per announcement (one person who saw two counts twice). ${people} Visitors who declined analytics cookies get a new id each day, so they are counted in Views but cannot be counted as people.`, icon: UserCheck, color: "bg-emerald-500/10 text-emerald-500" },
    { label: `Clicks · ${fmtPct(t.ctr)} CTR`, value: fmt(t.clicks), info: "Primary button and secondary link clicks, once per person per day. CTR = clicks per 100 views.", icon: MousePointerClick, color: "bg-violet-500/10 text-violet-500" },
    { label: `Converted · ${fmtPct(t.conversionRate)}`, value: fmt(t.uniqueClickers), info: `People who clicked a button or link, or copied the coupon, for the first time in this range. The % is: of the people first reached in this range, how many did so. ${people}`, icon: UserCheck, color: "bg-indigo-500/10 text-indigo-500" },
    { label: `Dismissals · ${fmtPct(t.dismissRate)}`, value: fmt(t.dismissals), info: "Times the close button was used, once per person per day, per 100 views.", icon: XCircle, color: "bg-red-500/10 text-red-500" },
    { label: "People who dismissed", value: fmt(t.uniqueDismissers), info: `People who closed an announcement for the first time in this range. ${people}`, icon: UserX, color: "bg-rose-500/10 text-rose-500" },
    { label: "Coupon copies", value: fmt(t.couponCopies), info: "Discount codes copied with the copy button, once per person per day.", icon: Ticket, color: "bg-teal-500/10 text-teal-500" },
    { label: "Live now", value: `${t.live} / ${t.announcements}`, info: "Announcements live right now / all announcements.", icon: Megaphone, color: "bg-primary/10 text-primary" },
  ];
  // Absent from a backend older than this page, while a deploy rolls out.
  const covered = report.window;
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((k) => (
          <KpiTile key={k.label} label={k.label} value={k.value} icon={k.icon} color={k.color} info={k.info} />
        ))}
      </div>
      {covered && (
        <p className="text-[11px] text-muted-foreground" data-testid="announcement-report-window">
          {covered.from ? `${utcDayLabel(covered.from)} – ${utcDayLabel(covered.to)}` : `All time up to ${utcDayLabel(covered.to)}`} (UTC
          days). People counts cover {fmt(t.impressionsIdentified)} of {fmt(t.impressions)} views; the rest came from visitors who
          declined analytics cookies.
        </p>
      )}
    </div>
  );
}

function RowDetail({ row, range }: { row: AnnouncementRow; range: string }) {
  const { data, isLoading } = useAnnouncementAnalytics(range, row.id);
  return (
    <div className="space-y-4 bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {row.placement === "modal" ? "Pop-up" : "Top bar"} · {row.template ?? "standard"} · priority {row.priority}
          {row.startAt && ` · from ${new Date(row.startAt).toLocaleString()}`}
          {row.endAt && ` · until ${new Date(row.endAt).toLocaleString()}`}
        </span>
        {row.status !== "deleted" && (
          <a
            href={`${BACKEND_URL}/admin/collections/announcements/${row.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            Edit announcement <ExternalLink className="h-3 w-3" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      {isLoading || !data ? <Skeleton className="h-48 w-full" /> : <TrendChart trend={data.trend} height={200} />}
      <Breakdown m={row} />
    </div>
  );
}

export function toCsv(rows: AnnouncementRow[]): string {
  const cols: Array<[string, (r: AnnouncementRow) => string | number]> = [
    ["Title", (r) => r.title],
    ["Status", (r) => r.status],
    ["Placement", (r) => r.placement],
    ["Template", (r) => r.template ?? ""],
    ["Priority", (r) => r.priority],
    ["Starts", (r) => r.startAt ?? ""],
    ["Ends", (r) => r.endAt ?? ""],
    ["Views", (r) => r.impressions],
    ["Unique viewers", (r) => r.uniqueViewers],
    ["Views signed in", (r) => r.impressionsSignedIn],
    ["Views signed out", (r) => r.impressionsGuest],
    ["Views mobile", (r) => r.impressionsMobile],
    ["Views tablet", (r) => r.impressionsTablet],
    ["Views desktop", (r) => r.impressionsDesktop],
    ["Views from recognised people", (r) => r.impressionsIdentified],
    ["Primary clicks", (r) => r.primaryClicks],
    ["Secondary clicks", (r) => r.secondaryClicks],
    ["CTR %", (r) => r.ctr],
    ["People who converted (click or coupon copy)", (r) => r.uniqueClickers],
    ["Coupon copies", (r) => r.couponCopies],
    ["Dismissals", (r) => r.dismissals],
    ["Dismiss rate %", (r) => r.dismissRate],
    ["People who dismissed", (r) => r.uniqueDismissers],
  ];
  // Quote every cell; neutralise a leading =, +, -, @, tab or CR (OWASP CSV injection) so a title
  // can never run as a spreadsheet formula.
  const cell = (v: string | number) => {
    const s = String(v);
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  // The BOM makes Excel read UTF-8 (emoji, em dashes, ₹) correctly, like the other exports.
  return "\uFEFF" + [cols.map(([h]) => cell(h)).join(","), ...rows.map((r) => cols.map(([, get]) => cell(get(r))).join(","))].join("\r\n");
}

const TEMPLATE_LABELS: Record<string, string> = {
  standard: "Standard",
  discount: "Discount / offer",
  model_launch: "New model",
  model_update: "Model update",
  feature_launch: "Feature launch",
  maintenance: "Maintenance",
};

type Filters = { status: string; placement: string; template: string; q: string; from: string; to: string };

const DAY_PARAM = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Filters live in the URL (?status=&placement=&template=&q=&from=&to=), so a filtered report
 * can be shared or bookmarked, and the Export button in the page header exports exactly what
 * is shown. `from`/`to` (custom dates) override the page's preset date range while set.
 */
/**
 * The query string most recently requested by a filter change that the router has not applied
 * yet. router.replace() lands asynchronously, so building each change on the rendered
 * `params` would let two quick changes (pick a template, then type a search) overwrite each
 * other. Changes build on this instead, and it clears once the URL catches up.
 */
let pendingQuery: { pathname: string; query: string } | null = null;

function useAnnouncementFilters(): [Filters, (changes: Partial<Filters>) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (pendingQuery && (pendingQuery.pathname !== pathname || pendingQuery.query === params.toString())) pendingQuery = null;
  }, [params, pathname]);
  const day = (key: string) => {
    const v = params.get(key) || "";
    return DAY_PARAM.test(v) ? v : "";
  };
  const filters: Filters = {
    status: params.get("status") || "all",
    placement: params.get("placement") || "all",
    template: params.get("template") || "all",
    q: params.get("q") || "",
    from: day("from"),
    to: day("to"),
  };
  const set = (changes: Partial<Filters>) => {
    const base = pendingQuery?.pathname === pathname ? pendingQuery.query : params.toString();
    const next = new URLSearchParams(base);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === "all") next.delete(key);
      else next.set(key, value);
    }
    pendingQuery = { pathname, query: next.toString() };
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  return [filters, set];
}

/** The window the report covers: the custom dates when both are set, else the page's preset. */
function effectiveRange(range: string, f: Filters): string {
  return f.from && f.to ? `${f.from}..${f.to}` : range;
}

/** Local calendar day → "YYYY-MM-DD" (the day the admin clicked, not its UTC instant). */
const toDayParam = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromDayParam = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const dayLabel = (s: string) => fromDayParam(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/**
 * Custom date range: the shared Calendar in a Popover. Applies once both ends are picked;
 * the clear button returns to the page's preset range.
 */
function DateRangeFilter({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(undefined);
  const active = Boolean(from && to);
  const today = new Date();

  return (
    <div className="flex items-center gap-1">
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setDraft(active ? { from: fromDayParam(from), to: fromDayParam(to) } : undefined);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn("h-9 w-full justify-start gap-2 px-3 font-normal lg:w-auto", !active && "text-muted-foreground")}
            aria-label={active ? `Custom dates: ${dayLabel(from)} to ${dayLabel(to)}. Change` : "Pick custom dates"}
            data-testid="announcement-date-range"
          >
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{active ? `${dayLabel(from)} – ${dayLabel(to)}` : "Custom dates"}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto p-0">
          <Calendar
            mode="range"
            numberOfMonths={1}
            selected={draft}
            defaultMonth={draft?.from ?? today}
            disabled={{ after: today }}
            onSelect={(range: DateRange | undefined) => {
              setDraft(range);
              if (range?.from && range?.to && range.from.getTime() !== range.to.getTime()) {
                onChange(toDayParam(range.from), toDayParam(range.to));
                setOpen(false);
              }
            }}
          />
          <div className="flex items-center justify-between gap-2 border-t p-2">
            <p className="text-[11px] text-muted-foreground">Up to 366 days · UTC</p>
            <Button
              size="sm"
              variant="ghost"
              className="h-7"
              disabled={!draft?.from}
              onClick={() => {
                // A single day: the first click alone.
                if (draft?.from) {
                  onChange(toDayParam(draft.from), toDayParam(draft.to ?? draft.from));
                  setOpen(false);
                }
              }}
            >
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      {active && (
        <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" aria-label="Clear custom dates" onClick={() => onChange("", "")}>
          <X className="h-4 w-4" aria-hidden />
        </Button>
      )}
    </div>
  );
}

function applyFilters(rows: AnnouncementRow[], f: Pick<Filters, "status" | "placement" | "template" | "q">): AnnouncementRow[] {
  const q = f.q.trim().toLowerCase();
  return rows.filter(
    (r) =>
      (f.status === "all" || r.status === f.status) &&
      (f.placement === "all" || r.placement === f.placement) &&
      (f.template === "all" || (r.template ?? "standard") === f.template) &&
      (!q || r.title.toLowerCase().includes(q)),
  );
}

export function AnnouncementExportButton({ range: presetRange }: { range: string }) {
  const [filters] = useAnnouncementFilters();
  const range = effectiveRange(presetRange, filters);
  const { data } = useAnnouncementAnalytics(range);
  const rows = data ? applyFilters(data.announcements, filters) : [];
  return (
    <Button
      variant="outline"
      className="h-12 gap-2"
      disabled={!rows.length}
      onClick={() => {
        const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `announcements_${range}_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      <Download className="h-4 w-4" aria-hidden /> Export CSV
    </Button>
  );
}

/**
 * Title search. Typing updates the box at once and the URL (and so the table) 200ms after the
 * last keystroke; the URL value flows back in only when nothing typed is still waiting, so a
 * lagging URL can never overwrite what is being typed.
 */
function SearchFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  const waiting = useRef<string | null>(null);
  useEffect(() => {
    if (waiting.current === null) setText(value);
    else if (waiting.current === value) waiting.current = null;
  }, [value]);
  useEffect(() => {
    if (waiting.current === null || waiting.current === value) return;
    const t = setTimeout(() => onChange(text), 200);
    return () => clearTimeout(t);
  }, [text, value, onChange]);
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
      <Input
        value={text}
        onChange={(e) => {
          waiting.current = e.target.value;
          setText(e.target.value);
        }}
        placeholder="Search announcements"
        aria-label="Search announcements"
        className="h-9 pl-8 lg:w-56"
      />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<[string, string]>;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full lg:w-40" aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function AnnouncementAnalyticsView({ range: presetRange }: { range: string }) {
  const [filters, setFilters] = useAnnouncementFilters();
  const setFilter = (key: keyof Filters, value: string) => setFilters({ [key]: value });
  const range = effectiveRange(presetRange, filters);
  const { data, isLoading, error } = useAnnouncementAnalytics(range);

  // Picking a preset in the page's date menu replaces custom dates, so the two never disagree.
  const lastPreset = useRef(presetRange);
  useEffect(() => {
    if (lastPreset.current === presetRange) return;
    lastPreset.current = presetRange;
    if (filters.from || filters.to) setFilters({ from: "", to: "" });
  }, [presetRange, filters.from, filters.to, setFilters]);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "impressions", dir: "desc" });
  const [open, setOpen] = useState<string | null>(null);

  const { status, placement, template, q } = filters;
  const rows = useMemo(() => {
    const list = applyFilters(data?.announcements ?? [], { status, placement, template, q });
    const mul = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) =>
      sort.key === "title" || sort.key === "status"
        ? mul * String(a[sort.key]).localeCompare(String(b[sort.key]))
        : mul * ((a[sort.key] as number) - (b[sort.key] as number)),
    );
  }, [data, status, placement, template, q, sort]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <KpiTileSkeleton key={i} />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }
  if (error || !data) {
    return <Card className="p-8 text-center text-sm text-muted-foreground">{(error as Error)?.message ?? "No data."}</Card>;
  }

  const filtered = status !== "all" || placement !== "all" || template !== "all" || !!q;
  const header = (key: SortKey, label: string, align: "left" | "right" = "right") => (
    <TableHead
      className={align === "right" ? "text-right" : "text-left"}
      aria-sort={sort.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }))}
        className="inline-flex items-center gap-1 hover:text-foreground"
        aria-label={`Sort by ${label}`}
      >
        {label}
        <ArrowUpDown className={cn("h-3 w-3", sort.key === key ? "opacity-100" : "opacity-40")} aria-hidden />
      </button>
    </TableHead>
  );

  return (
    <div className="space-y-6" data-testid="announcement-analytics">
      <KpiTiles report={data} />

      <Card className="p-5">
        <h3 className="mb-1 text-base font-semibold">Daily activity</h3>
        <p className="mb-4 text-xs text-muted-foreground">
          All announcements{filters.from && filters.to ? `, ${dayLabel(filters.from)} – ${dayLabel(filters.to)}` : ""}. Days in UTC.
        </p>
        <TrendChart trend={data.trend} />
      </Card>

      <Breakdown m={data.totals} />

      <Card>
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-semibold">Announcements</h3>
            <p className="text-xs text-muted-foreground">
              {filtered ? `${rows.length} of ${data.announcements.length} match the filters · ` : ""}Click a row for its own trend and breakdown.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex">
            <DateRangeFilter from={filters.from} to={filters.to} onChange={(from, to) => setFilters({ from, to })} />
            <SearchFilter value={q} onChange={(v) => setFilter("q", v)} />
            <FilterSelect
              label="Filter by status"
              value={status}
              onChange={(v) => setFilter("status", v)}
              options={[
                ["all", "All statuses"],
                ["live", "Live"],
                ["scheduled", "Scheduled"],
                ["expired", "Expired"],
                ["disabled", "Disabled"],
                ["deleted", "Deleted"],
              ]}
            />
            <FilterSelect
              label="Filter by placement"
              value={placement}
              onChange={(v) => setFilter("placement", v)}
              options={[
                ["all", "Bars & pop-ups"],
                ["bar", "Top bars"],
                ["modal", "Pop-ups"],
              ]}
            />
            <FilterSelect
              label="Filter by template"
              value={template}
              onChange={(v) => setFilter("template", v)}
              options={[["all", "All templates"], ...Object.entries(TEMPLATE_LABELS)]}
            />
          </div>
        </div>

        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">
                <span className="sr-only">Details</span>
              </TableHead>
              {header("title", "Announcement", "left")}
              {header("status", "Status", "left")}
              {header("impressions", "Views")}
              {header("uniqueViewers", "Unique")}
              {header("clicks", "Clicks")}
              {header("ctr", "CTR")}
              {header("couponCopies", "Coupons")}
              {header("dismissals", "Dismissed")}
              {header("dismissRate", "Dismiss rate")}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="p-8 text-center text-muted-foreground">
                  No announcements match.
                </TableCell>
              </TableRow>
            )}
            {rows.map((r) => {
              const expanded = open === r.id;
              return (
                <Fragment key={r.id}>
                  <TableRow>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => setOpen(expanded ? null : r.id)}
                        aria-expanded={expanded}
                        aria-label={`${expanded ? "Hide" : "Show"} details for ${r.title}`}
                        className="rounded p-1 hover:bg-muted"
                      >
                        {expanded ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />}
                      </button>
                    </TableCell>
                    <TableCell className="max-w-[280px]">
                      <div className="truncate font-medium" title={r.title}>
                        {r.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {r.placement === "modal" ? "Pop-up" : "Top bar"} · {TEMPLATE_LABELS[r.template ?? "standard"] ?? r.template}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[r.status]} className="capitalize">
                        {r.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(r.impressions)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(r.uniqueViewers)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(r.clicks)}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{fmtPct(r.ctr)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(r.couponCopies)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(r.dismissals)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtPct(r.dismissRate)}</TableCell>
                  </TableRow>
                  {expanded && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={10} className="p-0">
                        <RowDetail row={r} range={range} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <p className="text-[11px] text-muted-foreground">
        Report generated {new Date(data.generatedAt).toLocaleString()} · refreshed at most once a minute. Views count once per
        visitor per day; bots are excluded.
      </p>
    </div>
  );
}
