"use client";

import { useEffect } from "react";
import { Loader2, Users } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { usePreviewAudience } from "../hooks";
import { isApiError } from "../api";
import type { AudienceConfig, AudienceProvider, AudienceRole, TriState } from "../api";
import { AUDIENCE_PROVIDER_LABEL, AUDIENCE_ROLE_LABEL, describeAudience, formatCompact } from "../lib/display";
import { MAX_BEHAVIOUR_HOURS, splitEmailList } from "../lib/validation";
import { ChoiceCard, Folding, FormField, Notice, Num, fieldId } from "../ui";
import { audienceFromForm, inputCls, LOCKED_NOTE, previewRequest, textareaCls, type AudienceForm, type NumAudienceKey, type StepProps } from "./form";

type Preview = ReturnType<typeof usePreviewAudience>;

const TRI_OPTIONS: { value: TriState; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const VERIFICATION_OPTIONS: { value: AudienceConfig["verification"]; label: string; help: string }[] = [
  { value: "any", label: "Everyone", help: "Verified and unverified." },
  { value: "verified", label: "Verified", help: "Confirmed their email." },
  { value: "unverified", label: "Unverified", help: "Never confirmed their email." },
];

const TIMING_KEYS: NumAudienceKey[] = ["signedUpWithinDays", "signedUpOlderThanDays", "lastActiveWithinDays", "inactiveForDays"];
const BALANCE_KEYS: NumAudienceKey[] = ["minCoinBalance", "maxCoinBalance", "minFreeGenerations", "maxFreeGenerations"];
const TRI_KEYS = ["isPremium", "hasPurchased", "hasCreatedProduct", "hasReferrals"] as const;

/**
 * Who gets the campaign. The type already set a sensible audience, so most filters stay folded away; a group opens by
 * itself when it is in use, and its header says how many of its filters are on. The live count sits beside the filters.
 */
export function AudienceStep({ form, setForm, errors, meta, limits, locked, preview }: StepProps & { preview: Preview }) {
  const a = form.audience;
  const setA = (patch: Partial<AudienceForm>) => setForm((f) => ({ ...f, audience: { ...f.audience, ...patch } }));
  const roles = (meta.audience.roles as AudienceRole[]) ?? [];
  const providers = (meta.audience.providers as AudienceProvider[]) ?? [];
  const toggle = <T extends string>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const num = (key: NumAudienceKey, label: string, hint?: string) => (
    <FormField name={`audience.${key}`} label={label} errors={errors} help={hint}>
      {(p) => (
        <input
          {...p}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          className={inputCls}
          value={a[key]}
          disabled={locked}
          onChange={(e) => setA({ [key]: e.target.value } as Partial<AudienceForm>)}
        />
      )}
    </FormField>
  );
  const tri = (key: (typeof TRI_KEYS)[number], label: string) => (
    <FormField name={`audience.${key}`} label={label} errors={errors}>
      {(p) => (
        <select {...p} className={inputCls} value={a[key]} disabled={locked} onChange={(e) => setA({ [key]: e.target.value as TriState } as Partial<AudienceForm>)}>
          {TRI_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </FormField>
  );

  const inc = splitEmailList(a.includeEmails).length;
  const exc = splitEmailList(a.excludeEmails).length;
  const on = {
    account: (a.verification !== "any" ? 1 : 0) + (a.onboarding !== "any" ? 1 : 0) + (a.authProviders.length ? 1 : 0) + (a.roles.length < roles.length ? 1 : 0),
    timing: TIMING_KEYS.filter((k) => a[k].trim() !== "").length,
    usage: TRI_KEYS.filter((k) => a[k] !== "any").length + BALANCE_KEYS.filter((k) => a[k].trim() !== "").length,
    people: (inc ? 1 : 0) + (exc ? 1 : 0),
    cap: form.maxRecipients.trim() ? 1 : 0,
  };
  const hasError = (prefixes: string[]) => Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(`${p}.`)));
  const showCheckout = form.type === "abandoned_checkout" || !!a.abandonedCheckout;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-3">
        {locked ? <Notice tone="info">{LOCKED_NOTE}</Notice> : null}
        <p className="text-sm text-muted-foreground">The campaign type set a starting audience. Narrow it only if you need to.</p>

        <fieldset disabled={locked} className="min-w-0 space-y-3 disabled:opacity-80">
          <FilterGroup
            title="Account"
            description="Verification, roles, sign-in and onboarding"
            active={on.account}
            open
            forceOpen={hasError(["audience.roles", "audience.verification"])}
          >
            <fieldset className="space-y-2">
              <legend className="pb-2 text-sm font-medium">Email verification</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {VERIFICATION_OPTIONS.map((o) => (
                  <ChoiceCard
                    key={o.value}
                    type="radio"
                    name="audience-verification"
                    id={`${fieldId("audience.verification")}-${o.value}`}
                    checked={a.verification === o.value}
                    onChange={() => setA({ verification: o.value })}
                    title={o.label}
                    description={o.help}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2" aria-describedby={errors["audience.roles"] ? "audience-roles-err" : undefined}>
              <legend className="pb-2 text-sm font-medium">Roles</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {roles.map((r) => (
                  <div key={r} className="flex items-center gap-2">
                    <Checkbox
                      id={`${fieldId("audience.roles")}-${r}`}
                      checked={a.roles.includes(r)}
                      onCheckedChange={() => setA({ roles: toggle(a.roles, r) })}
                      aria-invalid={!!errors["audience.roles"]}
                    />
                    <Label htmlFor={`${fieldId("audience.roles")}-${r}`}>{AUDIENCE_ROLE_LABEL[r] ?? r}</Label>
                  </div>
                ))}
              </div>
              {errors["audience.roles"] ? (
                <p id="audience-roles-err" className="text-xs font-medium text-destructive">
                  {errors["audience.roles"]}
                </p>
              ) : null}
            </fieldset>
            <span id={fieldId("audience.roles")} tabIndex={-1} className="sr-only" />

            <div className="grid items-start gap-4 sm:grid-cols-2">
              <fieldset className="space-y-2">
                <legend className="pb-2 text-sm font-medium">Sign-in method</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {providers.map((p) => (
                    <div key={p} className="flex items-center gap-2">
                      <Checkbox
                        id={`${fieldId("audience.authProviders")}-${p}`}
                        checked={a.authProviders.includes(p)}
                        onCheckedChange={() => setA({ authProviders: toggle(a.authProviders, p) })}
                      />
                      <Label htmlFor={`${fieldId("audience.authProviders")}-${p}`}>{AUDIENCE_PROVIDER_LABEL[p] ?? p}</Label>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">None ticked = every method.</p>
              </fieldset>
              <FormField name="audience.onboarding" label="Onboarding" errors={errors}>
                {(p) => (
                  <select {...p} className={inputCls} value={a.onboarding} onChange={(e) => setA({ onboarding: e.target.value as AudienceForm["onboarding"] })}>
                    <option value="any">Any</option>
                    <option value="completed">Finished onboarding</option>
                    <option value="incomplete">Not finished onboarding</option>
                  </select>
                )}
              </FormField>
            </div>
          </FilterGroup>

          {showCheckout ? (
            <CheckoutWindow
              value={a.abandonedCheckout ?? null}
              onChange={(v) => setA({ abandonedCheckout: v })}
              error={errors["audience.abandonedCheckout"] ?? errors["audience.abandonedCheckout.minHours"] ?? errors["audience.abandonedCheckout.maxHours"]}
            />
          ) : null}

          <FilterGroup
            title="Activity"
            description="When they signed up and last logged in, in whole days"
            active={on.timing}
            forceOpen={hasError(TIMING_KEYS.map((k) => `audience.${k}`))}
          >
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {num("signedUpWithinDays", "Signed up in the last (days)")}
              {num("signedUpOlderThanDays", "Signed up more than (days) ago")}
              {num("lastActiveWithinDays", "Active in the last (days)")}
              {num("inactiveForDays", "Inactive for at least (days)", 'With "active in the last" it is a band, e.g. inactive 30, active in the last 365.')}
            </div>
          </FilterGroup>

          <FilterGroup
            title="Purchases and usage"
            description="Premium, purchases, products, referrals and balances"
            active={on.usage}
            forceOpen={hasError([...TRI_KEYS, ...BALANCE_KEYS].map((k) => `audience.${k}`))}
          >
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {tri("isPremium", "Premium")}
              {tri("hasPurchased", "Has bought something")}
              {tri("hasCreatedProduct", "Has created a product")}
              {tri("hasReferrals", "Has referred someone")}
              {num("minCoinBalance", "Coin balance, at least")}
              {num("maxCoinBalance", "Coin balance, at most")}
              {num("minFreeGenerations", "Free generations left, at least")}
              {num("maxFreeGenerations", "Free generations left, at most")}
            </div>
          </FilterGroup>

          <FilterGroup
            title="Specific people"
            description={`Only or never these addresses, up to ${formatCompact(limits.emailList)} each`}
            active={on.people}
            forceOpen={hasError(["audience.includeEmails", "audience.excludeEmails"])}
          >
            <EmailList
              name="audience.includeEmails"
              label="Only these emails"
              help="When filled, nobody else is considered."
              value={a.includeEmails}
              n={inc}
              max={limits.emailList}
              errors={errors}
              onChange={(v) => setA({ includeEmails: v })}
            />
            <EmailList
              name="audience.excludeEmails"
              label="Never these emails"
              value={a.excludeEmails}
              n={exc}
              max={limits.emailList}
              errors={errors}
              onChange={(v) => setA({ excludeEmails: v })}
            />
          </FilterGroup>
        </fieldset>

        <FilterGroup title="Recipient cap" description="Send to at most this many people" active={on.cap} forceOpen={hasError(["maxRecipients"])}>
          <FormField
            name="maxRecipients"
            label="Maximum recipients"
            errors={errors}
            help={`1 to ${formatCompact(limits.maxRecipientsPerCampaign)}. Empty = everyone who matches.`}
            className="max-w-xs"
          >
            {(p) => (
              <input
                {...p}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                className={inputCls}
                value={form.maxRecipients}
                disabled={locked}
                onChange={(e) => setForm((f) => ({ ...f, maxRecipients: e.target.value }))}
              />
            )}
          </FormField>
        </FilterGroup>
      </div>

      <AudiencePreviewPanel form={form} preview={preview} />
    </div>
  );
}

/** A folding group of filters; its header counts the filters in use. Opens on its own when one is on or has an error. */
function FilterGroup({
  title,
  description,
  active,
  open = false,
  forceOpen = false,
  children,
}: {
  title: string;
  description: string;
  active: number;
  open?: boolean;
  forceOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Folding
      title={title}
      description={description}
      defaultOpen={open || active > 0}
      forceOpen={forceOpen}
      badge={active > 0 ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{active} on</span> : null}
    >
      {children}
    </Folding>
  );
}

function EmailList({
  name,
  label,
  help,
  value,
  n,
  max,
  errors,
  onChange,
}: {
  name: string;
  label: string;
  help?: string;
  value: string;
  n: number;
  max: number;
  errors: Record<string, string>;
  onChange: (v: string) => void;
}) {
  return (
    <FormField
      name={name}
      label={label}
      errors={errors}
      help={help ?? "Separate with commas, spaces or new lines."}
      counter={
        <span className={n > max ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}>
          {n}/{max}
        </span>
      }
    >
      {(p) => <textarea {...p} className={textareaCls} rows={3} value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} autoComplete="off" />}
    </FormField>
  );
}

type CheckoutWindowValue = { minHours: number; maxHours: number };

/**
 * The abandoned-checkout behaviour filter: started a top-up between `minHours` and `maxHours` ago and has not paid since.
 * It must stay visible and editable: without it an abandoned-checkout email would reach every user of the audience.
 */
function CheckoutWindow({ value, onChange, error }: { value: CheckoutWindowValue | null; onChange: (v: CheckoutWindowValue) => void; error?: string }) {
  const set = (k: keyof CheckoutWindowValue, raw: string) => {
    const base = value ?? { minHours: 1, maxHours: 72 };
    onChange({ ...base, [k]: raw.trim() === "" ? Number.NaN : Number(raw) });
  };
  const show = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? String(n) : "");
  const field = (k: keyof CheckoutWindowValue, label: string, placeholder: string) => (
    <FormField name={`audience.abandonedCheckout.${k}`} label={label} errors={{}}>
      {(p) => (
        <input
          {...p}
          aria-invalid={!!error}
          type="number"
          inputMode="numeric"
          min={k === "minHours" ? 0 : 1}
          max={MAX_BEHAVIOUR_HOURS}
          step={1}
          className={inputCls}
          placeholder={placeholder}
          value={show(value?.[k])}
          onChange={(e) => set(k, e.target.value)}
        />
      )}
    </FormField>
  );
  return (
    <section className="min-w-0 space-y-4 rounded-lg border border-primary/40 p-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">Checkout window (required)</h3>
        <p className="text-xs text-muted-foreground">People who started a top-up in this window and have not paid since.</p>
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        {field("minHours", "Started at least (hours ago)", "1")}
        {field("maxHours", "Started at most (hours ago)", "72")}
      </div>
      {error ? (
        <p id={`${fieldId("audience.abandonedCheckout")}-err`} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
      <span id={fieldId("audience.abandonedCheckout")} tabIndex={-1} className="sr-only" />
    </section>
  );
}

/** Debounced (600ms) live count, the people it describes, and what it costs of this month's quota. */
function AudiencePreviewPanel({ form, preview }: { form: StepProps["form"]; preview: Preview }) {
  const request = previewRequest(form);
  const key = JSON.stringify(request);
  const { mutate } = preview;

  useEffect(() => {
    if (!request) return;
    const t = setTimeout(() => mutate(request), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mutate]);

  const data = preview.data;
  const err = preview.error;
  const who = request ? describeAudience(audienceFromForm(form.audience)) : [];

  return (
    <aside aria-labelledby="audience-preview-h" className="min-w-0 space-y-4 self-start rounded-lg border border-border bg-secondary/40 p-4 lg:sticky lg:top-4">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4" aria-hidden="true" />
        <h3 id="audience-preview-h" className="text-sm font-semibold">
          Live audience
        </h3>
        {preview.isPending ? <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin text-muted-foreground" aria-label="Updating" /> : null}
      </div>

      {!form.type ? (
        <p className="text-sm text-muted-foreground">Choose a campaign type in Setup to see who it reaches.</p>
      ) : !request ? (
        <p className="text-sm text-muted-foreground">Fix the highlighted filters to see the count.</p>
      ) : err ? (
        <Notice tone="error">{isApiError(err) ? err.message : "Could not count the audience."}</Notice>
      ) : !data ? (
        <div className="space-y-2" aria-busy="true">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
      ) : (
        <div className={preview.isPending ? "space-y-4 opacity-60" : "space-y-4"} aria-live="polite">
          <p className="text-3xl font-semibold tabular-nums">
            <Num value={data.count} /> <span className="text-sm font-normal text-muted-foreground">{data.count === 1 ? "person" : "people"}</span>
          </p>
          {data.capped > 0 ? (
            <p className="text-sm">
              The cap leaves out{" "}
              <strong>
                <Num value={data.capped} />
              </strong>{" "}
              more.
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Uses about{" "}
            <span className="font-medium text-foreground">
              <Num value={data.estimate.emails} />
            </span>{" "}
            of <Num value={data.budget.remainingThisMonth} /> emails left this month.{" "}
            {data.estimate.emails === 0
              ? ""
              : data.estimate.daysToSend <= 1
                ? "Fits in today's quota."
                : `Takes about ${data.estimate.daysToSend} days at today's quota.`}
          </p>
          {!data.estimate.fitsMonthlyAllowance ? (
            <Notice tone="warn" title="Over this month's limit">
              Sending pauses at the limit and resumes next month.
            </Notice>
          ) : null}
          {data.estimate.requiresTypedConfirmation ? (
            <p className="text-xs text-muted-foreground">
              Over <Num value={data.largeCampaignThreshold} /> people: launching asks you to type the count.
            </p>
          ) : null}
          {data.count === 0 ? <p className="text-sm text-muted-foreground">Nobody matches. Loosen a filter.</p> : null}
        </div>
      )}

      {who.length ? (
        <div className="space-y-1.5 border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground">Who</p>
          <ul className="space-y-1 text-xs">
            {who.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {data && data.sample.length > 0 ? (
        <div className="space-y-1.5 border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground">Sample (masked)</p>
          <ul className="space-y-1">
            {data.sample.map((s) => (
              <li key={s.id} className="min-w-0 truncate text-xs" title={s.name ? `${s.maskedEmail} - ${s.name}` : s.maskedEmail}>
                <span className="font-mono">{s.maskedEmail}</span>
                {s.name ? <span className="text-muted-foreground"> · {s.name}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}
