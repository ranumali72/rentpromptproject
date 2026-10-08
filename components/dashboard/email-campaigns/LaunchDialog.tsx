"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Rocket } from "lucide-react";
import { toast } from "sonner";
import { isApiError, type AudienceConfig, type CampaignDoc, type CampaignListRow } from "./api";
import { useCampaign, useCampaignMeta, useCampaignSettings, useLaunchCampaign, usePreviewAudience } from "./hooks";
import { CHANNEL_LABEL, formatCompact, formatDateTime, formatExact, typeLabel } from "./lib/display";
import { validateConfirmCount } from "./lib/validation";
import { Notice, Num, Stat } from "./ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type LaunchCampaign = CampaignListRow & Partial<Pick<CampaignDoc, "audience" | "maxRecipients">>;

interface LaunchDialogProps {
  campaign: LaunchCampaign;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SETTINGS_HREF = "/dashboard/email-campaigns?tab=settings";

function isEngineDisabled(e: unknown): boolean {
  return isApiError(e) && e.status === 409 && (e.code === "engine_disabled" || /\boff\b|disabled/i.test(e.message));
}

function utcString(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "-" : `${d.toISOString().replace("T", " ").slice(0, 16)} UTC`;
}

/** Mounts the dialog body only while open so every launch starts with fresh state (checkbox, typed count, preview). */
export function LaunchDialog({ campaign, open, onOpenChange }: LaunchDialogProps) {
  if (!open) return null;
  return <LaunchDialogBody campaign={campaign} onOpenChange={onOpenChange} />;
}

function LaunchDialogBody({ campaign, onOpenChange }: Omit<LaunchDialogProps, "open">) {
  const open = true;
  const meta = useCampaignMeta(open);
  const settings = useCampaignSettings();
  const preview = usePreviewAudience();
  const launch = useLaunchCampaign();
  // The list row has no audience; always preview against the full, current document.
  const detail = useCampaign(open ? campaign.id : undefined);
  const full: LaunchCampaign = detail.data ?? campaign;
  const { mutate: runPreview } = preview;

  const [understood, setUnderstood] = useState(false);
  const [typed, setTyped] = useState("");
  const [engineDisabled, setEngineDisabled] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const requestedFor = useRef<string | null>(null);

  const audience = useMemo(
    () => (detail.data && meta.data ? ({ ...meta.data.audience.defaults, ...(detail.data.audience ?? {}) } as AudienceConfig) : undefined),
    [meta.data, detail.data],
  );

  useEffect(() => {
    if (!meta.data || !audience) return;
    const key = `${full.id}:${full.updatedAt}`;
    if (requestedFor.current === key) return;
    requestedFor.current = key;
    runPreview({
      type: full.type,
      audience,
      maxRecipients: full.maxRecipients ?? null,
      channels: full.channels,
    });
  }, [meta.data, audience, full.id, full.updatedAt, full.type, full.maxRecipients, full.channels, runPreview]);

  const p = preview.data;
  const threshold = p?.largeCampaignThreshold ?? settings.data?.settings.largeCampaignThreshold ?? meta.data?.settings.defaults.largeCampaignThreshold ?? 1000;
  const needsTyped = !!p && (p.estimate.requiresTypedConfirmation || p.count > threshold);
  const typedError = needsTyped && typed ? validateConfirmCount(typed, p.count) : null;
  const typedOk = !needsTyped || (!!p && validateConfirmCount(typed, p.count) === null);
  const canLaunch = !!p && understood && typedOk && p.count > 0 && !launch.isPending;

  function submit() {
    if (!p) return;
    setLaunchError(null);
    setEngineDisabled(false);
    launch.mutate(
      { id: campaign.id, ...(needsTyped ? { confirmCount: p.count } : {}) },
      {
        onSuccess: (r) => {
          toast.success(r.status === "scheduled" ? "Campaign scheduled" : "Campaign launched", {
            description: `About ${formatCompact(r.estimate)} recipients.`,
          });
          onOpenChange(false);
        },
        onError: (e) => {
          if (isEngineDisabled(e)) setEngineDisabled(true);
          // The server re-counts at launch; when that differs from the (cached) preview, refresh the count and ask for it again
          // instead of re-sending the stale number forever.
          if (isApiError(e) && e.code === "confirm_required" && audience) {
            setTyped("");
            runPreview({ type: full.type, audience, maxRecipients: full.maxRecipients ?? null, channels: full.channels });
          }
          const msg = isApiError(e) ? e.message : "Could not launch the campaign.";
          setLaunchError(msg);
          toast.error(msg);
        },
      },
    );
  }

  const sendAt = full.sendAt;
  const rec = full.recurrence;
  const loadingPreview = preview.isPending || (open && !preview.data && !preview.isError && !meta.error && !detail.error);
  const previewError = preview.error ?? meta.error ?? detail.error;
  const days = p ? Math.max(1, p.estimate.daysToSend) : 1;

  return (
    <Dialog open={open} onOpenChange={(o) => !launch.isPending && onOpenChange(o)}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5 shrink-0" aria-hidden="true" />
            Launch campaign
          </DialogTitle>
          <DialogDescription>Check who gets it before you send.</DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-4 text-sm">
          <div className="min-w-0 space-y-1.5">
            <p className="truncate font-medium" title={campaign.name}>
              {campaign.name}
            </p>
            <p className="truncate text-muted-foreground" title={typeLabel(meta.data, campaign.type)}>
              {typeLabel(meta.data, campaign.type)}
            </p>
          </div>

          {loadingPreview && (
            <div className="space-y-2" role="status" aria-label="Loading audience preview">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
            </div>
          )}

          {previewError && !loadingPreview && (
            <Notice
              tone="error"
              title="Could not preview the audience"
              action={
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    requestedFor.current = null;
                    if (meta.error) void meta.refetch();
                    else if (detail.error) void detail.refetch();
                    else if (audience) {
                      requestedFor.current = `${full.id}:${full.updatedAt}`;
                      runPreview({ type: full.type, audience, maxRecipients: full.maxRecipients ?? null, channels: full.channels });
                    }
                  }}
                >
                  Retry
                </Button>
              }
            >
              {isApiError(previewError) ? previewError.message : "Something went wrong."}
            </Notice>
          )}

          {p && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Recipients" value={formatExact(p.count)} title={formatExact(p.count)} />
                <Stat
                  label="Time to send"
                  value={p.estimate.emails === 0 ? "-" : p.budget.availableToday <= 0 ? "-" : days === 1 ? "Today" : `${formatExact(days)} days`}
                  sub={
                    p.estimate.emails === 0
                      ? "No emails to send"
                      : p.budget.availableToday <= 0
                        ? "No quota today"
                        : days === 1
                          ? "Fits in today's quota"
                          : `at ${formatCompact(p.budget.availableToday)}/day`
                  }
                  title={p.budget.availableToday > 0 ? `Takes about ${formatExact(days)} ${days === 1 ? "day" : "days"} at ${formatExact(p.budget.availableToday)}/day` : undefined}
                />
                <Stat label="Today's quota" value={formatCompact(p.budget.availableToday)} title={formatExact(p.budget.availableToday)} />
                <Stat label="Month left" value={formatCompact(p.budget.remainingThisMonth)} title={formatExact(p.budget.remainingThisMonth)} />
              </div>

              {p.capped > 0 && <p className="text-muted-foreground">The maximum leaves out {formatCompact(p.capped)} more matching users.</p>}
              {p.count === 0 && <Notice tone="error">No users match this audience. Edit the campaign to widen it.</Notice>}
              {!p.estimate.fitsMonthlyAllowance && (
                <Notice tone="warn" title="Over this month's limit">
                  Sending pauses at the limit and resumes next month.
                </Notice>
              )}
              {p.budget.exhausted && <Notice tone="error">{p.budget.reason ?? "Limit reached"}. Sending resumes when the limit resets.</Notice>}

              {p.sample.length > 0 && (
                <div className="space-y-1.5">
                  <p className="font-medium">Sample recipients (masked)</p>
                  <ul className="space-y-1 text-muted-foreground">
                    {p.sample.slice(0, 5).map((s) => (
                      <li key={s.id} className="truncate" title={s.name ? `${s.maskedEmail} (${s.name})` : s.maskedEmail}>
                        {s.maskedEmail}
                        {s.name ? ` (${s.name})` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          <div className="min-w-0 space-y-1.5 rounded-md border border-border p-4">
            <p className="font-medium">Schedule</p>
            {sendAt ? (
              <p className="text-muted-foreground">
                {utcString(sendAt)} <span className="text-xs">({formatDateTime(sendAt)} local)</span>
              </p>
            ) : (
              <p className="text-muted-foreground">Starts right after launch.</p>
            )}
            {rec?.enabled && (
              <p className="text-muted-foreground">
                Repeats every{" "}
                {rec.intervalHours ? `${rec.intervalHours} hour${rec.intervalHours === 1 ? "" : "s"}` : `${rec.intervalDays} day${rec.intervalDays === 1 ? "" : "s"}`},{" "}
                {rec.maxRuns === 0 ? "no run limit" : `up to ${rec.maxRuns} run${rec.maxRuns === 1 ? "" : "s"}`}.
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1.5">
              {full.channels.map((c) => (
                <Badge key={c} variant="secondary" className="shrink-0 whitespace-nowrap">
                  {CHANNEL_LABEL[c] ?? c}
                </Badge>
              ))}
            </div>
          </div>

          {engineDisabled && (
            <Notice tone="error" title="Sending is off">
              Turn it on in{" "}
              <Link href={SETTINGS_HREF} className="font-medium underline underline-offset-4">
                Settings
              </Link>
              , then launch.
            </Notice>
          )}
          {launchError && !engineDisabled && <Notice tone="error">{launchError}</Notice>}

          {p && (
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <Checkbox id={`launch-understand-${campaign.id}`} checked={understood} onCheckedChange={(v) => setUnderstood(v === true)} />
                <Label htmlFor={`launch-understand-${campaign.id}`} className="min-w-0 font-normal leading-snug">
                  I&apos;ve checked the content and the audience.
                </Label>
              </div>
              {needsTyped && (
                <div className="space-y-1.5">
                  <Label htmlFor={`launch-count-${campaign.id}`}>Type {formatExact(p.count)} to confirm.</Label>
                  <Input
                    id={`launch-count-${campaign.id}`}
                    inputMode="numeric"
                    autoComplete="off"
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    aria-invalid={!!typedError}
                    aria-describedby={typedError ? `launch-count-err-${campaign.id}` : undefined}
                  />
                  {typedError && (
                    <p id={`launch-count-err-${campaign.id}`} className="text-xs text-destructive">
                      {typedError}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={launch.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!canLaunch}>
            {launch.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Rocket className="mr-2 h-4 w-4" aria-hidden="true" />}
            {launch.isPending ? "Launching..." : "Launch campaign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
