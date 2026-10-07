"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError, type CampaignDoc, type CampaignInput, type CampaignMeta, type EmailTemplate, type FieldErrors } from "./api";
import { useCampaign, useCampaignMeta, useCreateCampaign, usePreviewAudience, useUnsavedChangesWarning, useUpdateCampaign } from "./hooks";
import { AudienceStep } from "./editor/AudienceStep";
import { ContentStep } from "./editor/ContentStep";
import { initialState, stepOfField, STEPS, toFormValues, type FormState, type StepProps } from "./editor/form";
import { ReviewStep, ScheduleStep, SetupStep } from "./editor/steps";
import { Stepper } from "./editor/Stepper";
import { CAN_EDIT, STATUS_LABEL } from "./lib/display";
import { limitsFrom, validateCampaignForm } from "./lib/validation";
import { Notice, Panel, fieldId } from "./ui";

export interface CampaignEditorProps {
  campaignId?: string;
  /** Template picked in the gallery for a new campaign (null = blank). */
  initialTemplate?: EmailTemplate | null;
  onDone: (id?: string) => void;
  onCancel: () => void;
}

export function CampaignEditor({ campaignId, initialTemplate, onDone, onCancel }: CampaignEditorProps) {
  const meta = useCampaignMeta();
  const campaign = useCampaign(campaignId);

  const loadError = meta.error ?? (campaignId ? campaign.error : null);
  if (loadError) {
    return (
      <Notice
        tone="error"
        title={isApiError(loadError) ? loadError.message : "Could not load the campaign editor."}
        action={
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (meta.error) void meta.refetch();
                if (campaignId && campaign.error) void campaign.refetch();
              }}
            >
              Retry
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancel}>
              Back
            </Button>
          </div>
        }
      />
    );
  }

  if (!meta.data || (campaignId && !campaign.data)) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading editor">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <EditorForm
      key={campaignId ?? "new"}
      meta={meta.data}
      doc={campaignId ? campaign.data : undefined}
      initialTemplate={initialTemplate}
      onDone={onDone}
      onCancel={onCancel}
    />
  );
}

/** validateCampaignForm result flattened (the union does not narrow without strictNullChecks). */
function validateAll(form: FormState, meta: CampaignMeta): { errors?: FieldErrors; value?: CampaignInput } {
  const r = validateCampaignForm(toFormValues(form));
  const kind = meta.types.find((t) => t.key === form.type)?.trigger?.kind ?? "manual";
  if (form.recurrence.enabled && form.recurrence.maxRuns.trim() === "0" && kind !== "automation" && kind !== "scheduled") {
    const errors = { ...((r as { errors?: FieldErrors }).errors ?? {}) };
    errors["recurrence.maxRuns"] = "Unlimited runs (0) is only allowed for automation or scheduled campaign types.";
    return { errors };
  }
  return r.ok ? { value: r.value } : { errors: (r as { errors: FieldErrors }).errors };
}

const LOCKED_KEYS = ["type", "audience", "channels"] as const;

/** One line under each step's title: what the admin decides there. */
const STEP_INTRO: Record<(typeof STEPS)[number]["key"], string> = {
  setup: "Name it, pick what kind of campaign it is, and choose where it shows up.",
  audience: "Who gets it. The type already picked a sensible audience.",
  content: "What people see. Start from the template and make it yours.",
  schedule: "When it goes out, and whether it repeats.",
  review: "Check everything once. Saving keeps it as a draft until you launch.",
};

function EditorForm({
  meta,
  doc,
  initialTemplate,
  onDone,
  onCancel,
}: {
  meta: CampaignMeta;
  doc?: CampaignDoc;
  initialTemplate?: EmailTemplate | null;
  onDone: (id?: string) => void;
  onCancel: () => void;
}) {
  const isNew = !doc;
  const locked = !!doc?.materializedAt;
  // Launched but not prepared yet (paused, or a recurring parent): the backend freezes type and channels.
  const launchedLock = !locked && !!doc?.launchedAt;
  const readOnlyStatus = !!doc && !CAN_EDIT(doc.status);
  const limits = useMemo(() => limitsFrom(meta), [meta]);

  const initial = useMemo(() => initialState(meta, doc, initialTemplate), [meta, doc, initialTemplate]);
  const [initialJson] = useState(() => JSON.stringify(initial));
  const [form, setForm] = useState<FormState>(initial);
  const [step, setStepState] = useState(0);
  // Editing a saved campaign: every step was filled before, so all of them count as reached.
  const [visited, setVisited] = useState(doc ? STEPS.length - 1 : 0);
  const setStep = (i: number) => {
    setStepState(i);
    setVisited((v) => Math.max(v, i));
  };
  const [shown, setShown] = useState<{ errors: FieldErrors; form: FormState | null }>({ errors: {}, form: null });
  const [saveError, setSaveError] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const preview = usePreviewAudience();
  const create = useCreateCampaign();
  const update = useUpdateCampaign();
  const saving = create.isPending || update.isPending;

  // Clear the error of a field as soon as it is edited? Keep it simple: re-validate the visible step on change once errors exist.
  // Once the form is edited after errors were shown, show fresh client-side results for the fields that had errors
  // (so fixed fields clear immediately) plus any new error on the current step.
  const errors = useMemo<FieldErrors>(() => {
    if (Object.keys(shown.errors).length === 0 || shown.form === form) return shown.errors;
    const r = validateAll(form, meta);
    const next: FieldErrors = {};
    if (r.errors) {
      for (const [k, v] of Object.entries(r.errors)) if (k in shown.errors || stepOfField(k) === step) next[k] = v;
    }
    return next;
  }, [shown, form, step, meta]);
  const setErrors = (errs: FieldErrors) => setShown({ errors: errs, form });

  const focusField = (key: string) => {
    const target = stepOfField(key);
    setStep(target);
    setTimeout(() => {
      const el = document.getElementById(fieldId(key)) ?? document.getElementById(fieldId(key.split(".").slice(0, 2).join(".")));
      if (el) {
        el.scrollIntoView({ block: "center" });
        el.focus();
      }
    }, 50);
  };

  const showErrors = (errs: FieldErrors) => {
    setErrors(errs);
    setTimeout(() => summaryRef.current?.focus(), 0);
  };

  const goTo = (i: number) => {
    if (i > step) {
      const r = validateAll(form, meta);
      if (r.errors) {
        const here = Object.fromEntries(Object.entries(r.errors).filter(([k]) => stepOfField(k) < i && stepOfField(k) >= step));
        if (Object.keys(here).length) {
          const firstStep = Math.min(...Object.keys(here).map(stepOfField));
          setStep(firstStep);
          showErrors(here);
          return;
        }
      }
    }
    setErrors({});
    setStep(i);
    setTimeout(() => stepHeadingRef.current?.focus(), 0);
  };

  const save = async () => {
    setSaveError(null);
    const r = validateAll(form, meta);
    if (r.errors) {
      const first = Object.keys(r.errors).sort((a, b) => stepOfField(a) - stepOfField(b))[0];
      setStep(stepOfField(first));
      showErrors(r.errors);
      return;
    }
    setErrors({});
    try {
      if (doc) {
        const input: Partial<CampaignInput> = { ...r.value };
        if (locked) for (const k of LOCKED_KEYS) delete input[k];
        if (launchedLock) {
          delete input.type;
          delete input.channels;
        }
        await update.mutateAsync({ id: doc.id, input });
        toast.success("Campaign saved");
        onDone(doc.id);
      } else {
        const created = await create.mutateAsync(r.value as CampaignInput);
        toast.success("Draft saved. Nothing is sent until you launch.");
        onDone(created.id);
      }
    } catch (e) {
      if (isApiError(e)) {
        if (Object.keys(e.fieldErrors).length) {
          const keys = Object.keys(e.fieldErrors).sort((a, b) => stepOfField(a) - stepOfField(b));
          setStep(stepOfField(keys[0]));
          showErrors(e.fieldErrors);
        }
        setSaveError(e.message);
        toast.error(e.message);
      } else {
        setSaveError("Could not save the campaign.");
        toast.error("Could not save the campaign.");
      }
    }
  };

  const dirty = useMemo(() => JSON.stringify(form) !== initialJson, [form, initialJson]);
  // Warn on tab close / reload with unsaved changes (not while saving).
  useUnsavedChangesWarning(dirty && !readOnlyStatus);

  const cancel = () => {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    onCancel();
  };

  const stepProps: StepProps = { form, setForm, errors, meta, limits, locked, lockTypeAndChannels: launchedLock };
  const errorEntries = Object.entries(errors);
  const stepsWithErrors = new Set(errorEntries.map(([k]) => stepOfField(k)));
  const last = step === STEPS.length - 1;

  return (
    <Panel title={isNew ? "New campaign" : "Edit campaign"} description={doc ? STATUS_LABEL[doc.status] : "Nothing is sent until you launch."}>
      <Stepper steps={STEPS} current={step} visited={visited} withErrors={stepsWithErrors} onSelect={goTo} />

      {readOnlyStatus && doc ? (
        <Notice tone="info">A {STATUS_LABEL[doc.status].toLowerCase()} campaign can&apos;t be edited. Only drafts and paused campaigns can.</Notice>
      ) : null}

      {errorEntries.length > 0 || saveError ? (
        <div ref={summaryRef} tabIndex={-1} className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Notice
            tone="error"
            title={
              errorEntries.length > 0 ? `Fix ${errorEntries.length} ${errorEntries.length === 1 ? "problem" : "problems"} before continuing` : (saveError ?? undefined)
            }
          >
            {errorEntries.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4">
                {errorEntries.map(([k, v]) => (
                  <li key={k}>
                    <button type="button" className="text-left underline underline-offset-4 hover:no-underline" onClick={() => focusField(k)}>
                      {v}
                    </button>
                    <span className="text-xs opacity-80"> ({STEPS[stepOfField(k)].label})</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {errorEntries.length > 0 && saveError ? <p className="pt-2 text-xs">{saveError}</p> : null}
          </Notice>
        </div>
      ) : null}

      <div className="space-y-0.5 border-t border-border pt-6">
        <h3 ref={stepHeadingRef} tabIndex={-1} className="text-base font-semibold focus-visible:outline-none">
          {STEPS[step].label}
        </h3>
        <p className="text-sm text-muted-foreground">{STEP_INTRO[STEPS[step].key]}</p>
      </div>

      <fieldset disabled={readOnlyStatus} className="min-w-0 border-0 p-0">
        <legend className="sr-only">{STEPS[step].label}</legend>
        {step === 0 && <SetupStep {...stepProps} isNew={isNew} />}
        {step === 1 && <AudienceStep {...stepProps} preview={preview} />}
        {step === 2 && <ContentStep {...stepProps} />}
        {step === 3 && <ScheduleStep {...stepProps} />}
        {step === 4 && <ReviewStep {...stepProps} preview={preview} onEdit={goTo} />}
      </fieldset>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={cancel} disabled={saving}>
            Cancel
          </Button>
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={() => goTo(step - 1)} disabled={saving}>
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {dirty && !readOnlyStatus ? <span className="hidden text-xs text-muted-foreground sm:inline">Unsaved changes</span> : null}
          <Button type="button" variant={last ? "default" : "outline"} onClick={save} disabled={saving || readOnlyStatus}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="mr-2 h-4 w-4" aria-hidden="true" />}
            {isNew ? "Save draft" : "Save changes"}
          </Button>
          {!last ? (
            <Button type="button" onClick={() => goTo(step + 1)} disabled={saving}>
              Next: {STEPS[step + 1].label} <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
