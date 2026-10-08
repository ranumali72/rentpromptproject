"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { isApiError, type BudgetSnapshot, type CampaignSettings, type SettingsPatch } from "./api";
import { useBudget, useCampaignMeta, useCampaignSettings, useUnsavedChangesWarning, useUpdateSettings } from "./hooks";
import { MIN_BUTTON_CONTRAST, SETTING_FIELDS, formatCompact, formatDateTime, formatExact, isHexColor, whiteTextContrast, type SettingField } from "./lib/display";
import { SETTINGS_BOUNDS, buildSettingsSchema } from "./lib/validation";
import { Counter, Folding, FormField, Notice, Panel } from "./ui";

type Key = keyof CampaignSettings;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The only keys the settings endpoint accepts. The payload is built from exactly these, never from the loaded object. */
const EDITABLE_KEYS: Key[] = [
  "enabled",
  "monthlyEmailLimit",
  "transactionalReserve",
  "dailyCampaignCap",
  "perUserWeeklyCap",
  "sendRatePerMinute",
  "largeCampaignThreshold",
  "senderName",
  "senderAddress",
  "replyTo",
  "postalAddress",
  "brandColor",
  "logoUrl",
  "footerText",
];

/** What most admins set once: the plan, a daily ceiling and how often one person may be emailed. */
const ESSENTIAL_LIMITS = SETTING_FIELDS.filter((f) => ["monthlyEmailLimit", "dailyCampaignCap", "perUserWeeklyCap"].includes(f.key));
/** Rarely changed, and safe at their defaults. Folded away under Advanced. */
const ADVANCED_LIMITS = SETTING_FIELDS.filter((f) => !ESSENTIAL_LIMITS.includes(f));
const BRANDING_KEYS: Key[] = ["brandColor", "logoUrl", "footerText"];
const ADVANCED_KEYS: Key[] = [...ADVANCED_LIMITS.map((f) => f.key), "senderAddress"];

function diffSettings(values: CampaignSettings, base: CampaignSettings): SettingsPatch {
  const patch: Record<string, unknown> = {};
  for (const k of EDITABLE_KEYS) {
    if (!same(values[k], base[k])) patch[k] = values[k];
  }
  return patch as SettingsPatch;
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading settings">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-48 w-full" />
      ))}
    </div>
  );
}

export function SettingsTab() {
  const settingsQ = useCampaignSettings();
  const metaQ = useCampaignMeta();
  const budgetQ = useBudget();

  if (settingsQ.isLoading) return <SettingsSkeleton />;
  if (settingsQ.isError || !settingsQ.data) {
    return (
      <Notice
        tone="error"
        title="Could not load settings"
        action={
          <Button size="sm" variant="outline" onClick={() => settingsQ.refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
        }
      >
        {settingsQ.error instanceof Error ? settingsQ.error.message : "Something went wrong."}
      </Notice>
    );
  }

  return (
    <SettingsForm
      server={settingsQ.data.settings}
      lastAutoPauseAt={settingsQ.data.lastAutoPauseAt}
      lastAutoPauseReason={settingsQ.data.lastAutoPauseReason}
      bounds={metaQ.data?.settings.bounds}
      defaultSender={metaQ.data?.settings.defaults.senderAddress}
      budget={budgetQ.data}
      budgetError={budgetQ.isError}
    />
  );
}

function SettingsForm(props: {
  server: CampaignSettings;
  lastAutoPauseAt: string | null;
  lastAutoPauseReason: string | null;
  bounds?: Record<string, { min: number; max: number; int: boolean }>;
  defaultSender?: string;
  budget?: BudgetSnapshot;
  budgetError: boolean;
}) {
  const { server, lastAutoPauseAt, lastAutoPauseReason, bounds, defaultSender, budget, budgetError } = props;
  const bnd = bounds ?? SETTINGS_BOUNDS;
  const schema = useMemo(() => buildSettingsSchema(bnd), [bnd]);
  const update = useUpdateSettings();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CampaignSettings>({
    resolver: zodResolver(schema),
    defaultValues: server,
    mode: "onChange",
  });

  const [formError, setFormError] = useState<string | null>(null);

  // Adopt fresh server data only when the admin has no pending edits.
  const serverKey = JSON.stringify(server);
  useEffect(() => {
    if (!isDirty) {
      reset(server);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverKey]);

  // Dirty-state guard for closing/reloading the page.
  useUnsavedChangesWarning(isDirty);

  const values = useWatch({ control }) as CampaignSettings;

  // FormField reads errors as { field: message }.
  const fieldErrors = useMemo(() => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(errors)) {
      const m = (v as { message?: unknown } | undefined)?.message;
      if (typeof m === "string") out[k] = m;
    }
    return out;
  }, [errors]);

  const save = (patch: SettingsPatch) => {
    setFormError(null);
    update.mutate(patch, {
      onSuccess: (res) => {
        reset(res.settings);
        toast.success("Settings saved");
      },
      onError: (e) => {
        if (isApiError(e)) {
          let shown = false;
          const hidden: string[] = [];
          for (const [field, message] of Object.entries(e.fieldErrors)) {
            if ((EDITABLE_KEYS as string[]).includes(field)) {
              setError(field as FieldPath<CampaignSettings>, { type: "server", message });
              shown = true;
            } else {
              hidden.push(message);
            }
          }
          setFormError(shown ? "The server rejected some settings. See the highlighted fields." : hidden.length ? `${e.message} ${hidden.join(" ")}`.trim() : e.message);
          toast.error(e.message);
        } else {
          setFormError("Could not save settings.");
          toast.error("Could not save settings.");
        }
      },
    });
  };

  const onValid = (v: CampaignSettings) => {
    const patch = diffSettings(v, server);
    if (Object.keys(patch).length === 0) {
      toast.info("No changes to save.");
      return;
    }
    save(patch);
  };

  const discard = () => {
    reset(server);
    setFormError(null);
  };

  // Live summary, derived from the current (unsaved) form values.
  const limit = Number.isFinite(values.monthlyEmailLimit) ? values.monthlyEmailLimit : 0;
  const reserve = Number.isFinite(values.transactionalReserve) ? values.transactionalReserve : 0;
  const cap = Number.isFinite(values.dailyCampaignCap) ? values.dailyCampaignCap : 0;
  const txSent = budget?.transactionalSentThisMonth ?? 0;
  const campSent = budget?.campaignSentThisMonth ?? 0;
  const daysLeft = Math.max(1, budget?.daysLeftInMonth ?? 30);
  const allowance = Math.max(0, limit - Math.max(reserve, txSent));
  const remaining = Math.max(0, allowance - campSent);
  const smoothed = Math.floor(remaining / daysLeft);
  const perDay = Math.min(cap, smoothed);

  const hasErrorIn = (keys: Key[]) => keys.some((k) => !!fieldErrors[k]);
  const limitField = (f: SettingField) => {
    const b = bnd[f.key] ?? SETTINGS_BOUNDS[f.key];
    const v = values[f.key];
    return (
      <FormField key={f.key} name={f.key} label={f.label} errors={fieldErrors} help={Number.isFinite(v) ? `${f.help} ≈ ${formatCompact(v)}` : f.help}>
        {(a) => (
          <div className="relative">
            <Input
              {...a}
              type="number"
              inputMode="decimal"
              step={b?.int === false ? "any" : "1"}
              min={b?.min}
              max={b?.max}
              className="h-10 pr-28 tabular-nums"
              {...register(f.key as FieldPath<CampaignSettings>, { valueAsNumber: true })}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">{f.unit}</span>
          </div>
        )}
      </FormField>
    );
  };

  const contrast = whiteTextContrast(values.brandColor ?? "");
  const senderDomain = (defaultSender ?? "").includes("@") ? (defaultSender ?? "").split("@").pop() : "";

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-6" aria-label="Email campaign settings">
      {lastAutoPauseAt ? (
        <Notice tone="error" title="Campaigns were auto-paused">
          {formatDateTime(lastAutoPauseAt)}
          {lastAutoPauseReason ? `: ${lastAutoPauseReason}` : ""}. Review them before resuming.
        </Notice>
      ) : null}

      {formError ? <Notice tone="error">{formError}</Notice> : null}

      <Panel title="Sending" description="The main switch for campaign emails and in-app messages.">
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="enabled"
            render={({ field }) => (
              <Checkbox id="enabled" checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} aria-describedby="enabled-help" className="mt-0.5" />
            )}
          />
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="enabled">Send campaigns</Label>
            <p id="enabled-help" className="text-xs text-muted-foreground">
              Off pauses all sending. Nothing is lost: queued messages wait until you turn it back on.
            </p>
          </div>
        </div>
        <div className="min-w-0 rounded-md border border-border bg-secondary/40 p-4 text-sm">
          <p className="font-medium" title={`${formatExact(perDay)}/day · ${formatExact(allowance)} this month`}>
            Campaigns can send about {formatCompact(perDay)} emails a day, {formatCompact(allowance)} this month.
          </p>
          <details className="pt-2 text-muted-foreground">
            <summary className="cursor-pointer text-xs">How is this worked out?</summary>
            <ul className="list-disc space-y-1.5 pl-4 pt-2 text-xs">
              <li>
                Monthly share for campaigns = plan limit - reserve = {formatCompact(limit)} - {formatCompact(reserve)} = {formatCompact(Math.max(0, limit - reserve))}
                {txSent > reserve ? ` (cut to ${formatCompact(allowance)}: account emails already used ${formatCompact(txSent)}).` : "."}
              </li>
              <li>
                Spread over the {daysLeft} {daysLeft === 1 ? "day" : "days"} left, with {formatCompact(campSent)} already sent: about {formatCompact(smoothed)}/day.
              </li>
              <li>Capped at the daily limit ({formatCompact(cap)}). Sends are delayed, never dropped, when a limit is reached.</li>
            </ul>
            {!budget && budgetError ? <p className="pt-2 text-xs">Usage could not be loaded, so the figures assume nothing was sent yet.</p> : null}
          </details>
        </div>
      </Panel>

      <Panel title="Limits" description="Protect your quota and your users' inboxes.">
        <div className="grid items-start gap-4 sm:grid-cols-3">{ESSENTIAL_LIMITS.map(limitField)}</div>
      </Panel>

      <Panel title="Sender" description="Who campaign emails come from.">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FormField
            name="senderName"
            label="Sender name"
            errors={fieldErrors}
            help="Shown as the from-name."
            counter={<Counter value={values.senderName ?? ""} max={80} />}
          >
            {(a) => <Input {...a} className="h-10" maxLength={80} autoComplete="off" {...register("senderName")} />}
          </FormField>
          <FormField name="replyTo" label="Reply-to address" errors={fieldErrors} help="Where replies go. Optional.">
            {(a) => <Input {...a} className="h-10" type="email" autoComplete="off" {...register("replyTo")} />}
          </FormField>
          <FormField
            name="postalAddress"
            label="Postal address"
            errors={fieldErrors}
            help="Required by anti-spam law. Shown in every footer."
            counter={<Counter value={values.postalAddress ?? ""} max={300} />}
            className="sm:col-span-2"
          >
            {(a) => <Textarea {...a} rows={3} maxLength={300} {...register("postalAddress")} />}
          </FormField>
        </div>
      </Panel>

      <Folding card title="Branding" description="Colour, logo and footer line of every campaign email." forceOpen={hasErrorIn(BRANDING_KEYS)}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FormField
            name="brandColor"
            label="Brand colour"
            errors={fieldErrors}
            help={
              contrast === null
                ? "Hex colour like #4f46e5."
                : contrast >= MIN_BUTTON_CONTRAST
                  ? `Readable button text (${contrast.toFixed(1)}:1)`
                  : `Too light: pick a darker colour (${contrast.toFixed(1)}:1)`
            }
          >
            {(a) => (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick brand colour"
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-background p-1"
                  value={isHexColor(values.brandColor) ? values.brandColor.toLowerCase() : "#4f46e5"}
                  onChange={(e) => setValue("brandColor", e.target.value, { shouldDirty: true, shouldValidate: true })}
                />
                <Input {...a} className="h-10 min-w-0" maxLength={7} autoComplete="off" spellCheck={false} placeholder="#4f46e5" {...register("brandColor")} />
              </div>
            )}
          </FormField>
          <FormField name="logoUrl" label="Logo URL" errors={fieldErrors} help="https image on rentprompts.com. Empty = default logo.">
            {(a) => <Input {...a} className="h-10" type="url" autoComplete="off" placeholder="https://" {...register("logoUrl")} />}
          </FormField>
          <FormField
            name="footerText"
            label="Footer text"
            errors={fieldErrors}
            help="Optional line above the unsubscribe link."
            counter={<Counter value={values.footerText ?? ""} max={300} />}
            className="sm:col-span-2"
          >
            {(a) => <Textarea {...a} rows={2} maxLength={300} {...register("footerText")} />}
          </FormField>
          <div className="min-w-0 space-y-2 rounded-md border border-border bg-secondary/40 p-4 text-center sm:col-span-2" aria-hidden="true">
            <p className="text-xs text-muted-foreground">Preview</p>
            <span
              className="inline-block rounded-md px-6 py-2 text-sm font-medium text-white"
              style={{ backgroundColor: isHexColor(values.brandColor) ? values.brandColor : "#4f46e5" }}
            >
              Button
            </span>
            {values.footerText ? <p className="break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">{values.footerText}</p> : null}
          </div>
        </div>
      </Folding>

      <Folding
        card
        title="Advanced"
        description="Account-email reserve, send speed, the large-launch check and the sender address."
        forceOpen={hasErrorIn(ADVANCED_KEYS)}
      >
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {ADVANCED_LIMITS.map(limitField)}
          <FormField
            name="senderAddress"
            label="Sender address"
            errors={fieldErrors}
            help={senderDomain ? `Must end in @${senderDomain}. Empty = default sender.` : "Must be on your verified domain. Empty = default."}
          >
            {(a) => <Input {...a} className="h-10" type="email" autoComplete="off" {...register("senderAddress")} />}
          </FormField>
        </div>
      </Folding>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-background/95 p-4 backdrop-blur">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isDirty ? "You have unsaved changes." : "All changes saved."}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={discard} disabled={!isDirty || update.isPending}>
            Discard
          </Button>
          <Button type="submit" disabled={!isDirty || update.isPending}>
            {update.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Save settings
          </Button>
        </div>
      </div>
    </form>
  );
}
