import type * as React from "react";
import type {
  AudienceConfig,
  CampaignContent,
  CampaignDoc,
  CampaignMeta,
  Channel,
  EmailTemplate,
  FieldErrors,
  PreviewAudienceBody,
} from "../api";
import { findPlaceholders } from "../lib/display";
import { audienceSchema, splitEmailList, type CampaignFormValues, type Limits } from "../lib/validation";

/* ---------------- Shared editor bits ---------------- */

export const inputCls =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive";
export const textareaCls = `${inputCls} h-auto min-h-[110px] resize-y`;

export const LOCKED_NOTE = "Targeting is locked once sending starts. Duplicate to change it.";
export const LAUNCHED_LOCK_NOTE = "Type and channels are locked once a campaign is launched. Duplicate to change them.";

export interface StepProps {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  errors: FieldErrors;
  meta: CampaignMeta;
  limits: Limits;
  /** type, audience and channels are read-only (the campaign was already prepared) */
  locked: boolean;
  /** type and channels are read-only (launched but not prepared yet: a paused campaign or a recurring parent) */
  lockTypeAndChannels?: boolean;
}

/* ---------------- Form state ---------------- */

const NUM_AUDIENCE_KEYS = [
  "signedUpWithinDays",
  "signedUpOlderThanDays",
  "lastActiveWithinDays",
  "inactiveForDays",
  "minCoinBalance",
  "maxCoinBalance",
  "minFreeGenerations",
  "maxFreeGenerations",
] as const;
export type NumAudienceKey = (typeof NUM_AUDIENCE_KEYS)[number];

export type AudienceForm = Omit<AudienceConfig, NumAudienceKey | "includeEmails" | "excludeEmails"> &
  Record<NumAudienceKey, string> & { includeEmails: string; excludeEmails: string };

export interface FormState {
  name: string;
  type: string;
  notes: string;
  channels: Channel[];
  content: CampaignContent;
  audience: AudienceForm;
  maxRecipients: string;
  /** datetime-local value in the admin's local time ("" = send when launched) */
  sendAtLocal: string;
  /** Repeat is off by default. One interval number plus a unit (hours or days). */
  recurrence: { enabled: boolean; interval: string; unit: "hours" | "days"; maxRuns: string };
  /** Not edited in the UI: loaded values are kept and sent back unchanged. */
  perMinute: string;
  priority: 1 | 2 | 3;
}

/** Channels come first: they decide which content fields the Content step asks for. */
export const STEPS = [
  { key: "setup", label: "Setup", hint: "Name, type, channels" },
  { key: "audience", label: "Audience", hint: "Who gets it" },
  { key: "content", label: "Content", hint: "What they see" },
  { key: "schedule", label: "Schedule", hint: "When it goes out" },
  { key: "review", label: "Review", hint: "Check and save" },
] as const;

/** Which step owns which field (by key prefix). */
export function stepOfField(key: string): number {
  if (key === "name" || key === "type" || key === "notes" || key === "channels") return 0;
  if (key.startsWith("audience") || key === "maxRecipients") return 1;
  if (key.startsWith("content")) return 2;
  return 3;
}

const numStr = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? String(v) : "");

export function audienceToForm(a: Partial<AudienceConfig> | undefined, defaults: AudienceConfig): AudienceForm {
  const m = { ...defaults, ...(a ?? {}) } as AudienceConfig;
  const out = { ...m } as unknown as AudienceForm;
  for (const k of NUM_AUDIENCE_KEYS) out[k] = numStr(m[k]);
  out.includeEmails = (m.includeEmails ?? []).join("\n");
  out.excludeEmails = (m.excludeEmails ?? []).join("\n");
  return out;
}

const toNum = (s: string): number | null => (s.trim() === "" ? null : Number(s));

export function audienceFromForm(a: AudienceForm): AudienceConfig {
  const out = { ...a } as unknown as AudienceConfig;
  for (const k of NUM_AUDIENCE_KEYS) (out as unknown as Record<string, number | null>)[k] = toNum(a[k]);
  out.includeEmails = splitEmailList(a.includeEmails);
  out.excludeEmails = splitEmailList(a.excludeEmails);
  return out;
}

/** The live audience count request, or null while the type is unset or a filter is not valid yet (nothing to count). */
export function previewRequest(form: FormState): PreviewAudienceBody | null {
  const audience = audienceFromForm(form.audience);
  const maxRecipients = form.maxRecipients.trim() === "" ? null : Number(form.maxRecipients);
  if (!form.type || !audienceSchema.safeParse(audience).success) return null;
  if (maxRecipients !== null && !(Number.isInteger(maxRecipients) && maxRecipients >= 1)) return null;
  return { type: form.type, audience, maxRecipients, channels: form.channels };
}

/** ISO (UTC) -> datetime-local string in the browser's timezone. */
export function isoToLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function localInputToIso(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

const EMPTY_CONTENT: CampaignContent = {
  subject: "",
  preheader: "",
  heading: "",
  body: "",
  ctaLabel: "",
  ctaUrl: "",
  inAppMessage: "",
};

/** True when every content field is blank. */
export const isContentEmpty = (c: CampaignContent): boolean => (Object.keys(EMPTY_CONTENT) as (keyof CampaignContent)[]).every((k) => !(c[k] ?? "").trim());

/** True when both contents are identical field by field. */
export const sameContent = (a: CampaignContent, b: CampaignContent): boolean =>
  (Object.keys(EMPTY_CONTENT) as (keyof CampaignContent)[]).every((k) => (a[k] ?? "") === (b[k] ?? ""));

/** Distinct `[Like this]` placeholders left in the text fields an admin must finish before launch. */
export function contentPlaceholders(c: CampaignContent): string[] {
  const text = [c.subject, c.preheader, c.heading, c.body, c.ctaLabel, c.ctaUrl, c.inAppMessage].join("\n");
  return findPlaceholders(text);
}

/**
 * Applies a library template. `null` is the blank start: empty content and, when no type is chosen yet, the "custom" type.
 * By default it also sets the type and that type's default audience; pass `audience: false` / `type: false` to keep them.
 */
export function applyTemplate(
  state: FormState,
  template: EmailTemplate | null,
  meta: CampaignMeta,
  opts: { audience?: boolean; type?: boolean } = {},
): FormState {
  const setType = opts.type !== false;
  const setAudience = opts.audience !== false;
  const targetKey = template ? template.type : state.type || "custom";
  const typeMeta = meta.types.find((t) => t.key === targetKey);
  const next: FormState = { ...state, content: template ? { ...EMPTY_CONTENT, ...template.content } : { ...EMPTY_CONTENT } };
  if (typeMeta && setType && (template || !state.type)) {
    next.type = typeMeta.key;
    if (setAudience) next.audience = audienceToForm(typeMeta.defaultAudience, meta.audience.defaults);
  }
  return next;
}

/** Stored recurrence -> the single interval + unit the editor shows. */
function recurrenceToForm(r: CampaignDoc["recurrence"]): FormState["recurrence"] {
  const hours = r?.intervalHours;
  const useHours = typeof hours === "number" && hours > 0;
  return {
    enabled: !!r?.enabled,
    interval: useHours ? String(hours) : numStr(r?.intervalDays ?? 7),
    unit: useHours ? "hours" : "days",
    maxRuns: numStr(r?.maxRuns ?? 4),
  };
}

/** Turning Repeat on: prefill the interval from the type's automation cadence when it has one. */
export function recurrenceOnFor(prev: FormState["recurrence"], everyHours?: number): FormState["recurrence"] {
  if (typeof everyHours === "number" && everyHours > 0 && !prev.enabled && prev.unit === "days" && prev.interval === "7") {
    return everyHours % 24 === 0 && everyHours >= 24
      ? { ...prev, enabled: true, interval: String(everyHours / 24), unit: "days" }
      : { ...prev, enabled: true, interval: String(Math.min(720, everyHours)), unit: "hours" };
  }
  return { ...prev, enabled: true };
}

/**
 * Editing a saved campaign loads `doc`. For a new one pass the picked template (`null` = blank, `undefined` = nothing picked):
 * type = template type, content = template content, audience = the type's default audience.
 */
export function initialState(meta: CampaignMeta, doc?: CampaignDoc | null, template?: EmailTemplate | null): FormState {
  if (doc) {
    return {
      name: doc.name ?? "",
      type: doc.type ?? "",
      notes: doc.notes ?? "",
      channels: doc.channels?.length ? doc.channels : ["email"],
      content: { ...EMPTY_CONTENT, ...(doc.content ?? {}) } as CampaignContent,
      audience: audienceToForm(doc.audience, meta.audience.defaults),
      maxRecipients: numStr(doc.maxRecipients),
      sendAtLocal: isoToLocalInput(doc.sendAt),
      recurrence: recurrenceToForm(doc.recurrence),
      perMinute: numStr(doc.perMinute),
      priority: (doc.priority === 1 || doc.priority === 3 ? doc.priority : 2) as 1 | 2 | 3,
    };
  }
  const base: FormState = {
    name: "",
    type: "",
    notes: "",
    channels: ["email"],
    content: { ...EMPTY_CONTENT },
    audience: audienceToForm(undefined, meta.audience.defaults),
    maxRecipients: "",
    sendAtLocal: "",
    recurrence: { enabled: false, interval: "7", unit: "days", maxRuns: "4" },
    perMinute: "",
    priority: 2,
  };
  if (template === undefined) return base;
  // A template's name is a good working title; the admin edits it in Setup.
  return { ...applyTemplate(base, template, meta), name: template?.name ?? "" };
}

/** Repeat off sends neutral defaults (nothing to validate); on maps the single interval onto days or hours. */
function recurrenceToValues(r: FormState["recurrence"]): CampaignFormValues["recurrence"] {
  if (!r.enabled) return { enabled: false, intervalDays: 7, intervalHours: null, maxRuns: 4 };
  const n = r.interval.trim() === "" ? NaN : Number(r.interval);
  const maxRuns = r.maxRuns.trim() === "" ? NaN : Number(r.maxRuns);
  return r.unit === "hours"
    ? { enabled: true, intervalDays: 7, intervalHours: n, maxRuns }
    : { enabled: true, intervalDays: n, intervalHours: null, maxRuns };
}

/** Form -> values for validateCampaignForm (numbers parsed; invalid text becomes NaN so zod reports it). */
export function toFormValues(s: FormState): CampaignFormValues {
  const sendAtIso = s.sendAtLocal ? (localInputToIso(s.sendAtLocal) ?? s.sendAtLocal) : null;
  return {
    name: s.name,
    type: s.type,
    notes: s.notes,
    channels: s.channels,
    content: s.content,
    // The schema is `.loose()` (keys the form does not edit are passed through, never stripped), so its input type has an
    // index signature that the AudienceConfig interface does not declare.
    audience: audienceFromForm(s.audience) as CampaignFormValues["audience"],
    maxRecipients: toNum(s.maxRecipients),
    sendAt: sendAtIso,
    recurrence: recurrenceToValues(s.recurrence),
    perMinute: toNum(s.perMinute),
    priority: s.priority,
  };
}
