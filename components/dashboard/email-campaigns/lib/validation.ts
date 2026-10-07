import { z } from "zod";
import type { AudienceConfig, CampaignInput, CampaignMeta, CampaignSettings, FieldErrors } from "../api";
import { formatCompact, formatExact } from "./display";

/**
 * Client-side mirror of payload-backend src/lib/emailCampaigns/{constants,validation,settings}.ts.
 * It exists for fast feedback only: the backend re-validates everything and is the authority.
 * Limits can be overridden at runtime with the /meta response (see `limitsFrom`).
 */

/* ---------------- Limits ---------------- */

export const LIMITS = {
  name: 120,
  subject: 150,
  preheader: 200,
  heading: 150,
  body: 5000,
  ctaLabel: 40,
  ctaUrl: 500,
  inAppMessage: 240,
  emailList: 500,
  emailLength: 254,
  maxRecipientsPerCampaign: 50_000,
  maxDays: 3650,
  notes: 1000,
} as const;
export type Limits = { [K in keyof typeof LIMITS]: number };

/** Prefer the server's limits (from /meta) over the compiled-in ones. */
export const limitsFrom = (meta?: CampaignMeta | null): Limits => ({ ...LIMITS, ...(meta?.limits ?? {}) });

/** Mirrors SETTINGS_BOUNDS; /meta `settings.bounds` overrides at runtime. */
export const SETTINGS_BOUNDS: Record<string, { min: number; max: number; int: boolean }> = {
  monthlyEmailLimit: { min: 1, max: 10_000_000, int: true },
  transactionalReserve: { min: 0, max: 10_000_000, int: true },
  dailyCampaignCap: { min: 0, max: 1_000_000, int: true },
  perUserWeeklyCap: { min: 1, max: 50, int: true },
  sendRatePerMinute: { min: 1, max: 2_000, int: true },
  largeCampaignThreshold: { min: 1, max: 1_000_000, int: true },
};

/* ---------------- Text helpers ---------------- */

// C0/C1 controls except TAB/LF/CR, zero-width + bidi marks/overrides/isolates, line separators, BOM.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export const cleanLine = (v: unknown): string => (typeof v === "string" ? v.replace(CONTROL_CHARS, "").replace(/\s+/g, " ").trim() : "");
const cleanBlock = (v: unknown): string =>
  typeof v === "string"
    ? v
        .replace(/\r\n?/g, "\n")
        .replace(CONTROL_CHARS, "")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : "";

function normalizeEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const e = v.trim().toLowerCase();
  if (!e || e.length > LIMITS.emailLength || !EMAIL_RE.test(e)) return null;
  const domain = e.slice(e.lastIndexOf("@") + 1);
  if (e.includes("..") || domain.startsWith(".") || domain.endsWith(".") || domain.startsWith("-")) return null;
  return e;
}

/** Splits "a@x.com, b@y.com\nc@z.com" into trimmed non-empty tokens. */
export const splitEmailList = (raw: string): string[] => raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);

/* ---------------- CTA URL ---------------- */

/**
 * Backend allow-list: rentprompts.com, colabro.ai (+ subdomains) and any host configured server-side. The client can only
 * know the public ones, so an https URL on another host is reported as "will be checked by the server" never silently allowed:
 * we reject it here too, matching the common case, and the server remains the authority for extra EMAIL_CTA_ALLOWED_HOSTS.
 */
const CTA_HOSTS = ["rentprompts.com", "www.rentprompts.com", "colabro.ai", "studio.colabro.ai"];
function extraCtaHosts(): string[] {
  const out: string[] = [];
  for (const raw of [process.env.NEXT_PUBLIC_MARKETPLACE_FRONTEND_URL, process.env.NEXT_PUBLIC_SERVER_URL]) {
    if (!raw) continue;
    try {
      out.push(new URL(raw.includes("://") ? raw : `https://${raw}`).hostname.toLowerCase());
    } catch {
      /* ignore */
    }
  }
  return out;
}

function validateCtaUrl(raw: unknown, maxLen: number = LIMITS.ctaUrl): { ok: true; value: string } | { ok: false; error: string } {
  const v = cleanLine(raw);
  if (!v) return { ok: true, value: "" };
  if (v.length > maxLen) return { ok: false, error: `Link must be at most ${maxLen} characters.` };
  if (/\s/.test(v)) return { ok: false, error: "Link must not contain spaces." };
  if (v.startsWith("/")) {
    if (v.startsWith("//") || v.includes("\\")) return { ok: false, error: "Link must be a site path like /pricing." };
    return { ok: true, value: v };
  }
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return { ok: false, error: "Link must be a site path (/pricing) or a full https:// URL." };
  }
  if (u.protocol !== "https:") return { ok: false, error: "Only https links are allowed." };
  if (u.username || u.password) return { ok: false, error: "Links must not contain credentials." };
  const host = u.hostname.toLowerCase();
  if (![...CTA_HOSTS, ...extraCtaHosts()].some((h) => host === h || host.endsWith(`.${h}`))) {
    return { ok: false, error: "Link host is not on the allowed list (rentprompts.com and its subdomains)." };
  }
  return { ok: true, value: u.toString() };
}

/* ---------------- Zod schemas ---------------- */

const triState = z.enum(["any", "yes", "no"]);
const nullableInt = (min: number, max: number, msg: string) =>
  z
    .number({ error: msg })
    .int(msg)
    .min(min, msg)
    .max(max, msg)
    .nullable();

const emailListField = z
  .array(z.string())
  .superRefine((list, ctx) => {
    if (list.length > LIMITS.emailList) ctx.addIssue({ code: "custom", message: `At most ${LIMITS.emailList} addresses.` });
    const bad = list.find((e) => !normalizeEmail(e));
    if (bad !== undefined) ctx.addIssue({ code: "custom", message: `"${bad.slice(0, 60)}" is not a valid email address.` });
  });

/** Mirrors LIMITS.maxBehaviourHours on the backend (30 days). */
export const MAX_BEHAVIOUR_HOURS = 720;

const hoursField = (min: number) =>
  z
    .number({ error: `Whole hours, ${min} to ${MAX_BEHAVIOUR_HOURS}.` })
    .int(`Whole hours, ${min} to ${MAX_BEHAVIOUR_HOURS}.`)
    .min(min, `Whole hours, ${min} to ${MAX_BEHAVIOUR_HOURS}.`)
    .max(MAX_BEHAVIOUR_HOURS, `Whole hours, ${min} to ${MAX_BEHAVIOUR_HOURS}.`);

/**
 * `.loose()`: keys this form does not edit are passed through to the backend instead of being stripped. Stripping a
 * behaviour filter silently WIDENS the audience (an abandoned-checkout email went to every verified user); the backend
 * validates every key and fails closed on retired ones.
 */
export const audienceSchema = z
  .object({
    verification: z.enum(["any", "verified", "unverified"]),
    roles: z.array(z.enum(["user", "entUser", "entAdmin", "admin"])).min(1, "Choose at least one role."),
    authProviders: z.array(z.enum(["email", "google", "github", "phone"])),
    onboarding: z.enum(["any", "completed", "incomplete"]),
    isPremium: triState,
    hasPurchased: triState,
    hasCreatedProduct: triState,
    hasReferrals: triState,
    signedUpWithinDays: nullableInt(0, LIMITS.maxDays, `Whole number of days, 0 to ${LIMITS.maxDays}.`),
    signedUpOlderThanDays: nullableInt(0, LIMITS.maxDays, `Whole number of days, 0 to ${LIMITS.maxDays}.`),
    lastActiveWithinDays: nullableInt(0, LIMITS.maxDays, `Whole number of days, 0 to ${LIMITS.maxDays}.`),
    inactiveForDays: nullableInt(0, LIMITS.maxDays, `Whole number of days, 0 to ${LIMITS.maxDays}.`),
    minCoinBalance: nullableInt(0, 1_000_000_000, "Whole number of 0 or more."),
    maxCoinBalance: nullableInt(0, 1_000_000_000, "Whole number of 0 or more."),
    minFreeGenerations: nullableInt(0, 1_000_000_000, "Whole number of 0 or more."),
    maxFreeGenerations: nullableInt(0, 1_000_000_000, "Whole number of 0 or more."),
    abandonedCheckout: z
      .object({ minHours: hoursField(0), maxHours: hoursField(1) })
      .nullable()
      .optional(),
    includeEmails: emailListField,
    excludeEmails: emailListField,
  })
  .loose()
  .superRefine((a, ctx) => {
    const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    // Both together form an inactivity BAND (same rule as the backend): inactive for at least N days, active within M days.
    if (a.lastActiveWithinDays !== null && a.inactiveForDays !== null && a.lastActiveWithinDays <= a.inactiveForDays) {
      add("lastActiveWithinDays", 'Must be greater than "inactive for" (together they make a band, e.g. inactive 30–365 days).');
    }
    if (a.abandonedCheckout && a.abandonedCheckout.minHours >= a.abandonedCheckout.maxHours) {
      add("abandonedCheckout", "The first number must be smaller than the second.");
    }
    if (a.signedUpWithinDays !== null && a.signedUpOlderThanDays !== null && a.signedUpOlderThanDays > a.signedUpWithinDays) {
      add("signedUpOlderThanDays", 'Must not exceed "signed up within".');
    }
    if (a.minCoinBalance !== null && a.maxCoinBalance !== null && a.minCoinBalance > a.maxCoinBalance) {
      add("maxCoinBalance", "Must be at least the minimum balance.");
    }
    if (a.minFreeGenerations !== null && a.maxFreeGenerations !== null && a.minFreeGenerations > a.maxFreeGenerations) {
      add("maxFreeGenerations", "Must be at least the minimum.");
    }
  });

const line = (max: number, label: string, required = false) =>
  z
    .string()
    .transform((v) => cleanLine(v))
    .pipe(z.string().max(max, `${label} must be at most ${max} characters.`))
    .superRefine((v, ctx) => {
      if (required && !v) ctx.addIssue({ code: "custom", message: `${label} is required.` });
    });

const contentSchema = z.object({
  subject: line(LIMITS.subject, "Subject"),
  preheader: line(LIMITS.preheader, "Preheader"),
  heading: line(LIMITS.heading, "Heading"),
  body: z
    .string()
    .transform((v) => cleanBlock(v))
    .pipe(z.string().max(LIMITS.body, `Body must be at most ${LIMITS.body} characters.`)),
  ctaLabel: line(LIMITS.ctaLabel, "Button text"),
  ctaUrl: z.string(),
  inAppMessage: line(LIMITS.inAppMessage, "In-app message"),
});

const campaignFormSchema = z
  .object({
    name: line(LIMITS.name, "Name", true),
    type: z.string().min(1, "Choose a campaign type."),
    notes: z
      .string()
      .transform((v) => cleanBlock(v))
      .pipe(z.string().max(LIMITS.notes, `Notes must be at most ${LIMITS.notes} characters.`)),
    channels: z.array(z.enum(["email", "in_app"])).min(1, "Choose at least one channel."),
    content: contentSchema,
    audience: audienceSchema,
    maxRecipients: nullableInt(1, LIMITS.maxRecipientsPerCampaign, `Must be between 1 and ${formatCompact(LIMITS.maxRecipientsPerCampaign)}.`),
    sendAt: z.string().nullable(),
    recurrence: z.object({
      enabled: z.boolean(),
      intervalDays: z.number({ error: "Must be 1 to 365 days." }).int("Must be 1 to 365 days.").min(1, "Must be 1 to 365 days.").max(365, "Must be 1 to 365 days."),
      intervalHours: nullableInt(1, 720, "Must be a whole number of hours between 1 and 720."),
      maxRuns: z.number({ error: "Must be 0 (unlimited) or 1 to 52 runs." }).int("Must be 0 (unlimited) or 1 to 52 runs.").min(0, "Must be 0 (unlimited) or 1 to 52 runs.").max(52, "Must be 0 (unlimited) or 1 to 52 runs."),
    }),
    perMinute: nullableInt(1, 2000, "Must be between 1 and 2000."),
    priority: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  })
  .superRefine((v, ctx) => {
    const add = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
    const email = v.channels.includes("email");
    const inApp = v.channels.includes("in_app");
    if (email && !cleanLine(v.content.subject)) add(["content", "subject"], "Subject is required.");
    if (email && !cleanBlock(v.content.body)) add(["content", "body"], "Body is required.");
    if (inApp && !cleanLine(v.content.inAppMessage)) add(["content", "inAppMessage"], "In-app message is required.");
    if (v.type === "abandoned_checkout" && !v.audience.abandonedCheckout) {
      add(["audience", "abandonedCheckout"], "Set the checkout window, e.g. started 1 to 72 hours ago.");
    }

    const cta = validateCtaUrl(v.content.ctaUrl);
    const label = cleanLine(v.content.ctaLabel);
    // Non-strict tsconfig does not narrow the union on `ok`, so read the error defensively.
    if (!cta.ok) add(["content", "ctaUrl"], (cta as { error: string }).error);
    else if (label && !cta.value) add(["content", "ctaUrl"], "Add a link for the button, or clear the button text.");
    else if (cta.value && !label) add(["content", "ctaLabel"], "Add button text for the link.");

    if (v.sendAt) {
      const d = new Date(v.sendAt);
      if (Number.isNaN(d.getTime())) add(["sendAt"], "Invalid date.");
      else if (d.getTime() > Date.now() + 366 * 86_400_000) add(["sendAt"], "Cannot schedule more than a year ahead.");
    }
  });

export type CampaignFormValues = z.input<typeof campaignFormSchema>;

/** Flattens zod issues to the backend's `{ "content.ctaUrl": "message" }` shape (first message per path wins). */
function zodFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "_";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

/** Validate + normalise a form into the exact body the API accepts. */
export function validateCampaignForm(
  values: CampaignFormValues,
): { ok: true; value: CampaignInput } | { ok: false; errors: FieldErrors } {
  const r = campaignFormSchema.safeParse(values);
  if (!r.success) return { ok: false, errors: zodFieldErrors(r.error) };
  const d = r.data;
  const cta = validateCtaUrl(d.content.ctaUrl);
  return {
    ok: true,
    value: {
      ...d,
      content: { ...d.content, ctaUrl: cta.ok ? cta.value : "" },
      audience: { ...d.audience, includeEmails: dedupeEmails(d.audience.includeEmails), excludeEmails: dedupeEmails(d.audience.excludeEmails) },
      sendAt: d.sendAt ? new Date(d.sendAt).toISOString() : null,
    } as CampaignInput,
  };
}

const dedupeEmails = (list: string[]) => Array.from(new Set(list.map((e) => normalizeEmail(e)).filter((e): e is string => !!e)));

/** Settings form schema; pass /meta `settings.bounds` to follow the server exactly. */
export function buildSettingsSchema(bounds: Record<string, { min: number; max: number; int: boolean }> = SETTINGS_BOUNDS, verifiedDomain?: string) {
  const num = (key: string) => {
    const b = bounds[key] ?? SETTINGS_BOUNDS[key];
    const msg = `Must be ${b.int ? "a whole number" : "a number"} between ${formatCompact(b.min)} and ${formatCompact(b.max)}.`;
    let s = z.number({ error: msg }).min(b.min, msg).max(b.max, msg);
    if (b.int) s = s.int(msg);
    return s;
  };
  const hostname = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  return z
    .object({
      enabled: z.boolean(),
      monthlyEmailLimit: num("monthlyEmailLimit"),
      transactionalReserve: num("transactionalReserve"),
      dailyCampaignCap: num("dailyCampaignCap"),
      perUserWeeklyCap: num("perUserWeeklyCap"),
      sendRatePerMinute: num("sendRatePerMinute"),
      largeCampaignThreshold: num("largeCampaignThreshold"),
      senderName: z.string().max(80, "Up to 80 characters.").refine((v) => !/["<>]/.test(v), 'Must not contain " < >.'),
      senderAddress: z
        .string()
        .refine((v) => v === "" || !!normalizeEmail(v), "Must be a valid email address.")
        .refine((v) => v === "" || !verifiedDomain || normalizeEmail(v)?.endsWith(`@${verifiedDomain}`), verifiedDomain ? `Must end in @${verifiedDomain}.` : "Must be a valid email address."),
      replyTo: z.string().refine((v) => v === "" || !!normalizeEmail(v), "Must be a valid email address or empty."),
      postalAddress: z.string().max(300, "Up to 300 characters."),
      brandColor: z.string().refine((v) => /^#[0-9a-fA-F]{6}$/.test(v.trim()), "Use a hex colour like #4f46e5."),
      logoUrl: z
        .string()
        .refine((v) => v.trim() === "" || (/^https:\/\/\S+$/i.test(v.trim()) && v.trim().length <= 500), "Must be an https URL, or empty for the default logo."),
      footerText: z.string().max(300, "Up to 300 characters."),
    })
    .superRefine((s, ctx) => {
      if (s.transactionalReserve > s.monthlyEmailLimit) {
        ctx.addIssue({ code: "custom", path: ["transactionalReserve"], message: "Cannot exceed the monthly limit." });
      }
    });
}

/** Returns an error message when the typed launch count does not match, else null. */
export function validateConfirmCount(typed: string, expected: number): string | null {
  // The prompt shows "2,345", so typing it with the separator must work too.
  const digits = typed.replace(/[,\s]/g, "");
  if (!/^\d+$/.test(digits)) return "Type the number of recipients exactly.";
  return Number(digits) === expected ? null : `Type ${formatExact(expected)} to confirm.`;
}
