"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, BarChart3, Check, Copy, Download, Loader2, Pause, Pencil, Play, RefreshCw, Rocket, Search, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage, isApiError, type CampaignDetailStats, type CampaignDoc, type CampaignMeta, type RecipientRow, type RecipientStatus } from "./api";
import {
  emailCampaignKeys,
  isLiveStatus,
  useCampaign,
  useCampaignList,
  useCampaignMeta,
  useCampaignStats,
  useCancelCampaign,
  useDebounced,
  useDuplicateCampaign,
  useExportRecipientsCsv,
  usePauseCampaign,
  usePreviewRender,
  useRecipients,
  useResumeCampaign,
} from "./hooks";
import {
  ANALYTICS_HREF,
  CAN_CANCEL,
  CAN_EDIT,
  CAN_LAUNCH,
  CAN_PAUSE,
  CAN_RESUME,
  CATEGORY_LABEL,
  CHANNEL_LABEL,
  BADGE_CHIP,
  METRICS,
  RECIPIENT_STATUS_BADGE,
  SKIP_REASON_LABEL,
  describeAudience,
  formatCompact,
  formatDateTime,
  formatExact,
  formatPct,
  labelFor,
  typeLabel,
} from "./lib/display";
import { LaunchDialog } from "./LaunchDialog";
import { CampaignStatusLine, EmailTrendChart, NotSentBreakdown, Notice, Num, Panel, ReputationRow, Stat, StatusBadge, downloadBlob } from "./ui";

const LIST_URL = "/dashboard/email-campaigns?tab=campaigns";
const POLL_MS = 5_000;
const PAGE_SIZE = 25;
const ALL = "__all__";
const LINK_CLS =
  "inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const errMsg = errorMessage;

type Confirm = "pause" | "resume" | "cancel" | "duplicate" | null;

export function CampaignDetail({ id }: { id: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const cachedStatus = qc.getQueryData<CampaignDoc>(emailCampaignKeys.detail(id))?.status;
  // Scheduled polls too, so the page flips to Preparing/Sending within seconds of the sender picking the campaign up.
  const liveInterval = () => (isLiveStatus(qc.getQueryData<CampaignDoc>(emailCampaignKeys.detail(id))?.status) ? POLL_MS : false);
  const campaignQ = useCampaign(id, { refetchInterval: liveInterval });
  const statsQ = useCampaignStats(id, { refetchInterval: liveInterval });
  const polling = isLiveStatus(campaignQ.data?.status);
  const typeMeta = useCampaignMeta();
  const campaign = campaignQ.data;

  const [confirm, setConfirm] = useState<Confirm>(null);
  // Set when resume answered confirm_required: the audience grew past the large-campaign threshold while paused.
  const [resumeGate, setResumeGate] = useState<{ message: string; typed: string } | null>(null);
  const [launchOpen, setLaunchOpen] = useState(false);
  const pause = usePauseCampaign();
  const resume = useResumeCampaign();
  const cancel = useCancelCampaign();
  const duplicate = useDuplicateCampaign();
  const busy = pause.isPending || resume.isPending || cancel.isPending || duplicate.isPending;

  async function runConfirmed() {
    const action = confirm;
    setConfirm(null);
    try {
      if (action === "pause") {
        await pause.mutateAsync(id);
        toast.success("Campaign paused");
      } else if (action === "resume") {
        try {
          await resume.mutateAsync(id);
        } catch (e) {
          if (isApiError(e) && e.code === "confirm_required") {
            setResumeGate({ message: e.message, typed: "" });
            return;
          }
          throw e;
        }
        toast.success("Campaign resumed");
      } else if (action === "cancel") {
        await cancel.mutateAsync(id);
        toast.success("Campaign cancelled");
      } else if (action === "duplicate") {
        const r = await duplicate.mutateAsync(id);
        toast.success("Duplicated as a new draft");
        router.push(`/dashboard/email-campaigns/${encodeURIComponent(r.newId)}`);
      }
    } catch (e) {
      toast.error(errMsg(e));
    }
  }

  async function resumeWithCount() {
    if (!resumeGate) return;
    const digits = resumeGate.typed.replace(/[,\s]/g, "");
    if (!/^\d+$/.test(digits)) {
      setResumeGate({ ...resumeGate, message: "Type the number of recipients exactly." });
      return;
    }
    try {
      await resume.mutateAsync({ id, confirmCount: Number(digits) });
      setResumeGate(null);
      toast.success("Campaign resumed");
    } catch (e) {
      if (isApiError(e) && e.code === "confirm_required") setResumeGate({ message: e.message, typed: "" });
      else {
        setResumeGate(null);
        toast.error(errMsg(e));
      }
    }
  }

  const backLink = (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <Link href={LIST_URL} className={LINK_CLS}>
        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /> Back to campaigns
      </Link>
      <Link href={ANALYTICS_HREF} className={LINK_CLS}>
        <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" /> All analytics
      </Link>
    </div>
  );

  if (campaignQ.isLoading) {
    return (
      <div className="mx-auto w-full max-w-[72rem] space-y-6 whitespace-normal px-4 py-6 sm:px-6" aria-busy="true" aria-label="Loading campaign">
        {backLink}
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (campaignQ.isError || !campaign) {
    return (
      <div className="mx-auto w-full max-w-[72rem] space-y-6 whitespace-normal px-4 py-6 sm:px-6">
        {backLink}
        <Notice
          tone="error"
          title="Could not load this campaign"
          action={
            <Button size="sm" variant="outline" onClick={() => campaignQ.refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Retry
            </Button>
          }
        >
          {errMsg(campaignQ.error, "Campaign not found.")}
        </Notice>
      </div>
    );
  }

  const catLabel = campaign.category ? labelFor(CATEGORY_LABEL, campaign.category) : null;
  const flagged = campaign.status === "paused" || campaign.status === "failed";

  return (
    <div className="mx-auto w-full max-w-[72rem] space-y-6 whitespace-normal px-4 py-6 sm:px-6">
      {backLink}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="line-clamp-2 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]" title={campaign.name}>
            {campaign.name}
          </h1>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <StatusBadge status={campaign.status} />
            <span className="min-w-0 truncate" title={typeLabel(typeMeta.data, campaign.type)}>
              {typeLabel(typeMeta.data, campaign.type)}
            </span>
            {catLabel && (
              <Badge variant="outline" className="shrink-0 whitespace-nowrap">
                {catLabel}
              </Badge>
            )}
            {polling && (
              <span className="inline-flex items-center gap-1" role="status">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Live · updates every {POLL_MS / 1000}s
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {CAN_LAUNCH(campaign.status) && (
            <Button onClick={() => setLaunchOpen(true)} disabled={busy}>
              <Rocket className="mr-2 h-4 w-4" aria-hidden="true" /> Launch
            </Button>
          )}
          {CAN_EDIT(campaign.status) && (
            <Button asChild variant="outline">
              <Link href={`/dashboard/email-campaigns?tab=campaigns&edit=${encodeURIComponent(campaign.id)}`}>
                <Pencil className="mr-2 h-4 w-4" aria-hidden="true" /> Edit
              </Link>
            </Button>
          )}
          {CAN_PAUSE(campaign.status) && (
            <Button variant="outline" onClick={() => setConfirm("pause")} disabled={busy}>
              <Pause className="mr-2 h-4 w-4" aria-hidden="true" /> Pause
            </Button>
          )}
          {CAN_RESUME(campaign.status) && (
            <Button variant="outline" onClick={() => setConfirm("resume")} disabled={busy}>
              <Play className="mr-2 h-4 w-4" aria-hidden="true" /> Resume
            </Button>
          )}
          <Button variant="outline" onClick={() => setConfirm("duplicate")} disabled={busy}>
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" /> Duplicate
          </Button>
          {CAN_CANCEL(campaign.status) && (
            <Button variant="destructive" onClick={() => setConfirm("cancel")} disabled={busy}>
              <XCircle className="mr-2 h-4 w-4" aria-hidden="true" /> Cancel
            </Button>
          )}
        </div>
      </header>

      <CampaignStatusLine status={campaign.status} sendAt={campaign.sendAt} pending={statsQ.data?.byStatus?.pending} />

      {(campaign.pauseReason || campaign.lastError) && (
        <Notice tone={flagged ? "error" : "warn"} title={campaign.status === "paused" ? "Paused" : "Needs attention"}>
          {campaign.pauseReason && <p>{campaign.pauseReason}</p>}
          {campaign.lastError && <p>{campaign.lastError}</p>}
        </Notice>
      )}

      <ResultsSection q={statsQ} status={campaign.status} />
      <SetupPanel campaign={campaign} meta={typeMeta.data} />
      <RecurrencePanel campaign={campaign} />
      {campaign.recurrence?.enabled && !campaign.parentCampaign && <RunsPanel parentId={id} />}
      <ContentPanel campaign={campaign} />
      {/* Recipients are picked at launch: a draft has none to list. */}
      {campaign.status !== "draft" && <RecipientsPanel id={id} />}

      <LaunchDialog campaign={campaign} open={launchOpen} onOpenChange={setLaunchOpen} />

      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "pause" && "Pause this campaign?"}
              {confirm === "resume" && "Resume this campaign?"}
              {confirm === "cancel" && "Cancel this campaign?"}
              {confirm === "duplicate" && "Duplicate this campaign?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "pause" && "Sending stops after the messages already in flight. You can resume later."}
              {confirm === "resume" && "Sending continues for queued recipients and follows the current limits."}
              {confirm === "cancel" && "Queued recipients are skipped. This can't be undone."}
              {confirm === "duplicate" && "Creates a new draft with the same content and audience. Nothing is sent."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep as is</AlertDialogCancel>
            <AlertDialogAction onClick={runConfirmed}>
              {confirm === "pause" && "Pause"}
              {confirm === "resume" && "Resume"}
              {confirm === "cancel" && "Cancel campaign"}
              {confirm === "duplicate" && "Duplicate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resumeGate !== null} onOpenChange={(o) => !o && !resume.isPending && setResumeGate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm the bigger audience</AlertDialogTitle>
            <AlertDialogDescription>{resumeGate?.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="resume-confirm-count">Number of recipients</Label>
            <Input
              id="resume-confirm-count"
              inputMode="numeric"
              autoComplete="off"
              value={resumeGate?.typed ?? ""}
              onChange={(e) => resumeGate && setResumeGate({ ...resumeGate, typed: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") void resumeWithCount();
              }}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={resume.isPending}>Keep paused</AlertDialogCancel>
            <Button onClick={() => void resumeWithCount()} disabled={resume.isPending || !resumeGate?.typed.trim()}>
              {resume.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Resume
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default CampaignDetail;

/* ---------------- Shared bits ---------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/* ---------------- Results ---------------- */

const PROGRESS = [
  { key: "sent", label: "Sent", cls: "bg-status-success" },
  { key: "waiting", label: "Waiting", cls: "bg-status-info" },
  { key: "skipped", label: "Skipped", cls: "bg-status-warning" },
  { key: "failed", label: "Failed", cls: "bg-destructive" },
] as const;

/** Where every recipient stands: one bar that always adds up to the audience. */
function DeliveryProgress({ byStatus }: { byStatus: CampaignDetailStats["byStatus"] }) {
  const n = { sent: byStatus.sent, waiting: byStatus.pending + byStatus.sending, skipped: byStatus.skipped, failed: byStatus.failed };
  const total = Math.max(byStatus.total, 1);
  return (
    <div className="min-w-0 space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium">
          <span className="tabular-nums">{formatExact(n.sent)}</span> of <span className="tabular-nums">{formatExact(byStatus.total)}</span> recipients emailed
        </p>
        <p className="text-xs tabular-nums text-muted-foreground">{formatPct(n.sent / total)}</p>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        {PROGRESS.map((p) => (n[p.key] > 0 ? <div key={p.key} className={p.cls} style={{ width: `${(n[p.key] / total) * 100}%` }} /> : null))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {PROGRESS.map((p) => (
          <li key={p.key} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", p.cls)} aria-hidden="true" />
            {p.label} <span className="font-medium tabular-nums text-foreground">{formatExact(n[p.key])}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Progress, the four headline numbers, reputation, then the detail. A draft shows nothing; a launched campaign says why it is empty. */
function ResultsSection({ q, status }: { q: ReturnType<typeof useCampaignStats>; status: string }) {
  const stats = q.data;
  if (q.isLoading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading results">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (q.isError || !stats) {
    return (
      <Notice
        tone="error"
        title="Could not load results"
        action={
          <Button size="sm" variant="outline" onClick={() => q.refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Retry
          </Button>
        }
      >
        {errMsg(q.error)}
      </Notice>
    );
  }
  const { byStatus, counts, rates, daily, bySkipReason, inApp } = stats;
  if (byStatus.total === 0 && inApp.created === 0) {
    return status === "draft" ? null : (
      <Panel title="Results">
        <p className="text-sm text-muted-foreground">Nothing has been sent yet. Results appear here as soon as the first emails go out.</p>
      </Panel>
    );
  }
  const of = (n: number, total: number, word: string) => `${formatCompact(n)} of ${formatCompact(total)} ${word}`;

  return (
    <section aria-labelledby="stats-h" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="stats-h" className="text-base font-semibold">
          Results
        </h2>
        <p className="text-xs text-muted-foreground">
          All time{typeof stats.runs === "number" ? ` · across ${formatExact(stats.runs)} run${stats.runs === 1 ? "" : "s"}` : ""} · updated{" "}
          {formatDateTime(stats.generatedAt)}
        </p>
      </div>

      {byStatus.total > 0 ? <DeliveryProgress byStatus={byStatus} /> : null}

      {counts.sent > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat
              label={METRICS.sent.label}
              value={formatCompact(counts.sent)}
              title={formatExact(counts.sent)}
              sub={`${formatCompact(counts.openEvents)} opens, ${formatCompact(counts.clickEvents)} clicks in total`}
            />
            <Stat label={METRICS.delivered.label} value={formatPct(rates.deliveryRate)} sub={of(counts.delivered, counts.sent, "sent")} />
            <Stat label={METRICS.opened.label} value={formatPct(rates.openRate)} sub={of(counts.opened, counts.delivered, "delivered")} title={METRICS.opened.caveat} />
            <Stat
              label={METRICS.clicked.label}
              value={formatPct(rates.clickRate)}
              sub={`${of(counts.clicked, counts.delivered, "delivered")} · ${formatPct(rates.clickToOpenRate)} of openers`}
            />
          </div>
          <ReputationRow counts={counts} rates={rates} />
        </>
      ) : null}

      {inApp.created > 0 ? (
        <p className="text-sm text-muted-foreground">
          In-app: <span className="font-medium tabular-nums text-foreground">{formatExact(inApp.created)}</span> notifications,{" "}
          <span className="font-medium tabular-nums text-foreground">{formatPct(inApp.readRate)}</span> read.
        </p>
      ) : null}

      {daily.length || bySkipReason.length ? (
        <div className={cn("grid gap-6", daily.length && bySkipReason.length && "lg:grid-cols-[2fr_1fr]")}>
          {daily.length ? (
            <Panel title="Activity by day" description={stats.notes.opens}>
              <EmailTrendChart trend={daily} />
            </Panel>
          ) : null}
          {bySkipReason.length ? (
            <Panel title="Why people were skipped">
              <NotSentBreakdown queued={byStatus.pending + byStatus.sending} skipped={byStatus.skipped} failed={byStatus.failed} reasons={bySkipReason} counts={false} />
            </Panel>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/* ---------------- Setup ---------------- */

/** What the campaign is: channels, who gets it in plain words, and when. Timestamps nobody acts on sit in the footer. */
function SetupPanel({ campaign, meta }: { campaign: CampaignDoc; meta?: CampaignMeta }) {
  const who = meta && campaign.audience ? describeAudience({ ...meta.audience.defaults, ...campaign.audience }) : [];
  return (
    <Panel title="Setup">
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Field label="Channels">{campaign.channels?.map((c) => CHANNEL_LABEL[c] ?? c).join(" + ") || "-"}</Field>
        <Field label="Audience">
          {typeof campaign.audienceEstimate === "number" ? (
            <>
              <Num value={campaign.audienceEstimate} exact /> people
            </>
          ) : (
            "Counted at launch"
          )}
        </Field>
        <Field label="Send time">{campaign.sendAt ? formatDateTime(campaign.sendAt) : "When launched"}</Field>
        {campaign.launchedAt ? <Field label={campaign.completedAt ? "Completed" : "Launched"}>{formatDateTime(campaign.completedAt ?? campaign.launchedAt)}</Field> : null}
        {typeof campaign.maxRecipients === "number" && <Field label="Recipient cap">{formatExact(campaign.maxRecipients)}</Field>}
      </dl>
      {who.length ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Who gets it</p>
          <ul className="flex flex-wrap gap-2">
            {who.map((line) => (
              <li key={line} className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs">
                {line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {campaign.notes && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">Notes: {campaign.notes}</p>}
      <p className="text-xs text-muted-foreground">
        Created {formatDateTime(campaign.createdAt)} · last edited {formatDateTime(campaign.updatedAt)}
      </p>
    </Panel>
  );
}

/* ---------------- Recurrence ---------------- */

function RecurrencePanel({ campaign }: { campaign: CampaignDoc }) {
  const rec = campaign.recurrence;
  const hasParent = !!campaign.parentCampaign;
  if (!rec?.enabled && !hasParent) return null;
  return (
    <Panel title="Repeat">
      {rec?.enabled && (
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Field label="Every">{rec.intervalHours ? `${rec.intervalHours} hour(s)` : `${rec.intervalDays} day(s)`}</Field>
          <Field label="Runs">
            {formatExact(rec.runCount ?? 0)} of {rec.maxRuns === 0 ? "unlimited" : formatExact(rec.maxRuns)}
          </Field>
          <Field label="Next run">{formatDateTime(campaign.nextRunAt)}</Field>
        </dl>
      )}
      {hasParent && (
        <p className="text-sm">
          This is run {campaign.runNumber ?? "?"} of a repeating campaign.{" "}
          <Link className="underline underline-offset-4" href={`/dashboard/email-campaigns/${encodeURIComponent(campaign.parentCampaign as string)}`}>
            View the parent campaign
          </Link>
        </p>
      )}
      {rec?.enabled && !hasParent && <p className="text-sm text-muted-foreground">Each run is its own campaign. Find the runs below.</p>}
    </Panel>
  );
}

function RunsPanel({ parentId }: { parentId: string }) {
  const q = useCampaignList({ parent: parentId, limit: 50, sort: "-createdAt" });
  const rows = q.data?.docs ?? [];
  return (
    <Panel title="Runs" description="Each scheduled run of this campaign.">
      {q.isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : q.isError ? (
        <Notice
          tone="error"
          action={
            <Button size="sm" variant="outline" onClick={() => q.refetch()}>
              Retry
            </Button>
          }
        >
          Could not load runs.
        </Notice>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No runs yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>Run</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Send time</TableHead>
                <TableHead className="text-right">Queued</TableHead>
                <TableHead>
                  <span className="sr-only">Open</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>#{r.runNumber ?? "?"}</TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDateTime(r.sendAt)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatExact(r.queuedCount ?? 0)}</TableCell>
                  <TableCell>
                    <Link
                      className="underline underline-offset-4"
                      href={`/dashboard/email-campaigns/${encodeURIComponent(r.id)}`}
                      aria-label={`Open run ${r.runNumber ?? ""}`}
                    >
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Panel>
  );
}

/* ---------------- Content preview ---------------- */

function ContentPanel({ campaign }: { campaign: CampaignDoc }) {
  const preview = usePreviewRender();
  const content = campaign.content;
  const { mutate } = preview;
  const contentKey = JSON.stringify(content ?? {});
  useEffect(() => {
    if (content) mutate({ type: campaign.type, content });
    // Re-render only when the campaign id or content values change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign.id, campaign.type, contentKey]);

  const emailOn = campaign.channels?.includes("email") ?? true;
  const inAppOn = campaign.channels?.includes("in_app") ?? false;
  return (
    <Panel title="Content">
      <dl className="grid gap-4 md:grid-cols-2">
        {emailOn && <Field label="Subject">{content?.subject || "-"}</Field>}
        {emailOn && <Field label="Preview text">{content?.preheader || "-"}</Field>}
        {emailOn && <Field label="Button">{content?.ctaLabel ? `${content.ctaLabel} (${content.ctaUrl ?? ""})` : "-"}</Field>}
        {inAppOn && <Field label="In-app message">{content?.inAppMessage || "-"}</Field>}
      </dl>
      {emailOn ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Email preview</p>
          {preview.isPending && <Skeleton className="h-64 w-full" />}
          {preview.isError && (
            <Notice
              tone="error"
              action={
                <Button size="sm" variant="outline" onClick={() => content && mutate({ type: campaign.type, content })}>
                  Retry
                </Button>
              }
            >
              {errMsg(preview.error, "Preview unavailable.")}
            </Notice>
          )}
          {preview.data && (
            <>
              {preview.data.unknownVariables.length > 0 && (
                <p className="break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">Unknown variables: {preview.data.unknownVariables.join(", ")}</p>
              )}
              <iframe title="Email preview" sandbox="" srcDoc={preview.data.html} className="block h-[480px] w-full rounded-md border border-border bg-white" />
            </>
          )}
          {!content && <p className="text-sm text-muted-foreground">This campaign has no content.</p>}
        </div>
      ) : null}
    </Panel>
  );
}

/* ---------------- Recipients ---------------- */

function Flag({ at, label }: { at: string | null; label: string }) {
  return at ? (
    <span className="inline-flex items-center gap-1" title={`${label}: ${formatDateTime(at)}`}>
      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{label} </span>
      <span className="text-xs">Yes</span>
    </span>
  ) : (
    <span className="text-muted-foreground">
      <span className="sr-only">Not {label.toLowerCase()}</span>
      <span aria-hidden="true">-</span>
    </span>
  );
}

function RecipientsPanel({ id }: { id: string }) {
  const meta = useCampaignMeta();
  const [status, setStatus] = useState(ALL);
  const [skip, setSkip] = useState(ALL);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const dq = useDebounced(search.trim(), 400);
  // Backend search is an email prefix of at least 3 characters.
  const q = dq.length >= 3 ? dq : "";

  const params = useMemo(
    () => ({
      status: status === ALL ? undefined : status,
      skipReason: skip === ALL ? undefined : skip,
      q: q || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [status, skip, q, page],
  );
  const rec = useRecipients(id, params);
  const exp = useExportRecipientsCsv();

  const statuses = meta.data?.recipientStatuses ?? ["pending", "sending", "sent", "skipped", "failed"];
  const skipReasons = meta.data?.skipReasons ?? Object.keys(SKIP_REASON_LABEL);

  async function exportCsv() {
    try {
      const { blob, filename } = await exp.mutateAsync({
        id,
        status: params.status,
        skipReason: params.skipReason,
        q: params.q,
      });
      downloadBlob(blob, filename);
      toast.success("Export downloaded");
    } catch (e) {
      if (isApiError(e) && e.status === 429) toast.error("Export limit reached (3 per 10 min). Try again later.");
      else toast.error(errMsg(e, "Export failed."));
    }
  }

  const data = rec.data;

  return (
    <Panel
      title="Recipients"
      description="Search by the start of an email (3+ letters)."
      actions={
        <Button variant="outline" onClick={exportCsv} disabled={exp.isPending}>
          {exp.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="mr-2 h-4 w-4" aria-hidden="true" />}
          Export CSV
        </Button>
      }
    >
      <div className="grid items-end gap-4 sm:grid-cols-3">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="rcpt-search">Search email</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="rcpt-search"
              className="h-10 pl-9"
              value={search}
              maxLength={254}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="name@example.com"
            />
          </div>
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="rcpt-status">Status</Label>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger id="rcpt-status" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All statuses</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="rcpt-skip">Skip reason</Label>
          <Select
            value={skip}
            onValueChange={(v) => {
              setSkip(v);
              setPage(1);
            }}
          >
            <SelectTrigger id="rcpt-skip" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All reasons</SelectItem>
              {skipReasons.map((s) => (
                <SelectItem key={s} value={s}>
                  {labelFor(SKIP_REASON_LABEL, s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {search.trim().length > 0 && search.trim().length < 3 && <p className="text-xs text-muted-foreground">Type 3+ letters to search.</p>}

      {rec.isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Loading recipients">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : rec.isError ? (
        <Notice
          tone="error"
          action={
            <Button size="sm" variant="outline" onClick={() => rec.refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Retry
            </Button>
          }
        >
          {errMsg(rec.error)}
        </Notice>
      ) : !data || data.docs.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No recipients match.</p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Email</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">Skip reason</TableHead>
                <TableHead scope="col">Sent</TableHead>
                <TableHead scope="col">Delivered</TableHead>
                <TableHead scope="col">Opened (est.)</TableHead>
                <TableHead scope="col">Clicked</TableHead>
                <TableHead scope="col">Bounced</TableHead>
                <TableHead scope="col" className="text-right">
                  Tries
                </TableHead>
                <TableHead scope="col">Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.docs.map((r: RecipientRow) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">
                    <div className="max-w-[280px] truncate" title={r.email}>
                      {r.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0 whitespace-nowrap capitalize", BADGE_CHIP[RECIPIENT_STATUS_BADGE[r.status as RecipientStatus] ?? "secondary"])}
                    >
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px] truncate" title={r.skipReason ? labelFor(SKIP_REASON_LABEL, r.skipReason) : undefined}>
                      {r.skipReason ? labelFor(SKIP_REASON_LABEL, r.skipReason) : "-"}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDateTime(r.sentAt)}</TableCell>
                  <TableCell>
                    <Flag at={r.deliveredAt} label="Delivered" />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Flag at={r.openedAt} label="Opened" />
                    {r.openCount > 1 && <span className="pl-1 text-xs text-muted-foreground">x{r.openCount}</span>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Flag at={r.clickedAt} label="Clicked" />
                    {r.clickCount > 1 && <span className="pl-1 text-xs text-muted-foreground">x{r.clickCount}</span>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Flag at={r.bouncedAt} label="Bounced" />
                    {r.bounceType && <span className="pl-1 text-xs text-muted-foreground">{r.bounceType}</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{r.attempts}</TableCell>
                  <TableCell className="text-xs">
                    <div className="max-w-[280px] truncate" title={r.lastError ?? undefined}>
                      {r.lastError || "-"}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data && data.totalDocs > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">
            {formatExact(data.totalDocs)} recipients · page {data.page} of {Math.max(data.totalPages, 1)}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={!data.hasPrevPage || rec.isFetching} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Previous
            </Button>
            <Button size="sm" variant="outline" disabled={!data.hasNextPage || rec.isFetching} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}
