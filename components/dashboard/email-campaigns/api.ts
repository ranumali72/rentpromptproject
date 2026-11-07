/**
 * Types and typed client for the admin email-campaigns API (payload-backend
 * src/endpoints/emailCampaigns, src/lib/emailCampaigns/constants.ts + validation.ts).
 * Times are ISO strings (UTC).
 *
 * Auth is the normal Payload session cookie (credentials: "include"); the backend answers 401 when
 * signed out and 403 when not an admin. Every non-2xx becomes an ApiError with a user-presentable
 * message and, for validation failures, per-field messages keyed by the backend field path
 * (e.g. "content.ctaUrl", "audience.minCoinBalance").
 */

/* ===================== Types ===================== */

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "preparing"
  | "sending"
  | "paused"
  | "completed"
  | "cancelled"
  | "failed";
export type CampaignCategory = "promotional" | "lifecycle" | "digest" | "service";
export type Channel = "email" | "in_app";
export type TriState = "any" | "yes" | "no";
export type AudienceRole = "user" | "entUser" | "entAdmin" | "admin";
export type AudienceProvider = "email" | "google" | "github" | "phone";
export type RecipientStatus = "pending" | "sending" | "sent" | "skipped" | "failed";

export type Prefs = { unsubscribedAll: boolean; promotions: boolean; lifecycle: boolean; digest: boolean };

export type FieldErrors = Record<string, string>;

export type Paged<T> = {
  docs: T[];
  totalDocs: number;
  page: number;
  totalPages: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

/** Targeting filters; every field optional on the server, the client always sends the full object. */
export interface AudienceConfig {
  verification: "any" | "verified" | "unverified";
  roles: AudienceRole[];
  authProviders: AudienceProvider[];
  onboarding: "any" | "completed" | "incomplete";
  isPremium: TriState;
  hasPurchased: TriState;
  hasCreatedProduct: TriState;
  hasReferrals: TriState;
  signedUpWithinDays: number | null;
  signedUpOlderThanDays: number | null;
  lastActiveWithinDays: number | null;
  inactiveForDays: number | null;
  minCoinBalance: number | null;
  maxCoinBalance: number | null;
  minFreeGenerations: number | null;
  maxFreeGenerations: number | null;
  /** Started a top-up between minHours and maxHours ago and has not paid since. Required by the abandoned_checkout type. */
  abandonedCheckout?: { minHours: number; maxHours: number } | null;
  includeEmails: string[];
  excludeEmails: string[];
}

export interface CampaignContent {
  subject: string;
  preheader: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  inAppMessage: string;
}

export interface Recurrence {
  enabled: boolean;
  intervalDays: number;
  /** When set, takes precedence over intervalDays (1..720). */
  intervalHours?: number | null;
  /** 0 = unlimited (automation / scheduled types only). */
  maxRuns: number;
  runCount?: number;
}

/** Body for Payload REST create/update (POST/PATCH /api/email-campaigns[/:id]). Mirrors validateCampaignInput's output. */
export interface CampaignInput {
  name: string;
  type: string;
  notes: string;
  channels: Channel[];
  content: CampaignContent;
  audience: AudienceConfig;
  maxRecipients: number | null;
  sendAt: string | null;
  recurrence: { enabled: boolean; intervalDays: number; intervalHours: number | null; maxRuns: number };
  perMinute: number | null;
  priority: 1 | 2 | 3;
}

export interface CampaignListRow {
  id: string;
  name: string;
  type: string;
  category?: string;
  status: CampaignStatus;
  channels: Channel[];
  sendAt?: string | null;
  launchedAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  materializedAt?: string | null;
  audienceEstimate?: number;
  queuedCount?: number;
  pauseReason?: string;
  lastError?: string;
  recurrence?: Recurrence;
  parentCampaign?: string;
  runNumber?: number;
  priority?: number;
  createdAt: string;
  updatedAt: string;
}

/** Full collection document (engineLockUntil removed; relations are ids). Content/audience may be partial on legacy docs. */
export interface CampaignDoc extends CampaignListRow {
  notes?: string;
  content?: Partial<CampaignContent>;
  audience?: Partial<AudienceConfig>;
  maxRecipients?: number | null;
  perMinute?: number | null;
  nextRunAt?: string | null;
  [key: string]: unknown;
}

export interface BudgetSnapshot {
  monthKey: string;
  monthlyLimit: number;
  transactionalReserve: number;
  transactionalSentThisMonth: number;
  campaignSentThisMonth: number;
  campaignSentToday: number;
  campaignMonthlyAllowance: number;
  remainingThisMonth: number;
  daysLeftInMonth: number;
  smoothedDailyAllowance: number;
  dailyCap: number;
  availableToday: number;
  perMinute: number;
  exhausted: boolean;
  reason?: string;
}

export interface PreviewAudience {
  count: number;
  capped: number;
  sample: { id: string; maskedEmail: string; name: string }[];
  estimate: { emails: number; daysToSend: number; fitsMonthlyAllowance: boolean; requiresTypedConfirmation: boolean };
  largeCampaignThreshold: number;
  budget: BudgetSnapshot;
}

export interface PreviewAudienceBody {
  type: string;
  audience: AudienceConfig;
  maxRecipients?: number | null;
  channels?: Channel[];
}

export interface PreviewRender {
  subject: string;
  /** Full HTML document. Render ONLY in <iframe sandbox="" srcDoc>. */
  html: string;
  text: string;
  inAppMessage: string;
  unknownVariables: string[];
}

export interface PreviewRenderBody {
  type: string;
  content: Partial<CampaignContent>;
}

export type TestSendBody =
  | { campaignId: string }
  | { type: string; content: Partial<CampaignContent> };
export interface TestSendResult {
  ok: true;
  /** The admin's own address (the only place a test goes). */
  to: string;
}

export interface LaunchBody {
  confirm: true;
  /** Typed audience size; required when estimate > largeCampaignThreshold. */
  confirmCount?: number;
}
export interface LaunchResult {
  ok: true;
  id: string;
  status: CampaignStatus;
  estimate: number;
  sendAt: string | null;
}
export interface TransitionResult {
  ok: true;
  id: string;
  status: CampaignStatus | null;
}
export interface DuplicateResult {
  ok: true;
  id: string;
  newId: string;
}

export interface CampaignCounts {
  queued: number;
  sent: number;
  delivered: number;
  /** unique, approximate (Apple Mail Privacy Protection) */
  opened: number;
  clicked: number;
  openEvents: number;
  clickEvents: number;
  bounced: number;
  complained: number;
  unsubscribed: number;
  failed: number;
  skipped: number;
  inAppCreated: number;
  inAppRead: number;
}

/** Fractions 0..1 (not percentages); 0 when the denominator is 0. */
export interface Rates {
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  clickToOpenRate: number;
  bounceRate: number;
  complaintRate: number;
  unsubscribeRate: number;
  inAppReadRate: number;
}

export interface FunnelStage {
  key: "sent" | "delivered" | "opened" | "clicked";
  label: string;
  count: number;
  rateOfSent: number;
  rateOfPrevious: number;
}

export interface TrendPoint {
  date: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
  inAppCreated: number;
  inAppRead: number;
}

export type EmailTotals = Pick<CampaignCounts, "sent" | "delivered" | "opened" | "clicked" | "bounced" | "complained" | "unsubscribed">;

export interface PeriodComparison {
  from: string;
  to: string;
  totals: EmailTotals;
  rates: Rates;
}

export interface CampaignAnalytics {
  /** True when more campaigns matched than the per-campaign table shows (backend caps it at 500). */
  truncated?: boolean;
  filters: {
    from: string;
    to: string;
    range: string;
    /** Time zone the report was computed in (older responses omit the fields below). */
    tz?: string;
    /** Inclusive calendar days in `tz`, matching `trend[].date`. */
    fromDay?: string;
    toDay?: string;
    /** 'utc-day' when tz is UTC, else 'tz-day'. */
    bucketing?: string;
    statuses: string[];
    channel: string;
    campaignIds: string[];
  };
  generatedAt: string;
  totals: CampaignCounts & { campaigns: number };
  rates: Rates;
  /** The equal-length window before this one. null for "all" and in-app only reports. */
  previous?: PeriodComparison | null;
  funnel: FunnelStage[];
  trend: TrendPoint[];
  topSkipReasons: { reason: string; count: number }[];
  campaigns: {
    id: string;
    name: string;
    type: string;
    typeLabel: string;
    category: string;
    status: string;
    firstSentAt: string | null;
    lastSentAt: string | null;
    counts: CampaignCounts;
    rates: Rates;
  }[];
  budget: BudgetSnapshot | null;
  notes: { opens: string; window: string; queuedFailedSkipped: string };
}

export type AnalyticsRange = "24h" | "7d" | "30d" | "90d" | "all" | "custom";
export interface AnalyticsParams {
  range?: AnalyticsRange;
  /** IANA time zone the report is bucketed in (server falls back to UTC). */
  tz?: string;
  /** YYYY-MM-DD, custom range only */
  from?: string;
  to?: string;
  statuses?: string[];
  channel?: "email" | "in_app" | "any";
  campaignIds?: string[];
}

export interface CampaignDetailStats {
  campaignId: string;
  generatedAt: string;
  /** The zone the daily chart is bucketed in (the one requested), and how ('utc-day' when no zone was sent). */
  tz?: string;
  bucketing?: string;
  byStatus: { pending: number; sending: number; sent: number; skipped: number; failed: number; total: number };
  bySkipReason: { reason: string; count: number }[];
  counts: CampaignCounts;
  rates: Rates;
  funnel: FunnelStage[];
  firstSentAt: string | null;
  lastSentAt: string | null;
  daily: TrendPoint[];
  inApp: { created: number; read: number; readRate: number };
  notes: { opens: string };
  /** Recurring parent only: the stats sum this many runs (the parent itself has no recipients). */
  runs?: number;
}

export interface RecipientRow {
  id: string;
  email: string;
  status: RecipientStatus;
  skipReason: string | null;
  attempts: number;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  openCount: number;
  clickedAt: string | null;
  clickCount: number;
  bouncedAt: string | null;
  bounceType: string | null;
  complainedAt: string | null;
  unsubscribedAt: string | null;
  failedAt: string | null;
  lastError: string | null;
}
export type RecipientsPage = Paged<RecipientRow>;

export interface ListCampaignsParams {
  q?: string;
  type?: string;
  status?: string;
  category?: string;
  /** 24-hex id of a recurring parent: lists only its runs. */
  parent?: string;
  page?: number;
  limit?: number;
  sort?: string;
}
export interface RecipientsParams {
  status?: string;
  skipReason?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface CampaignSettings {
  enabled: boolean;
  monthlyEmailLimit: number;
  transactionalReserve: number;
  dailyCampaignCap: number;
  perUserWeeklyCap: number;
  sendRatePerMinute: number;
  largeCampaignThreshold: number;
  senderName: string;
  senderAddress: string;
  replyTo: string;
  postalAddress: string;
  /** House email design (hex like #4f46e5). */
  brandColor: string;
  /** https URL on an allowlisted host, or "" for the platform default logo. */
  logoUrl: string;
  /** <= 300 chars. */
  footerText: string;
}
export interface SettingsResponse {
  settings: CampaignSettings;
  lastAutoPauseAt: string | null;
  lastAutoPauseReason: string | null;
  engine?: EngineStatus | null;
}
export type SettingsPatch = Partial<CampaignSettings>;

export interface CampaignTypeMeta {
  key: string;
  label: string;
  description: string;
  category: CampaignCategory;
  cooldownDays: number;
  maxPerUser: number;
  defaultAudience: Partial<AudienceConfig>;
  /** manual = admin launches; scheduled = admin schedules; automation = always-on, re-evaluated every everyHours. */
  trigger?: { kind: "manual" | "scheduled" | "automation"; everyHours?: number };
  /** Key of the template library entry this type starts from. */
  templateKey: string;
}

export interface CampaignMeta {
  types: CampaignTypeMeta[];
  categories: CampaignCategory[];
  statuses: CampaignStatus[];
  channels: string[];
  recipientStatuses: string[];
  skipReasons: string[];
  templateVariables: string[];
  limits: {
    name: number;
    subject: number;
    preheader: number;
    heading: number;
    body: number;
    ctaLabel: number;
    ctaUrl: number;
    inAppMessage: number;
    emailList: number;
    emailLength: number;
    maxRecipientsPerCampaign: number;
    maxDays: number;
    notes: number;
  };
  audience: { roles: string[]; providers: string[]; triState: string[]; defaults: AudienceConfig };
  settings: {
    defaults: CampaignSettings;
    bounds: Record<string, { min: number; max: number; int: boolean }>;
  };
}

/** A code-defined starter template rendered with the house theme (GET /templates). */
export interface EmailTemplate {
  key: string;
  name: string;
  summary: string;
  /** Campaign type key the template belongs to. */
  type: string;
  content: CampaignContent;
  /** Full HTML document. Render ONLY in <iframe sandbox="" srcDoc>. */
  html: string;
}

export type EngineHealth = "ok" | "disabled" | "stale" | "never" | "errors";
export interface TickSummary {
  idle: string | null;
  activated: number;
  materialized: number;
  sent: number;
  skipped: number;
  failed: number;
  completed: number;
  deferred: string | null;
  autoPaused: string | null;
  errorCount: number;
  firstError: string | null;
  durationMs: number;
  source: "interval" | "kick" | "job";
}
export interface EngineStatus {
  health: EngineHealth;
  lastTickAt: string | null;
  secondsSinceLastTick: number | null;
  lastTick: TickSummary | null;
  leaseUntil: string | null;
  /** Plain-language one-liner, ready to show. */
  message: string;
}

export interface BudgetResponse {
  budget: BudgetSnapshot;
  engine?: EngineStatus | null;
}

/** Public unsubscribe flow (token from the URL ?t=). */
export interface UnsubscribeInfo {
  maskedEmail: string;
  preferences: Prefs;
  campaignCategory: CampaignCategory | null;
}
export interface UnsubscribeResult {
  ok: true;
  scope: "category" | "all";
}
export interface PreferencesPatch {
  promotions?: boolean;
  lifecycle?: boolean;
  digest?: boolean;
  unsubscribedAll?: boolean;
}
export interface PreferencesResult {
  ok: true;
  preferences: Prefs;
}

/* ===================== Client ===================== */

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001";
const BASE = `${BACKEND_URL}/api/email-campaigns`;

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldErrors;
  /** Machine code from the backend, e.g. "engine_disabled" or "confirm_required". */
  code?: string;
  /** Seconds to wait before retrying (429 only). */
  retryAfter?: number;
  /** Current preferences state the server returns with a 409 `complaint_locked`. */
  preferences?: Prefs;

  constructor(status: number, message: string, opts: { fieldErrors?: FieldErrors; code?: string; retryAfter?: number; preferences?: Prefs } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = opts.fieldErrors ?? {};
    this.code = opts.code;
    this.retryAfter = opts.retryAfter;
    this.preferences = opts.preferences;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

/** What to show for a failed call: the API's own message, else `fallback` (network errors are never shown raw). */
export const errorMessage = (e: unknown, fallback = "Something went wrong."): string => (isApiError(e) ? e.message : fallback);

function friendlyDefault(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again.";
    case 403:
      return "Admin access required.";
    case 404:
      return "Not found. It may have been deleted.";
    case 409:
      return "This changed in the meantime. Refresh and try again.";
    case 413:
      return "That request is too large.";
    case 422:
      return "Some fields are not valid. Check the highlighted fields.";
    case 429:
      return "Too many requests. Wait a minute and try again.";
    case 400:
      return "That request is not valid.";
    default:
      return status >= 500 ? "Something went wrong on the server. Try again shortly." : "Request failed.";
  }
}

/**
 * Reads the backend's own `{error, errors?, code?}` and Payload's `{errors:[{message, data}]}`, where `data` is either
 * `{errors:[{path,message}]}` (field validation) or the hook's field map itself (`{"content.ctaUrl": "..."}`).
 */
function parseErrorBody(body: unknown): { message?: string; fieldErrors: FieldErrors; code?: string } {
  const fieldErrors: FieldErrors = {};
  let message: string | undefined;
  let code: string | undefined;
  if (!body || typeof body !== "object") return { fieldErrors };
  const b = body as Record<string, unknown>;

  if (typeof b.error === "string") message = b.error;
  if (typeof b.code === "string") code = b.code;

  if (b.errors && !Array.isArray(b.errors) && typeof b.errors === "object") {
    for (const [k, v] of Object.entries(b.errors as Record<string, unknown>)) {
      if (typeof v === "string") fieldErrors[k] = v;
    }
  } else if (Array.isArray(b.errors)) {
    for (const item of b.errors as unknown[]) {
      if (!item || typeof item !== "object") continue;
      const it = item as { message?: unknown; data?: unknown; name?: unknown };
      if (!message && typeof it.message === "string") message = it.message;
      const nested = (it.data as { errors?: unknown } | undefined)?.errors;
      if (Array.isArray(nested)) {
        for (const n of nested as { path?: unknown; field?: unknown; message?: unknown }[]) {
          const path = typeof n?.path === "string" ? n.path : typeof n?.field === "string" ? n.field : null;
          if (path && typeof n.message === "string") fieldErrors[path] = n.message;
        }
      } else if (nested && typeof nested === "object") {
        // Hook-thrown validation: data.errors may already be a Record<field, message>.
        for (const [k, v] of Object.entries(nested as Record<string, unknown>)) {
          if (typeof v === "string") fieldErrors[k] = v;
        }
      } else if (it.data && typeof it.data === "object" && !Array.isArray(it.data)) {
        // Payload 3 APIError from the collection hook: `data` IS the field map ({"content.ctaUrl": "Only https links..."}).
        for (const [k, v] of Object.entries(it.data as Record<string, unknown>)) {
          if (typeof v === "string") fieldErrors[k] = v;
        }
      }
    }
  }
  return { message, fieldErrors, code };
}

async function toApiError(res: Response): Promise<ApiError> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON body (proxy error page etc.) */
  }
  const parsed = parseErrorBody(body);
  const retryAfterRaw = Number(res.headers.get("Retry-After"));
  const retryAfter = Number.isFinite(retryAfterRaw) && retryAfterRaw > 0 ? retryAfterRaw : undefined;

  // 401/403/429/5xx: always use our wording (the server text is generic or internal).
  // 400/404/409/422: prefer the server's specific message; it is written for admins and contains no internals.
  let message: string;
  if (res.status === 401 || res.status === 403 || res.status === 429 || res.status >= 500) {
    message = friendlyDefault(res.status);
    if (res.status === 429 && retryAfter) message = `Too many requests. Try again in ${retryAfter} seconds.`;
  } else {
    message = parsed.message || friendlyDefault(res.status);
    // The backend's generic "Invalid request." carries the real reason per field; places that only show a message
    // (preview, test send, audience count) used to say nothing useful.
    const firstField = Object.values(parsed.fieldErrors)[0];
    if (firstField && /^invalid request\.?$/i.test(message.trim())) message = firstField;
  }
  const prefs = (body as { preferences?: unknown } | null)?.preferences;
  const preferences = parsed.code === "complaint_locked" && prefs && typeof prefs === "object" ? (prefs as Prefs) : undefined;
  return new ApiError(res.status, message, { fieldErrors: parsed.fieldErrors, code: parsed.code, retryAfter, preferences });
}

async function request<T>(method: string, url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: "include",
      signal,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, "The server sent an unreadable response.");
  }
}

function qs(params: Record<string, string | number | boolean | string[] | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) {
      if (v.length) sp.set(k, v.join(","));
    } else {
      sp.set(k, String(v));
    }
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

const enc = encodeURIComponent;

/* ---------------- Reads ---------------- */

export const fetchMeta = (signal?: AbortSignal) => request<CampaignMeta>("GET", `${BASE}/meta`, undefined, signal);

/** The code-defined template library rendered with the house theme (gallery thumbnails). */
export const fetchTemplates = (signal?: AbortSignal) =>
  request<{ templates: EmailTemplate[] }>("GET", `${BASE}/templates`, undefined, signal);

export const fetchCampaigns = (p: ListCampaignsParams = {}, signal?: AbortSignal) =>
  request<Paged<CampaignListRow>>("GET", `${BASE}/overview-list${qs({ ...p })}`, undefined, signal);

export const fetchCampaign = (id: string, signal?: AbortSignal) =>
  request<{ campaign: CampaignDoc }>("GET", `${BASE}/detail/${enc(id)}`, undefined, signal);

export const fetchAnalytics = (p: AnalyticsParams = {}, signal?: AbortSignal) =>
  request<CampaignAnalytics>(
    "GET",
    `${BASE}/analytics${qs({
      range: p.range,
      tz: p.tz,
      from: p.range === "custom" ? p.from : undefined,
      to: p.range === "custom" ? p.to : undefined,
      status: p.statuses,
      channel: p.channel,
      campaignId: p.campaignIds,
    })}`,
    undefined,
    signal,
  );

export const fetchCampaignStats = (id: string, tz?: string, signal?: AbortSignal) =>
  request<CampaignDetailStats>("GET", `${BASE}/${enc(id)}/stats${qs({ tz })}`, undefined, signal);

export const fetchRecipients = (id: string, p: RecipientsParams = {}, signal?: AbortSignal) =>
  request<RecipientsPage>("GET", `${BASE}/${enc(id)}/recipients${qs({ ...p })}`, undefined, signal);

/** CSV export (admin, 3 per 10 min). Returns the Blob + suggested filename; the caller triggers the download. */
export async function exportRecipientsCsv(
  id: string,
  p: Omit<RecipientsParams, "page" | "limit"> = {},
): Promise<{ blob: Blob; filename: string }> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/${enc(id)}/recipients${qs({ ...p, format: "csv" })}`, { credentials: "include" });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }
  if (!res.ok) throw await toApiError(res);
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  return { blob: await res.blob(), filename: match?.[1] || `campaign-${id}-recipients.csv` };
}

export const fetchSettings = (signal?: AbortSignal) =>
  request<SettingsResponse>("GET", `${BASE}/settings`, undefined, signal);

export const fetchBudget = (signal?: AbortSignal) => request<BudgetResponse>("GET", `${BASE}/budget`, undefined, signal);

/* ---------------- Previews / test ---------------- */

export const previewAudience = (body: PreviewAudienceBody, signal?: AbortSignal) =>
  request<PreviewAudience>("POST", `${BASE}/preview-audience`, body, signal);

export const previewRender = (body: PreviewRenderBody, signal?: AbortSignal) =>
  request<PreviewRender>("POST", `${BASE}/preview-render`, body, signal);

/** Sends a real email to the signed-in admin's own address only (server-enforced). */
export const sendTest = (body: TestSendBody) => request<TestSendResult>("POST", `${BASE}/test-send`, body);

/* ---------------- Lifecycle actions ---------------- */

export const launchCampaign = (id: string, body: LaunchBody) =>
  request<LaunchResult>("POST", `${BASE}/${enc(id)}/launch`, body);
export const pauseCampaign = (id: string) => request<TransitionResult>("POST", `${BASE}/${enc(id)}/pause`, {});
/** `confirmCount` is required (the server's re-derived count) when the audience grew past the large-campaign threshold while paused. */
export const resumeCampaign = (id: string, confirmCount?: number) =>
  request<TransitionResult>("POST", `${BASE}/${enc(id)}/resume`, confirmCount === undefined ? {} : { confirmCount });
export const cancelCampaign = (id: string) => request<TransitionResult>("POST", `${BASE}/${enc(id)}/cancel`, {});
export const duplicateCampaign = (id: string) => request<DuplicateResult>("POST", `${BASE}/${enc(id)}/duplicate`, {});

/* ---------------- Payload REST: create / update / delete drafts ---------------- */

export async function createCampaign(input: CampaignInput): Promise<CampaignDoc> {
  const r = await request<{ doc: CampaignDoc }>("POST", BASE, input);
  return r.doc;
}

export async function updateCampaign(id: string, input: Partial<CampaignInput>): Promise<CampaignDoc> {
  const r = await request<{ doc: CampaignDoc }>("PATCH", `${BASE}/${enc(id)}`, input);
  return r.doc;
}

export const deleteCampaign = (id: string) =>
  request<unknown>("DELETE", `${BASE}/${enc(id)}`);

/* ---------------- Settings ---------------- */

export const updateSettings = (patch: SettingsPatch) => request<SettingsResponse>("PATCH", `${BASE}/settings`, patch);

/* ---------------- Public unsubscribe flow (no session; token from ?t=) ---------------- */

export const fetchUnsubscribeInfo = (token: string, signal?: AbortSignal) =>
  request<UnsubscribeInfo>("GET", `${BASE}/unsubscribe/info${qs({ t: token })}`, undefined, signal);

export const unsubscribe = (token: string, scope?: "category" | "all") =>
  request<UnsubscribeResult>("POST", `${BASE}/unsubscribe`, { t: token, ...(scope ? { scope } : {}) });

export const updatePreferences = (token: string, patch: PreferencesPatch) =>
  request<PreferencesResult>("PATCH", `${BASE}/preferences`, { t: token, ...patch });

/* ===================== Email agent ===================== */

export type ProposalStatus = "proposed" | "approved" | "launched" | "rejected" | "expired" | "failed";
export type AgentRunStatus = "running" | "completed" | "failed" | "skipped";

export interface AgentProposal {
  id: string;
  status: ProposalStatus;
  name: string;
  campaignType: string;
  typeLabel: string;
  category: CampaignCategory;
  /** The agent's own reasoning, written for the admin. */
  rationale: string;
  channels: Channel[];
  content: CampaignContent;
  audience: Partial<AudienceConfig>;
  maxRecipients: number | null;
  /** People who would actually be emailed, net of those a cooldown already protects. */
  audienceEstimate: number;
  campaignId: string | null;
  expiresAt: string | null;
  createdAt: string | null;
  decidedAt: string | null;
  decisionNote: string;
  failureReason: string;
}

export interface AgentDecision {
  type: string;
  outcome: "proposed" | "dropped" | "skipped" | "not_addressed";
  reason: string;
}

export interface AgentRun {
  id: string;
  status: AgentRunStatus;
  trigger: "schedule" | "manual" | null;
  startedAt: string | null;
  finishedAt: string | null;
  summary: string;
  proposalsCreated: number;
  decisions: AgentDecision[];
  model: string;
  error: string;
  inputTokens?: number;
  outputTokens?: number;
  /** null = the model has no known price. */
  costUsd?: number | null;
  costInr?: number | null;
}

/* ---------------- Email agent analytics (GET /agent/analytics) ---------------- */

export type AgentCheckStatus = "ok" | "warn" | "error" | "off" | "na";
export interface AgentCheck {
  key: string;
  label: string;
  status: AgentCheckStatus;
  detail: string;
}
export type AgentEmailCounts = Pick<CampaignCounts, "sent" | "delivered" | "opened" | "clicked" | "openEvents" | "clickEvents" | "bounced" | "complained" | "unsubscribed">;
export interface AgentCampaignRow {
  id: string;
  name: string;
  status: CampaignStatus | string;
  launchedAt: string | null;
  queued: number;
  counts: AgentEmailCounts;
  rates: Rates;
}
export interface AgentProposalRow {
  id: string;
  name: string;
  campaignType: string;
  typeLabel: string;
  status: ProposalStatus | string;
  audienceEstimate: number;
  createdAt: string | null;
  decidedAt: string | null;
  expiresAt: string | null;
  decisionNote: string;
  failureReason: string;
  campaign: AgentCampaignRow | null;
}
export interface AgentDecisionRow {
  type: string;
  outcome: "proposed" | "dropped" | "skipped" | "not_addressed";
  reason: string;
  audienceNow: number | null;
}
export interface AgentRunRow {
  id: string;
  startedAt: string | null;
  finishedAt: string | null;
  durationMs: number | null;
  trigger: "schedule" | "manual" | null;
  status: AgentRunStatus | string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number | null;
  costInr: number | null;
  proposalsCreated: number;
  outcomes: { proposed: number; dropped: number; skipped: number; notAddressed: number };
  decisions: AgentDecisionRow[];
  summary: string;
  error: string;
  proposals: AgentProposalRow[];
}
export interface AgentAnalytics {
  filters: { from: string; to: string; range: string; tz?: string; fromDay?: string; toDay?: string; bucketing?: string };
  generatedAt: string;
  enabled: boolean;
  modelConfigured: boolean;
  model: string;
  pricing: { inputUsdPer1M: number | null; outputUsdPer1M: number | null; usdInr: number; source: string };
  health: { status: "ok" | "warn" | "error" | "off"; checks: AgentCheck[]; lastRunAt: string | null; lastSuccessAt: string | null; lastScheduledSuccessAt: string | null };
  runs: { total: number; completed: number; failed: number; skipped: number; running: number; scheduled: number; manual: number; successRate: number; avgDurationMs: number | null };
  usage: { inputTokens: number; outputTokens: number; totalTokens: number; costUsd: number; costInr: number; unpricedRuns: number; avgCostInrPerRun: number | null; costInrPerLaunch: number | null };
  proposals: { total: number; waiting: number; approved: number; launched: number; rejected: number; expired: number; failed: number; approvalRate: number; draftsCreated: number };
  results: { agent: AgentEmailCounts & { rates: Rates; campaigns: number }; manual: AgentEmailCounts & { rates: Rates; campaigns: number } };
  decisionsByType: Array<{ type: string; label: string; proposed: number; dropped: number; skipped: number; notAddressed: number; skippedWithUsersWaiting: number }>;
  topDropReasons: Array<{ reason: string; count: number }>;
  trend: Array<{ date: string; runs: number; failed: number; tokens: number; costInr: number; proposals: number }>;
  runList: AgentRunRow[];
  truncated: boolean;
  notes: { cost: string; results: string };
}

export interface AgentOverview {
  /** The agent's only setting. */
  enabled: boolean;
  types: Array<{ key: string; label: string }>;
  /** Whether campaign sending is switched on at all. An approved proposal cannot go out while it is off. */
  engineEnabled: boolean;
  /** False when the server has no model key, so a run would fail. */
  modelConfigured: boolean;
  model: string;
  runs: AgentRun[];
  counts: Record<ProposalStatus, number>;
}

export interface ApproveResult {
  ok: true;
  id: string;
  status: "launched";
  campaignId: string;
  estimate: number;
}

/** Same range params as the campaign report (range, from, to). */
export const fetchAgentAnalytics = (p: AnalyticsParams = {}, signal?: AbortSignal) =>
  request<AgentAnalytics>("GET", `${BASE}/agent/analytics${qs({ range: p.range, tz: p.tz, from: p.from, to: p.to })}`, undefined, signal);

export const fetchAgentOverview = (signal?: AbortSignal) =>
  request<AgentOverview>("GET", `${BASE}/agent/overview`, undefined, signal);

export const fetchAgentProposals = (status?: ProposalStatus, signal?: AbortSignal) =>
  request<{ proposals: AgentProposal[] }>("GET", `${BASE}/agent/proposals${qs({ status })}`, undefined, signal);

export const updateAgentSettings = (enabled: boolean) =>
  request<{ enabled: boolean }>("PATCH", `${BASE}/agent/settings`, { enabled });

/** Starts a run in the background (202). Poll the overview for the result. */
export const runAgent = () => request<{ ok: true; started: true }>("POST", `${BASE}/agent/run`, {});

export const approveProposal = (id: string, confirmCount?: number) =>
  request<ApproveResult>("POST", `${BASE}/agent/proposals/${enc(id)}/approve`, confirmCount === undefined ? {} : { confirmCount });

export const rejectProposal = (id: string, note?: string) =>
  request<{ ok: true; id: string; status: "rejected" }>("POST", `${BASE}/agent/proposals/${enc(id)}/reject`, note ? { note } : {});
