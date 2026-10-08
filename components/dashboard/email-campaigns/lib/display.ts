// Pure display helpers for the email campaigns UI (no React, type-only imports: node:test loads this file directly).
import type {
  AgentAnalytics,
  AnalyticsParams,
  AudienceConfig,
  CampaignAnalytics,
  CampaignCategory,
  CampaignCounts,
  CampaignStatus,
  EngineStatus,
  Rates,
  RecipientStatus,
  TriState,
} from "../api";

/* ---------------- Numbers ---------------- */

const UNITS = [
  { sym: "k", size: 1e3 },
  { sym: "M", size: 1e6 },
  { sym: "B", size: 1e9 },
] as const;

/** 1250 -> "1.3k", 12_500 -> "12.5k", 1_200_000 -> "1.2M". Same rules as the backend formatCompact. */
export function formatCompact(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "0";
  if (n < 0) return `-${formatCompact(-n)}`;
  if (n < 1000) return String(Math.round(n));
  const round = (v: number) => (v < 100 ? Math.round(v * 10) / 10 : Math.round(v));
  let i = 0;
  let r = round(n / UNITS[i].size);
  while (r >= 1000 && i < UNITS.length - 1) {
    i += 1;
    r = round(n / UNITS[i].size);
  }
  return `${r}${UNITS[i].sym}`;
}

/** 12345 -> "12,345" (always en-US so server and client agree). */
export function formatExact(n: unknown): string {
  return typeof n === "number" && Number.isFinite(n) ? n.toLocaleString("en-US") : "0";
}

/** Input is a FRACTION (0..1) as returned by the API rates; returns e.g. "12.5%" or "12%". */
export function formatPct(fraction: unknown): string {
  if (typeof fraction !== "number" || !Number.isFinite(fraction)) return "0%";
  return `${Math.round(fraction * 1000) / 10}%`;
}

/* ---------------- Dates and time ---------------- */

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** 4 -> "4s", 90 -> "1 min", 7300 -> "2 h". Null/negative/NaN -> "unknown time". */
export function formatAge(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "unknown time";
  const s = Math.floor(seconds);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  return `${Math.floor(s / 3600)} h`;
}

/* ---------------- Labels ---------------- */

export type BadgeVariant = "success" | "processing" | "pending" | "warning" | "failed" | "secondary";

export const STATUS_BADGE: Record<CampaignStatus, BadgeVariant> = {
  draft: "pending",
  scheduled: "processing",
  preparing: "processing",
  sending: "processing",
  paused: "warning",
  completed: "success",
  cancelled: "secondary",
  failed: "failed",
};

/** Explicit token classes per chip kind (the shared Badge success/warning/processing variants are not usable here). */
export const BADGE_CHIP: Record<BadgeVariant, string> = {
  success: "border-status-success/30 bg-status-success/15 text-status-success",
  warning: "border-status-warning/30 bg-status-warning/15 text-status-warning",
  processing: "border-status-info/30 bg-status-info/15 text-status-info",
  failed: "border-destructive/30 bg-destructive/15 text-destructive",
  pending: "border-border bg-muted text-muted-foreground",
  secondary: "border-border bg-muted text-muted-foreground",
};

export const STATUS_LABEL: Record<CampaignStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  preparing: "Preparing",
  sending: "Sending",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

export const RECIPIENT_STATUS_BADGE: Record<RecipientStatus, BadgeVariant> = {
  pending: "pending",
  sending: "processing",
  sent: "success",
  skipped: "warning",
  failed: "failed",
};

export const CATEGORY_LABEL: Record<CampaignCategory, string> = {
  promotional: "Promotional",
  lifecycle: "Lifecycle",
  digest: "Digest",
  service: "Service",
};

export const CHANNEL_LABEL = { email: "Email", in_app: "In-app" } as const;

export const SKIP_REASON_LABEL: Record<string, string> = {
  unsubscribed: "Unsubscribed",
  suppressed: "Bounced or reported spam before",
  blocked_account: "Blocked account",
  no_longer_eligible: "No longer in audience",
  frequency_cap: "Weekly limit reached",
  invalid_email: "Invalid email",
  email_channel_off: "In-app only",
  campaign_cancelled: "Campaign cancelled",
  type_cooldown: "Got this type recently",
  type_max_reached: "Max for this type",
  excluded_domain: "Test address",
};

export const AUDIENCE_ROLE_LABEL = { user: "User", entUser: "Enterprise user", entAdmin: "Enterprise admin", admin: "Admin" } as const;
export const AUDIENCE_PROVIDER_LABEL = { email: "Email", google: "Google", github: "GitHub", phone: "Phone" } as const;

export const labelFor = (map: Record<string, string>, key: string | null | undefined) => (key ? (map[key] ?? key.replace(/_/g, " ")) : "-");

/* ---------------- Action guards (the server enforces the real rules) ---------------- */

export const CAN_EDIT = (s: CampaignStatus) => s === "draft" || s === "paused";
export const CAN_LAUNCH = (s: CampaignStatus) => s === "draft";
export const CAN_PAUSE = (s: CampaignStatus) => s === "scheduled" || s === "preparing" || s === "sending";
export const CAN_RESUME = (s: CampaignStatus) => s === "paused";
export const CAN_CANCEL = (s: CampaignStatus) => s === "draft" || s === "scheduled" || s === "preparing" || s === "sending" || s === "paused";

/* ---------------- Campaign types ---------------- */

/** Label shown for a campaign type key the server's type list does not know. */
export const UNKNOWN_TYPE_LABEL = "Unknown type";

export interface TypeMetaLike {
  types?: ReadonlyArray<{ key: string; label: string }> | null;
}

/** Display label for a campaign type key: live type label, else a generic fallback. */
export function typeLabel(meta: TypeMetaLike | null | undefined, type: string | null | undefined): string {
  if (!type) return "-";
  const live = meta?.types?.find((t) => t.key === type)?.label;
  if (live) return live;
  return UNKNOWN_TYPE_LABEL;
}

/** "Once per 14d · max 2/person"; empty string when neither applies. */
export function formatCaps(cooldownDays?: number, maxPerUser?: number): string {
  const parts: string[] = [];
  if (typeof cooldownDays === "number" && cooldownDays > 0) parts.push(`Once per ${cooldownDays}d`);
  if (typeof maxPerUser === "number" && maxPerUser > 0) parts.push(`max ${maxPerUser}/person`);
  return parts.join(" · ");
}

/* ---------------- Colour (house email design) ---------------- */

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
export const isHexColor = (v: unknown): v is string => typeof v === "string" && HEX_RE.test(v);

/** Minimum contrast for the button label on the brand colour (WCAG AA for normal text). */
export const MIN_BUTTON_CONTRAST = 4.5;

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Contrast of white button text on the brand colour, or null when the colour is not a valid #RRGGBB. */
export function whiteTextContrast(brandColor: string): number | null {
  return isHexColor(brandColor) ? contrastRatio("#ffffff", brandColor) : null;
}

/* ---------------- Status line ---------------- */

export type StatusLineTone = "info" | "warn" | "error";
export interface StatusLine {
  text: string;
  tone: StatusLineTone;
}

/** After this long past the send time with a healthy sender, say it is taking longer than expected. */
export const WAIT_TOO_LONG_MS = 2 * 60_000;

const isBad = (e: EngineStatus) => e.health === "stale" || e.health === "never" || e.health === "disabled";
const badTone = (e: EngineStatus): StatusLineTone => (e.health === "disabled" ? "warn" : "error");

/**
 * Plain-language line for a non-terminal campaign. Returns null when nothing useful can be said
 * (terminal states, and "paused", whose reason the page already shows).
 */
export function campaignStatusLine(input: {
  status: string;
  sendAt: string | null | undefined;
  now: number;
  engine: EngineStatus | null | undefined;
  pending?: number | null;
}): StatusLine | null {
  const { status, sendAt, now, engine, pending } = input;
  const sendMs = sendAt ? new Date(sendAt).getTime() : NaN;
  const hasSendAt = Number.isFinite(sendMs);

  if (status === "scheduled") {
    if (hasSendAt && sendMs > now) {
      const base = `Sends at ${formatDateTime(sendAt)}.`;
      if (engine && isBad(engine)) return { text: `${base} ${engine.message}`, tone: badTone(engine) };
      return { text: base, tone: "info" };
    }
    if (!engine) return { text: "Starting shortly.", tone: "info" };
    if (isBad(engine)) return { text: engine.message, tone: badTone(engine) };
    if (engine.health === "ok" && hasSendAt && now - sendMs > WAIT_TOO_LONG_MS) {
      return { text: `Waiting longer than expected: ${engine.message}`, tone: "warn" };
    }
    return { text: `Starting shortly (sender ran ${formatAge(engine.secondsSinceLastTick)} ago).`, tone: "info" };
  }

  if (status === "preparing" || status === "sending") {
    if (engine && isBad(engine)) return { text: engine.message, tone: badTone(engine) };
    if (status === "preparing") return { text: "Preparing recipients…", tone: "info" };
    return {
      text: typeof pending === "number" && pending >= 0 ? `Sending · ${formatCompact(pending)} left` : "Sending in batches.",
      tone: "info",
    };
  }

  return null;
}

/* ---------------- Analytics helpers ---------------- */

export const ANALYTICS_HREF = "/dashboard/analytics/admin/view/email-campaigns";
export const MANAGE_HREF = "/dashboard/email-campaigns";
export const SETTINGS_HREF = "/dashboard/email-campaigns?tab=settings";

const DAY_MS = 86_400_000;
/** Longest custom range the email analytics endpoints accept. */
const MAX_SPAN_DAYS = 366;
const BACKEND_PRESETS: readonly string[] = ["24h", "7d", "30d", "90d", "all"];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The shared admin analytics filter (app/hooks/use-analytics), structurally. */
export interface WindowFilter {
  range: string;
  from?: string;
  to?: string;
  tz?: string;
}

/** Calendar day (YYYY-MM-DD) of an instant in `tz`; UTC when `tz` is missing or not a valid zone. */
function dayIn(ms: number, tz?: string): string {
  if (tz && tz !== "UTC") {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
    } catch {
      /* invalid zone: fall through to UTC */
    }
  }
  return utcDay(ms);
}

/** Pure calendar arithmetic on a YYYY-MM-DD string. */
const addDays = (day: string, n: number) => utcDay(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS);

/**
 * The shared analytics filter as the email endpoints' query: range/from/to plus the filter's `tz` (the server buckets
 * whole calendar days in that zone, UTC when omitted). Presets they lack (60d, 180d, 365d) become a custom day range
 * ending today in `tz`; a custom range is clamped to today (in `tz`) and to its last 366 days.
 */
export function windowToParams(f: WindowFilter, now: number = Date.now()): AnalyticsParams {
  const tz = f.tz ? { tz: f.tz } : {};
  const today = dayIn(now, f.tz);
  if (f.range === "custom" && f.from && f.to && DAY_RE.test(f.from) && DAY_RE.test(f.to)) {
    const to = f.to > today ? today : f.to;
    const earliest = addDays(to, -(MAX_SPAN_DAYS - 1));
    const from = f.from > to ? to : f.from < earliest ? earliest : f.from;
    return { range: "custom", from, to, ...tz };
  }
  if (BACKEND_PRESETS.includes(f.range)) return { range: f.range as AnalyticsParams["range"], ...tz };
  const days = /^(\d+)d$/.exec(f.range);
  const span = days ? Math.min(Number(days[1]), MAX_SPAN_DAYS) : 0;
  if (span > 0) return { range: "custom", from: addDays(today, -(span - 1)), to: today, ...tz };
  return { range: "30d", ...tz };
}

/** The `filters` block of an analytics response (the time-zone fields are absent on older servers). */
export interface ReportFilters {
  from: string;
  to: string;
  tz?: string;
  fromDay?: string;
  toDay?: string;
  bucketing?: string;
}

/**
 * The window a report covers, in the shape `windowText` (app/hooks/use-analytics) reads: the response's inclusive
 * calendar days in its `tz` (`fromDay`/`toDay`) and `bucketing`, or the rolling 24 hours. Responses without the
 * time-zone fields are read as UTC days from the ISO instants (`to` exclusive).
 */
export function reportWindow(range: string, filters: ReportFilters | null | undefined) {
  if (!filters) return null;
  const tz = filters.tz || "UTC";
  if (range === "24h") return { range, tz };
  if (filters.fromDay && filters.toDay && DAY_RE.test(filters.fromDay) && DAY_RE.test(filters.toDay)) {
    return { range, tz, from: filters.fromDay, to: filters.toDay, bucketing: filters.bucketing || (tz === "UTC" ? "utc-day" : "tz-day") };
  }
  const from = Date.parse(filters.from);
  const to = Date.parse(filters.to);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
  return { range, tz, from: utcDay(from), to: utcDay(Math.max(from, to - 1)), bucketing: "utc-day" };
}

export type MetricKey = "sent" | "delivered" | "opened" | "clicked" | "bounced" | "complained" | "unsubscribed";

export interface MetricDef {
  key: MetricKey;
  label: string;
  /** What is being counted, in plain words. */
  what: string;
  /** What the percentage is measured against. */
  denominator: string;
  /** Extra caveat, if any. */
  caveat?: string;
}

export const METRICS: Record<MetricKey, MetricDef> = {
  sent: {
    key: "sent",
    label: "Sent",
    what: "Emails we handed to the email provider (Resend) during this period. Counted on the day they were sent.",
    denominator: "No percentage: this is the starting point for the other rates.",
  },
  delivered: {
    key: "delivered",
    label: "Delivered",
    what: "Emails the recipient's mail server accepted. An open or a click also counts as delivered, even if the delivery notice was lost.",
    denominator: "Delivered / sent.",
    caveat: "Emails sent in the last few minutes may still be on their way, so this rate climbs a little after each send.",
  },
  opened: {
    key: "opened",
    label: "Opened (est.)",
    what: "People who opened the email at least once. A person who opens it five times is counted once.",
    denominator: "Unique opens / delivered.",
    caveat: "Approximate. Apple Mail and some security scanners load emails automatically, which inflates opens. Clicks are the more reliable signal.",
  },
  clicked: {
    key: "clicked",
    label: "Clicked",
    what: "People who clicked a link in the email at least once. Repeat clicks by the same person are counted once.",
    denominator: "Unique clicks / delivered.",
    caveat: "Link-scanning security tools can add a few clicks that no human made.",
  },
  bounced: {
    key: "bounced",
    label: "Bounced",
    what: "Emails that could not be delivered, for example because the address does not exist or the inbox is full.",
    denominator: "Bounced / sent.",
    caveat: "Keep this under 2%. Permanent bounces are blocked from future sends automatically.",
  },
  complained: {
    key: "complained",
    label: "Spam reports",
    what: "People who pressed 'Report spam'. They are unsubscribed from all campaigns straight away.",
    denominator: "Spam reports / delivered.",
    caveat: "Keep this under 0.1%. High values hurt delivery for every email we send.",
  },
  unsubscribed: {
    key: "unsubscribed",
    label: "Unsubscribed",
    what: "People who used the unsubscribe link in one of these emails.",
    denominator: "Unsubscribes / delivered.",
  },
};

/** Traffic-light thresholds for the two numbers that can damage sender reputation. */
export type Tone = "good" | "warn" | "bad" | "neutral";
export function bounceTone(rate: number, sent: number): Tone {
  if (sent < 50) return "neutral";
  return rate >= 0.05 ? "bad" : rate >= 0.02 ? "warn" : "good";
}
export function complaintTone(rate: number, delivered: number): Tone {
  if (delivered < 50) return "neutral";
  return rate >= 0.003 ? "bad" : rate >= 0.001 ? "warn" : "good";
}
/** 1% is where the agent's own health check starts warning; 2% means the audience or the content is off. */
export function unsubscribeTone(rate: number, delivered: number): Tone {
  if (delivered < 50) return "neutral";
  return rate >= 0.02 ? "bad" : rate >= 0.01 ? "warn" : "good";
}

/** What "healthy" means for the three reputation metrics, shown next to each one. */
export const HEALTH_TARGET = { bounced: "Keep under 2%", complained: "Keep under 0.1%", unsubscribed: "Keep under 1%" } as const;

/* ---------------- Change vs the previous period ---------------- */

export interface Change {
  /** "+12%", "−1.4 pts" or "No change". */
  text: string;
  tone: Tone;
}

const MINUS = "−";
const signed = (n: number, unit: string) => (n > 0 ? `+${n}${unit}` : n < 0 ? `${MINUS}${Math.abs(n)}${unit}` : "No change");

/** A volume change, relative ("+12%"). Neutral: sending more is not better or worse by itself. null without a base. */
export function countChange(current: number, previous: number | null | undefined): Change | null {
  if (typeof previous !== "number" || !(previous > 0) || !Number.isFinite(current)) return null;
  return { text: signed(Math.round(((current - previous) / previous) * 100), "%"), tone: "neutral" };
}

/**
 * A rate change in percentage points: a click rate going from 2% to 3% is "+1 pt", not "+50%". null when the previous
 * period had nothing to measure (`previousBase` is its denominator, e.g. delivered emails). Under 0.1 pt is "No change".
 */
export function rateChange(current: number, previous: number | null | undefined, previousBase: number | null | undefined, betterWhen: "up" | "down"): Change | null {
  if (typeof previous !== "number" || !(typeof previousBase === "number" && previousBase > 0) || !Number.isFinite(current)) return null;
  const pts = Math.round((current - previous) * 1000) / 10;
  if (Math.abs(pts) < 0.1) return { text: "No change", tone: "neutral" };
  const better = betterWhen === "up" ? pts > 0 : pts < 0;
  return { text: signed(pts, Math.abs(pts) === 1 ? " pt" : " pts"), tone: better ? "good" : "bad" };
}

/* ---------------- Audience in plain words ---------------- */

/**
 * One line per active audience filter, e.g. "Verified users only" or "Inactive for 30+ days". Used by the editor's review
 * step and the campaign page, so both always describe the same people the same way.
 */
export function describeAudience(a: AudienceConfig): string[] {
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  const lines: string[] = [];
  if (a.verification !== "any") lines.push(a.verification === "verified" ? "Verified users only" : "Unverified users only");
  lines.push(`Roles: ${a.roles.map((r) => AUDIENCE_ROLE_LABEL[r] ?? r).join(", ") || "none"}`);
  if (a.authProviders.length) lines.push(`Signed in with ${a.authProviders.map((p) => AUDIENCE_PROVIDER_LABEL[p] ?? p).join(" or ")}`);
  if (a.onboarding !== "any") lines.push(a.onboarding === "completed" ? "Finished onboarding" : "Has not finished onboarding");
  const tri: Array<[TriState, string, string]> = [
    [a.isPremium, "Premium", "Not premium"],
    [a.hasPurchased, "Has bought something", "Has never bought"],
    [a.hasCreatedProduct, "Has created a product", "Has never created a product"],
    [a.hasReferrals, "Has referred someone", "Has never referred anyone"],
  ];
  for (const [v, yes, no] of tri) if (v !== "any") lines.push(v === "yes" ? yes : no);
  if (a.signedUpWithinDays !== null) lines.push(`Signed up in the last ${days(a.signedUpWithinDays)}`);
  if (a.signedUpOlderThanDays !== null) lines.push(`Signed up more than ${days(a.signedUpOlderThanDays)} ago`);
  if (a.lastActiveWithinDays !== null && a.inactiveForDays !== null) {
    lines.push(`Inactive for ${a.inactiveForDays}+ days, but active in the last ${days(a.lastActiveWithinDays)}`);
  } else {
    if (a.lastActiveWithinDays !== null) lines.push(`Active in the last ${days(a.lastActiveWithinDays)}`);
    if (a.inactiveForDays !== null) lines.push(`Inactive for ${a.inactiveForDays}+ days`);
  }
  if (a.abandonedCheckout) lines.push(`Started a top-up ${a.abandonedCheckout.minHours} to ${a.abandonedCheckout.maxHours} hours ago and has not paid`);
  if (a.minCoinBalance !== null || a.maxCoinBalance !== null) lines.push(`Coin balance ${a.minCoinBalance ?? 0} to ${a.maxCoinBalance ?? "any"}`);
  if (a.minFreeGenerations !== null || a.maxFreeGenerations !== null) lines.push(`Free generations left ${a.minFreeGenerations ?? 0} to ${a.maxFreeGenerations ?? "any"}`);
  if (a.includeEmails.length) lines.push(`Only ${a.includeEmails.length} listed ${a.includeEmails.length === 1 ? "address" : "addresses"}`);
  if (a.excludeEmails.length) lines.push(`${a.excludeEmails.length} ${a.excludeEmails.length === 1 ? "address" : "addresses"} excluded`);
  return lines;
}

export const TONE_TEXT: Record<Tone, string> = {
  good: "text-status-success",
  warn: "text-status-warning",
  bad: "text-destructive",
  neutral: "text-foreground",
};

export type SortKey = "name" | "status" | "sent" | "deliveryRate" | "openRate" | "clickRate" | "bounceRate" | "unsubscribeRate" | "lastSentAt";
export type SortDir = "asc" | "desc";
export type CampaignRowData = CampaignAnalytics["campaigns"][number];

/** Type label for a row; a retired or unknown type never renders blank. */
export const typeLabelOf = (row: { typeLabel?: string | null }): string => row.typeLabel?.trim() || "Other";

export function sortValue(row: CampaignRowData, key: SortKey): string | number {
  switch (key) {
    case "name":
      return row.name.toLowerCase();
    case "status":
      return row.status;
    case "sent":
      return row.counts.sent;
    case "lastSentAt":
      return row.lastSentAt ? Date.parse(row.lastSentAt) || 0 : 0;
    default:
      return row.rates[key as keyof Rates] ?? 0;
  }
}

/** Stable sort; ties fall back to volume then name so equal rates do not shuffle between renders. */
export function sortRows(rows: CampaignRowData[], key: SortKey, dir: SortDir): CampaignRowData[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = sortValue(a, key);
    const bv = sortValue(b, key);
    const cmp = typeof av === "string" && typeof bv === "string" ? av.localeCompare(bv) : (av as number) - (bv as number);
    if (cmp !== 0) return cmp * sign;
    return b.counts.sent - a.counts.sent || a.name.localeCompare(b.name);
  });
}

export function filterRows(rows: CampaignRowData[], q: string): CampaignRowData[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((r) => r.name.toLowerCase().includes(needle) || typeLabelOf(r).toLowerCase().includes(needle));
}

const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  // Spreadsheet formula injection: exported files get opened in Excel.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function campaignsToCsv(rows: CampaignRowData[]): string {
  const head = ["Campaign", "Type", "Status", "First sent", "Last sent", "Sent", "Delivered", "Opened (unique, approx.)", "Clicked (unique)", "Bounced", "Marked as spam", "Unsubscribed", "Delivery rate %", "Open rate %", "Click rate %", "Bounce rate %", "Spam rate %", "Unsubscribe rate %"];
  const lines = [head.map(csvCell).join(",")];
  const pct = (f: number) => (f * 100).toFixed(2);
  for (const r of rows) {
    const c: CampaignCounts = r.counts;
    lines.push(
      [r.name, typeLabelOf(r), r.status, r.firstSentAt ?? "", r.lastSentAt ?? "", c.sent, c.delivered, c.opened, c.clicked, c.bounced, c.complained, c.unsubscribed, pct(r.rates.deliveryRate), pct(r.rates.openRate), pct(r.rates.clickRate), pct(r.rates.bounceRate), pct(r.rates.complaintRate), pct(r.rates.unsubscribeRate)]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\r\n");
}

/* ---------------- Email agent analytics ---------------- */

export const AGENT_ANALYTICS_HREF = "/dashboard/analytics/admin/view/email-agent";
export const AGENT_MANAGE_HREF = "/dashboard/email-campaigns?tab=agent";

export const AGENT_HEALTH: Record<AgentAnalytics["health"]["status"], { text: string; variant: BadgeVariant }> = {
  ok: { text: "Working as intended", variant: "success" },
  warn: { text: "Needs attention", variant: "warning" },
  error: { text: "Not working", variant: "failed" },
  off: { text: "Switched off", variant: "secondary" },
};

/**
 * Money with enough precision for tiny AI costs: ₹0.0716 for one run, ₹12.40 for a month. null = unknown (no price for the
 * model), shown as "-" and never as ₹0.
 */
export function formatInr(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "-";
  if (n === 0) return "₹0";
  // One run is typically a few paise (₹0.0716): below ₹1 keep 4 decimals so per-run costs stay distinguishable.
  const digits = Math.abs(n) >= 1 ? 2 : 4;
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

export function formatUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "-";
  if (n === 0) return "$0";
  const digits = Math.abs(n) >= 1 ? 2 : Math.abs(n) >= 0.01 ? 4 : 6;
  return `$${n.toFixed(digits)}`;
}

/** 850 -> "0.9s", 12_300 -> "12.3s", 125_000 -> "2m 5s". */
export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) return "-";
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export const PROPOSAL_STATUS_LABEL: Record<string, string> = {
  proposed: "Waiting for review",
  approved: "Approved (draft created)",
  launched: "Launched",
  rejected: "Rejected",
  expired: "Expired (no decision)",
  failed: "Failed re-check",
};

export const PROPOSAL_STATUS_BADGE: Record<string, BadgeVariant> = {
  proposed: "pending",
  approved: "processing",
  launched: "success",
  rejected: "secondary",
  expired: "warning",
  failed: "failed",
};

/** Why a proposal has no draft campaign, by its status. Approved/launched with no campaign means the draft was deleted. */
export function proposalNoDraftNote(status: string): string {
  switch (status) {
    case "proposed":
      return "No draft yet: a draft is created when an admin approves.";
    case "rejected":
      return "No draft: an admin rejected this proposal.";
    case "expired":
      return "No draft: nobody reviewed it before it expired.";
    case "failed":
      return "No draft: it failed the re-check when an admin approved it.";
    default:
      return "The draft it created has since been deleted.";
  }
}

export const AGENT_OUTCOME_LABEL: Record<string, string> = {
  proposed: "Proposed",
  dropped: "Dropped by the rules",
  skipped: "Skipped by the AI",
  not_addressed: "No decision",
};

export interface AgentRunCsvRow {
  startedAt: string | null;
  trigger: string | null;
  status: string;
  durationMs: number | null;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number | null;
  costInr: number | null;
  proposalsCreated: number;
  proposals: Array<{ status: string }>;
  error: string;
}

/** One line per run. Same formula-injection guard as the campaign export. */
export function agentRunsToCsv(rows: AgentRunCsvRow[]): string {
  const head = ["Started", "Trigger", "Status", "Duration (s)", "Model", "Input tokens", "Output tokens", "Total tokens", "Cost (USD)", "Cost (INR)", "Proposals", "Launched", "Rejected", "Expired", "Error"];
  const lines = [head.map(csvCell).join(",")];
  for (const r of rows) {
    const count = (s: string) => r.proposals.filter((p) => p.status === s).length;
    lines.push(
      [
        r.startedAt ?? "",
        r.trigger ?? "",
        r.status,
        r.durationMs === null ? "" : (r.durationMs / 1000).toFixed(1),
        r.model,
        r.inputTokens,
        r.outputTokens,
        r.inputTokens + r.outputTokens,
        r.costUsd ?? "",
        r.costInr ?? "",
        r.proposalsCreated,
        count("launched"),
        count("rejected"),
        count("expired"),
        r.error,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\r\n");
}

/* ---------------- Settings ---------------- */

/** Placeholders an admin must replace before launch, written as [Like this]. */
export function findPlaceholders(text: string): string[] {
  return Array.from(new Set(text.match(/\[[^\]\n]{2,40}\]/g) ?? []));
}

export interface SettingField {
  key: "monthlyEmailLimit" | "transactionalReserve" | "dailyCampaignCap" | "perUserWeeklyCap" | "sendRatePerMinute" | "largeCampaignThreshold";
  label: string;
  help: string;
  unit: string;
}

export const SETTING_FIELDS: readonly SettingField[] = [
  { key: "monthlyEmailLimit", label: "Monthly plan limit", help: "Total your Resend plan allows.", unit: "emails/month" },
  { key: "transactionalReserve", label: "Reserved for account emails", help: "For receipts, sign-in and resets. Campaigns can't use it.", unit: "emails/month" },
  { key: "dailyCampaignCap", label: "Daily campaign limit", help: "Max per UTC day. 0 stops sending.", unit: "emails/day" },
  { key: "perUserWeeklyCap", label: "Emails per person", help: "Max campaign emails one person gets in 7 days.", unit: "per week" },
  { key: "sendRatePerMinute", label: "Send speed", help: "How fast campaigns go out.", unit: "emails/min" },
  { key: "largeCampaignThreshold", label: "Extra check above", help: "Bigger launches ask you to type the count.", unit: "recipients" },
];
