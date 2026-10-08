"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Bell, CalendarClock, CheckCircle2, Mail, Pencil, Rocket, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Channel } from "../api";
import type { usePreviewAudience } from "../hooks";
import { CATEGORY_LABEL, CHANNEL_LABEL, describeAudience, formatCaps, formatDateTime, formatExact, typeLabel } from "../lib/display";
import { ChoiceCard, Counter, FormField, Notice, Num, Section, fieldId } from "../ui";
import {
  audienceFromForm,
  audienceToForm,
  contentPlaceholders,
  inputCls,
  isoToLocalInput,
  localInputToIso,
  LAUNCHED_LOCK_NOTE,
  LOCKED_NOTE,
  previewRequest,
  recurrenceOnFor,
  STEPS,
  textareaCls,
  type StepProps,
} from "./form";

type Preview = ReturnType<typeof usePreviewAudience>;

/* ---------------- Placeholder warning (Content + Review) ---------------- */

export function PlaceholderNotice({ placeholders }: { placeholders: string[] }) {
  if (placeholders.length === 0) return null;
  return (
    <Notice tone="warn" title="Replace [placeholders] before launch">
      Found: {placeholders.join(", ")}
    </Notice>
  );
}

/* ---------------- Setup ---------------- */

const CHANNEL_CHOICES: Array<{ key: Channel; description: string; icon: typeof Mail }> = [
  { key: "email", description: "An email in the inbox, with a subject, body and button.", icon: Mail },
  { key: "in_app", description: "A short message in the notification bell.", icon: Bell },
];

export function SetupStep({ form, setForm, errors, meta, limits, locked, lockTypeAndChannels, isNew }: StepProps & { isNew: boolean }) {
  const typeLocked = locked || !!lockTypeAndChannels;
  const selected = meta.types.find((t) => t.key === form.type);
  const caps = selected ? formatCaps(selected.cooldownDays, selected.maxPerUser) : "";
  const toggleChannel = (ch: Channel) => setForm((f) => ({ ...f, channels: f.channels.includes(ch) ? f.channels.filter((x) => x !== ch) : [...f.channels, ch] }));

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormField name="name" label="Campaign name" required errors={errors} help="Only admins see it." counter={<Counter value={form.name} max={limits.name} />}>
          {(a) => (
            <input
              {...a}
              className={inputCls}
              value={form.name}
              maxLength={limits.name}
              placeholder="e.g. October win-back"
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              autoComplete="off"
            />
          )}
        </FormField>

        <FormField
          name="type"
          label="Campaign type"
          required
          errors={errors}
          help={locked ? LOCKED_NOTE : typeLocked ? LAUNCHED_LOCK_NOTE : "Sets the starting audience and the unsubscribe group."}
        >
          {(a) => (
            <select
              {...a}
              className={inputCls}
              value={form.type}
              disabled={typeLocked}
              onChange={(e) => {
                const t = meta.types.find((x) => x.key === e.target.value);
                if (!t) setForm((f) => ({ ...f, type: e.target.value }));
                // A new campaign also takes the type's default audience; content is never overwritten here.
                else if (isNew) setForm((f) => ({ ...f, type: t.key, audience: audienceToForm(t.defaultAudience, meta.audience.defaults) }));
                else setForm((f) => ({ ...f, type: t.key }));
              }}
            >
              <option value="">Select a type...</option>
              {form.type && !selected ? <option value={form.type}>{typeLabel(meta, form.type)}</option> : null}
              {meta.categories.map((cat) => (
                <optgroup key={cat} label={CATEGORY_LABEL[cat] ?? cat}>
                  {meta.types
                    .filter((t) => t.category === cat)
                    .map((t) => (
                      <option key={t.key} value={t.key}>
                        {t.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          )}
        </FormField>
      </div>

      {selected ? (
        <div className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 rounded-lg bg-secondary/40 p-4 text-sm">
          <p className="min-w-0 flex-1 basis-64">{selected.description}</p>
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="shrink-0 whitespace-nowrap">
              {CATEGORY_LABEL[selected.category] ?? selected.category}
            </Badge>
            {caps ? <span>{caps}</span> : null}
          </span>
        </div>
      ) : null}

      <fieldset className="min-w-0 space-y-2" aria-describedby={errors.channels ? `${fieldId("channels")}-err` : undefined}>
        <legend className="pb-2 text-sm font-medium">
          Channels <span className="font-normal text-muted-foreground">(pick one or both)</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {CHANNEL_CHOICES.map((c) => (
            <ChoiceCard
              key={c.key}
              type="checkbox"
              id={`${fieldId("channels")}-${c.key}`}
              checked={form.channels.includes(c.key)}
              onChange={() => toggleChannel(c.key)}
              title={CHANNEL_LABEL[c.key]}
              description={c.description}
              icon={c.icon}
              disabled={typeLocked}
            />
          ))}
        </div>
        <span id={fieldId("channels")} tabIndex={-1} className="sr-only" />
        {errors.channels ? (
          <p id={`${fieldId("channels")}-err`} className="text-xs font-medium text-destructive">
            {errors.channels}
          </p>
        ) : typeLocked ? (
          <p className="text-xs text-muted-foreground">{locked ? LOCKED_NOTE : LAUNCHED_LOCK_NOTE}</p>
        ) : null}
      </fieldset>

      <FormField name="notes" label="Internal notes" errors={errors} help="Optional. Only admins see it." counter={<Counter value={form.notes} max={limits.notes} />}>
        {(a) => (
          <textarea
            {...a}
            className={cn(textareaCls, "min-h-[80px]")}
            rows={3}
            value={form.notes}
            maxLength={limits.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        )}
      </FormField>
    </div>
  );
}

/* ---------------- Schedule ---------------- */

/** Tomorrow at 10:00 in the admin's time zone: a sensible first value when they choose to schedule. */
function tomorrowAtTen(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return isoToLocalInput(d.toISOString());
}

export function ScheduleStep({ form, setForm, errors, meta }: StepProps) {
  const typeMeta = meta.types.find((t) => t.key === form.type);
  const triggerKind = typeMeta?.trigger?.kind ?? "manual";
  const allowUnlimited = triggerKind === "automation" || triggerKind === "scheduled";
  const intervalKey = form.recurrence.unit === "hours" ? "recurrence.intervalHours" : "recurrence.intervalDays";
  const [later, setLater] = useState(() => form.sendAtLocal !== "");

  const iso = localInputToIso(form.sendAtLocal);
  // eslint-disable-next-line react-hooks/purity -- display-only hint, recomputed on every edit
  const isPast = iso ? new Date(iso).getTime() <= Date.now() : false;
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "local time";
  const setRec = (patch: Partial<StepProps["form"]["recurrence"]>) => setForm((f) => ({ ...f, recurrence: { ...f.recurrence, ...patch } }));

  return (
    <div className="space-y-6">
      <fieldset className="min-w-0 space-y-3">
        <legend className="pb-1 text-sm font-medium">When should it send?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <ChoiceCard
            type="radio"
            name="send-when"
            id="f-send-now"
            checked={!later}
            onChange={() => {
              setLater(false);
              setForm((f) => ({ ...f, sendAtLocal: "" }));
            }}
            title="When I launch it"
            description="Sending starts right after you launch."
            icon={Rocket}
          />
          <ChoiceCard
            type="radio"
            name="send-when"
            id="f-send-later"
            checked={later}
            onChange={() => {
              setLater(true);
              setForm((f) => ({ ...f, sendAtLocal: f.sendAtLocal || tomorrowAtTen() }));
            }}
            title="At a set time"
            description="You still launch it first; it waits until then."
            icon={CalendarClock}
          />
        </div>
        {later ? (
          <FormField
            name="sendAt"
            label={`Date and time (${tz})`}
            errors={errors}
            help={isPast ? "This time has passed: it sends right after launch." : iso ? `${iso.replace("T", " ").replace(/:\d\d\.\d+Z$/, "")} UTC` : undefined}
            className="max-w-sm"
          >
            {(p) => (
              <input
                {...p}
                type="datetime-local"
                className={inputCls}
                value={form.sendAtLocal}
                onChange={(e) => setForm((f) => ({ ...f, sendAtLocal: e.target.value }))}
              />
            )}
          </FormField>
        ) : null}
      </fieldset>

      <Section title="Repeat" description="Optional. Each run sends to people who match the audience at that time and have not had it yet.">
        <div className="flex items-center gap-2">
          <Checkbox
            id="f-recurrence-enabled"
            checked={form.recurrence.enabled}
            onCheckedChange={(v) =>
              setForm((f) => ({ ...f, recurrence: v === true ? recurrenceOnFor(f.recurrence, typeMeta?.trigger?.everyHours) : { ...f.recurrence, enabled: false } }))
            }
          />
          <Label htmlFor="f-recurrence-enabled">Repeat this campaign</Label>
        </div>
        {form.recurrence.enabled ? (
          <div className="grid items-start gap-4 sm:grid-cols-3">
            <FormField name={intervalKey} label="Every" errors={errors} help={form.recurrence.unit === "hours" ? "1 to 720 hours" : "1 to 365 days"}>
              {(p) => (
                <input
                  {...p}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={form.recurrence.unit === "hours" ? 720 : 365}
                  className={inputCls}
                  value={form.recurrence.interval}
                  onChange={(e) => setRec({ interval: e.target.value })}
                />
              )}
            </FormField>
            <FormField name="recurrence.unit" label="Unit" errors={errors}>
              {(p) => (
                <select {...p} className={inputCls} value={form.recurrence.unit} onChange={(e) => setRec({ unit: e.target.value === "hours" ? "hours" : "days" })}>
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                </select>
              )}
            </FormField>
            <FormField
              name="recurrence.maxRuns"
              label="Stop after"
              errors={errors}
              help={allowUnlimited ? "runs (0 = never stop, up to 52)" : "runs, including the first (up to 52)"}
            >
              {(p) => (
                <input
                  {...p}
                  type="number"
                  inputMode="numeric"
                  min={allowUnlimited ? 0 : 1}
                  max={52}
                  className={inputCls}
                  value={form.recurrence.maxRuns}
                  onChange={(e) => setRec({ maxRuns: e.target.value })}
                />
              )}
            </FormField>
          </div>
        ) : null}
      </Section>
    </div>
  );
}

/* ---------------- Review ---------------- */

type CheckState = "ok" | "warn" | "error";
const CHECK_ICON: Record<CheckState, { icon: typeof CheckCircle2; cls: string; label: string }> = {
  ok: { icon: CheckCircle2, cls: "text-status-success", label: "Done" },
  warn: { icon: AlertTriangle, cls: "text-status-warning", label: "Check" },
  error: { icon: XCircle, cls: "text-destructive", label: "Missing" },
};

function ReviewCard({ title, step, onEdit, children }: { title: string; step: number; onEdit: (step: number) => void; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{title}</h4>
        <Button type="button" variant="ghost" size="sm" className="h-8" onClick={() => onEdit(step)} aria-label={`Edit ${title.toLowerCase()}`}>
          <Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Edit
        </Button>
      </div>
      <dl className="space-y-2 text-sm">{children}</dl>
    </section>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** A launch checklist first (what would stop or embarrass the send), then each step's choices with a jump back to edit. */
export function ReviewStep({ form, meta, locked, preview, onEdit }: StepProps & { preview: Preview; onEdit: (step: number) => void }) {
  const type = meta.types.find((t) => t.key === form.type);
  const request = previewRequest(form);
  const requestKey = JSON.stringify(request);
  const { mutate } = preview;
  // Count the audience again on arrival: filters may have changed since the Audience step last counted.
  useEffect(() => {
    if (request) mutate(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, mutate]);

  const c = form.content;
  const emailOn = form.channels.includes("email");
  const inAppOn = form.channels.includes("in_app");
  const placeholders = contentPlaceholders(c);
  const iso = localInputToIso(form.sendAtLocal);
  // eslint-disable-next-line react-hooks/purity -- display-only, recomputed on every render
  const isPast = iso ? new Date(iso).getTime() <= Date.now() : false;
  const count = preview.data?.count;
  const who = request ? describeAudience(audienceFromForm(form.audience)) : [];
  const step = (key: (typeof STEPS)[number]["key"]) => STEPS.findIndex((s) => s.key === key);

  const checks: Array<{ state: CheckState; text: string; step: number }> = [
    {
      state: form.name.trim() && form.type ? "ok" : "error",
      text: form.name.trim() && form.type ? "Name and type are set" : "Add a name and a type",
      step: step("setup"),
    },
    {
      state: count === undefined ? "warn" : count > 0 ? "ok" : "error",
      text:
        count === undefined
          ? preview.isPending
            ? "Counting the audience..."
            : "Audience not counted yet"
          : count > 0
            ? `${formatExact(count)} people match the audience`
            : "Nobody matches the audience",
      step: step("audience"),
    },
    ...(emailOn
      ? [
          {
            state: (c.subject.trim() && c.body.trim() ? "ok" : "error") as CheckState,
            text: c.subject.trim() && c.body.trim() ? "Email has a subject and a body" : "Email needs a subject and a body",
            step: step("content"),
          },
        ]
      : []),
    ...(inAppOn
      ? [
          {
            state: (c.inAppMessage.trim() ? "ok" : "error") as CheckState,
            text: c.inAppMessage.trim() ? "In-app message is written" : "Write the in-app message",
            step: step("content"),
          },
        ]
      : []),
    ...(c.ctaLabel.trim() && !c.ctaUrl.trim() ? [{ state: "error" as CheckState, text: "The button has no link", step: step("content") }] : []),
    { state: placeholders.length ? "error" : "ok", text: placeholders.length ? `Replace ${placeholders.join(", ")}` : "No [placeholders] left", step: step("content") },
    {
      state: isPast ? "warn" : "ok",
      text: iso ? (isPast ? "The send time has passed: it sends right after launch" : `Sends ${formatDateTime(iso)}`) : "Sends when you launch it",
      step: step("schedule"),
    },
  ];
  const blocking = checks.filter((x) => x.state === "error").length;

  return (
    <div className="space-y-6">
      <section aria-labelledby="checklist-h" className="space-y-3 rounded-lg border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 id="checklist-h" className="text-sm font-semibold">
            Before you launch
          </h4>
          <span className={cn("text-xs font-medium", blocking ? "text-destructive" : "text-status-success")}>
            {blocking ? `${blocking} to fix` : "Ready to save and launch"}
          </span>
        </div>
        <ul className="space-y-2">
          {checks.map((x) => {
            const I = CHECK_ICON[x.state];
            return (
              <li key={x.text} className="flex items-start gap-2 text-sm">
                <I.icon className={cn("mt-0.5 h-4 w-4 shrink-0", I.cls)} aria-hidden="true" />
                <span className="sr-only">{I.label}: </span>
                <span className="min-w-0 flex-1 break-words">{x.text}</span>
                {x.state !== "ok" ? (
                  <button type="button" onClick={() => onEdit(x.step)} className="shrink-0 text-xs underline underline-offset-4 hover:no-underline">
                    Fix
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">Saving keeps it as a draft. Nothing is sent until you press Launch on the campaign page.</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ReviewCard title="Setup" step={step("setup")} onEdit={onEdit}>
          <Item label="Name">{form.name || "-"}</Item>
          <Item label="Type">{type ? `${type.label} (${CATEGORY_LABEL[type.category] ?? type.category})` : typeLabel(meta, form.type)}</Item>
          <Item label="Channels">{form.channels.map((ch) => CHANNEL_LABEL[ch]).join(" + ") || "-"}</Item>
        </ReviewCard>

        <ReviewCard title="Audience" step={step("audience")} onEdit={onEdit}>
          <Item label="People">
            {count !== undefined ? (
              <>
                <Num value={count} exact /> {preview.data && !preview.data.estimate.fitsMonthlyAllowance ? "· over this month's limit" : ""}
              </>
            ) : (
              "-"
            )}
            {form.maxRecipients ? <span className="text-muted-foreground"> (capped at {formatExact(Number(form.maxRecipients))})</span> : null}
          </Item>
          <Item label="Who">
            {who.length ? (
              <ul className="space-y-0.5">
                {who.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : (
              "-"
            )}
          </Item>
        </ReviewCard>

        <ReviewCard title="Content" step={step("content")} onEdit={onEdit}>
          {emailOn ? (
            <>
              <Item label="Subject">{c.subject || "-"}</Item>
              <Item label="Heading">{c.heading || "-"}</Item>
              <Item label="Button">{c.ctaLabel ? `${c.ctaLabel} → ${c.ctaUrl || "(no link)"}` : "None"}</Item>
            </>
          ) : null}
          {inAppOn ? <Item label="In-app">{c.inAppMessage || "-"}</Item> : null}
        </ReviewCard>

        <ReviewCard title="Schedule" step={step("schedule")} onEdit={onEdit}>
          <Item label="Send">{iso ? formatDateTime(iso) : "When launched"}</Item>
          <Item label="Repeat">
            {form.recurrence.enabled
              ? `Every ${form.recurrence.interval} ${form.recurrence.unit}, ${form.recurrence.maxRuns === "0" ? "until stopped" : `${form.recurrence.maxRuns} runs`}`
              : "No"}
          </Item>
        </ReviewCard>
      </div>
      {locked ? <p className="text-sm text-muted-foreground">Type, audience and channels are locked and stay as they are.</p> : null}
    </div>
  );
}
