"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, LayoutTemplate, Loader2, Monitor, Send, Smartphone } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { errorMessage, type CampaignContent, type EmailTemplate } from "../api";
import { usePreviewRender, useSendTest, useTemplates } from "../hooks";
import { TemplateGallery } from "../TemplateGallery";
import { Counter, FormField, Notice, Section, fieldId } from "../ui";
import { PlaceholderNotice } from "./steps";
import { applyTemplate, contentPlaceholders, inputCls, isContentEmpty, sameContent, textareaCls, type StepProps } from "./form";

type TextKey = keyof CampaignContent;

export function ContentStep({ form, setForm, errors, meta, limits, locked }: StepProps) {
  const c = form.content;
  const lastFocused = useRef<TextKey>("body");
  const set = useCallback((k: TextKey, v: string) => setForm((f) => ({ ...f, content: { ...f.content, [k]: v } })), [setForm]);

  const templatesQ = useTemplates();
  const [galleryOpen, setGalleryOpen] = useState(false);
  // `undefined` = nothing waiting for a confirmation.
  const [pendingPick, setPendingPick] = useState<EmailTemplate | null | undefined>(undefined);

  const applyPick = (t: EmailTemplate | null) => {
    setForm((f) => applyTemplate(f, t, meta, { audience: false, type: !locked }));
    setGalleryOpen(false);
    setPendingPick(undefined);
  };
  const onPick = (t: EmailTemplate | null) => {
    // Only ask when the admin has written something that is not just an unedited library template.
    const untouched = isContentEmpty(c) || (templatesQ.data ?? []).some((tpl) => sameContent(tpl.content, c));
    if (untouched) applyPick(t);
    else setPendingPick(t);
  };

  const insertVariable = (name: string) => {
    const key = lastFocused.current;
    const el = document.getElementById(fieldId(`content.${key}`)) as HTMLInputElement | HTMLTextAreaElement | null;
    const token = `{{${name}}}`;
    const cur = c[key];
    const start = el?.selectionStart ?? cur.length;
    const end = el?.selectionEnd ?? cur.length;
    set(key, cur.slice(0, start) + token + cur.slice(end));
    requestAnimationFrame(() => {
      const target = document.getElementById(fieldId(`content.${key}`)) as HTMLInputElement | HTMLTextAreaElement | null;
      if (target) {
        target.focus();
        const pos = start + token.length;
        target.setSelectionRange(pos, pos);
      }
    });
  };

  const text = (k: TextKey, label: string, max: number, opts: { help?: string; required?: boolean; multiline?: boolean; className?: string } = {}) => (
    <FormField
      name={`content.${k}`}
      label={label}
      errors={errors}
      required={opts.required}
      help={opts.help}
      className={opts.className}
      counter={<Counter value={c[k]} max={max} />}
    >
      {(p) =>
        opts.multiline ? (
          <textarea
            {...p}
            className={textareaCls}
            rows={10}
            value={c[k]}
            maxLength={max + 200}
            onFocus={() => (lastFocused.current = k)}
            onChange={(e) => set(k, e.target.value)}
          />
        ) : (
          <input
            {...p}
            className={inputCls}
            value={c[k]}
            maxLength={max + 200}
            onFocus={() => (lastFocused.current = k)}
            onChange={(e) => set(k, e.target.value)}
            autoComplete="off"
          />
        )
      }
    </FormField>
  );

  const emailOn = form.channels.includes("email");
  const inAppOn = form.channels.includes("in_app");
  const placeholders = contentPlaceholders(c);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium" id="var-chips-label">
            Insert variable
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => setGalleryOpen(true)}>
            <LayoutTemplate className="mr-2 h-4 w-4" aria-hidden="true" />
            Change template
          </Button>
        </div>
        <div role="group" aria-labelledby="var-chips-label" className="flex flex-wrap gap-2">
          {meta.templateVariables.map((v) => (
            <button
              key={v}
              type="button"
              // keep the caret in the text field
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertVariable(v)}
              className="max-w-full truncate rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Insert variable ${v}`}
            >
              {`{{${v}}}`}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Goes in at the cursor of the field you last edited. Personalises each message.</p>

        <PlaceholderNotice placeholders={placeholders} />

        {emailOn ? (
          <Section title="Email">
            {text("subject", "Subject", limits.subject, { required: true, help: "Short and specific works best: under 50 characters." })}
            {text("preheader", "Preview text", limits.preheader, { help: "Shown after the subject in most inboxes." })}
            {text("heading", "Heading", limits.heading)}
            {text("body", "Body", limits.body, {
              multiline: true,
              required: true,
              help: "Blank line = new paragraph · - list · **bold** · ## heading · > highlight · --- divider",
            })}
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {text("ctaLabel", "Button text", limits.ctaLabel)}
              {text("ctaUrl", "Button link", limits.ctaUrl, { help: "A page like /pricing or an https://rentprompts.com link." })}
            </div>
          </Section>
        ) : null}
        {inAppOn ? (
          <Section title="In-app">
            {text("inAppMessage", "Message", limits.inAppMessage, { required: true, help: "One or two sentences, shown in the notification bell." })}
          </Section>
        ) : null}
      </div>

      {emailOn ? <PreviewPanel form={form} /> : <InAppPreview message={c.inAppMessage} />}

      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Change template</DialogTitle>
            <DialogDescription>Pick one. You can edit everything.</DialogDescription>
          </DialogHeader>
          <TemplateGallery embedded onPick={onPick} onCancel={() => setGalleryOpen(false)} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={pendingPick !== undefined} onOpenChange={(o) => !o && setPendingPick(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your current content?</AlertDialogTitle>
            <AlertDialogDescription>Your subject, heading, body and buttons will be replaced. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my content</AlertDialogCancel>
            <AlertDialogAction onClick={() => applyPick(pendingPick ?? null)}>Replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** What the bell shows for an in-app only campaign (variables stay as typed; they are filled per person). */
function InAppPreview({ message }: { message: string }) {
  return (
    <div className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start">
      <h3 className="text-sm font-semibold">In-app preview</h3>
      <div className="flex items-start gap-3 rounded-lg border bg-card p-4 shadow-sm">
        <span className="rounded-full bg-primary/10 p-2 text-primary">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="min-w-0 break-words text-sm [overflow-wrap:anywhere]">
          {message.trim() || <span className="text-muted-foreground">Your message appears here.</span>}
        </p>
      </div>
    </div>
  );
}

function PreviewPanel({ form }: { form: StepProps["form"] }) {
  const render = usePreviewRender();
  const test = useSendTest();
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  const [testError, setTestError] = useState<string | null>(null);
  const { mutate } = render;
  const key = JSON.stringify([form.type, form.content]);

  useEffect(() => {
    if (!form.type) return;
    const t = setTimeout(() => mutate({ type: form.type, content: form.content }), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mutate]);

  const sendTest = () => {
    setTestError(null);
    test.mutate(
      { type: form.type, content: form.content },
      {
        onSuccess: (r) => toast.success(`Test sent to ${r.to}`),
        onError: (e) => {
          const m = errorMessage(e, "Could not send the test email.");
          setTestError(m);
          toast.error(m);
        },
      },
    );
  };

  const data = render.data;
  const err = render.error;

  return (
    <div className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Email preview</h3>
        <div role="group" aria-label="Preview width" className="flex gap-2">
          <Button type="button" size="sm" variant={width === "desktop" ? "default" : "outline"} aria-pressed={width === "desktop"} onClick={() => setWidth("desktop")}>
            <Monitor className="mr-2 h-4 w-4" aria-hidden="true" /> Desktop
          </Button>
          <Button type="button" size="sm" variant={width === "mobile" ? "default" : "outline"} aria-pressed={width === "mobile"} onClick={() => setWidth("mobile")}>
            <Smartphone className="mr-2 h-4 w-4" aria-hidden="true" /> Mobile
          </Button>
        </div>
      </div>

      {!form.type ? (
        <p className="text-sm text-muted-foreground">Choose a type in step 1 to see a preview.</p>
      ) : (
        <>
          {data ? (
            <p className="break-words text-sm [overflow-wrap:anywhere]">
              <span className="text-muted-foreground">Subject: </span>
              <span className="font-medium">{data.subject}</span>
            </p>
          ) : null}
          {err ? <Notice tone="error">{errorMessage(err, "Could not render the preview.")}</Notice> : null}
          {data && data.unknownVariables.length > 0 ? (
            <Notice tone="warn" title="Unknown variables are left blank">
              {data.unknownVariables.map((v) => (
                <code key={v} className="mr-2 font-mono text-xs">{`{{${v}}}`}</code>
              ))}
            </Notice>
          ) : null}
          <div className="relative rounded-md border border-border bg-secondary/40 p-2">
            {render.isPending ? (
              <span className="absolute right-4 top-4 z-10" role="status" aria-label="Updating preview">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </span>
            ) : null}
            {data ? (
              <iframe
                title="Email preview"
                sandbox=""
                srcDoc={data.html}
                className={cn("mx-auto block h-[520px] max-w-full border-0 bg-white", width === "mobile" ? "w-[375px]" : "w-[640px]")}
              />
            ) : (
              <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                {render.isPending ? "Rendering..." : "Preview appears here."}
              </div>
            )}
          </div>
          {data?.inAppMessage && form.channels.includes("in_app") ? (
            <p className="break-words text-sm [overflow-wrap:anywhere]">
              <span className="text-muted-foreground">In-app: </span>
              {data.inAppMessage}
            </p>
          ) : null}
        </>
      )}

      <div className="space-y-2 border-t border-border pt-4">
        <Button type="button" variant="outline" size="sm" onClick={sendTest} disabled={!form.type || test.isPending}>
          {test.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
          Send test to me
        </Button>
        <p className="text-xs text-muted-foreground">Sends to your admin email · 5 per 10 min</p>
        {testError ? (
          <p role="alert" className="break-words text-sm text-destructive [overflow-wrap:anywhere]">
            {testError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
