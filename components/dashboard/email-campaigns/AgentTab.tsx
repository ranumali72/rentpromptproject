"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, Play, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { isApiError, type AgentOverview, type AgentProposal, type AgentRun } from "./api";
import { useAgentOverview, useAgentProposals, useApproveProposal, useRejectProposal, useRunAgent, useUpdateAgentSettings } from "./hooks";
import { AGENT_ANALYTICS_HREF, AGENT_OUTCOME_LABEL, SETTINGS_HREF, formatDateTime, formatExact, formatInr } from "./lib/display";
import { Notice, Num, Panel } from "./ui";

/**
 * The email agent: it reads the whole email program, decides whether a lifecycle campaign is worth sending, and writes a
 * proposal. Nothing goes out until a person approves it here. Guardrails (limits below) are enforced by the server on
 * every proposal and again at approval, whatever the model says.
 */

const RUN_TONE: Record<string, string> = {
  running: "border-status-info/40 text-status-info",
  completed: "border-status-success/40 text-status-success",
  failed: "border-destructive/40 text-destructive",
  skipped: "border-border text-muted-foreground",
};

function relative(iso: string | null): string {
  if (!iso) return "never";
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return "-";
  const m = Math.round(ms / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}

/* ---------------- Status + controls ---------------- */

function StatusPanel({ overview }: { overview: AgentOverview }) {
  const update = useUpdateAgentSettings();
  const run = useRunAgent();
  const last = overview.runs[0];
  const running = last?.status === "running";

  const toggle = (enabled: boolean) =>
    update.mutate(enabled, {
      onSuccess: () => toast.success(enabled ? "Agent is on. It checks once a day." : "Agent is off."),
      onError: (e) => toast.error(isApiError(e) ? e.message : "Could not change the agent."),
    });

  const runNow = () =>
    run.mutate(undefined, {
      onSuccess: () => toast.success("Agent started. Proposals appear below in a minute or so."),
      onError: (e) => toast.error(isApiError(e) ? e.message : "Could not start the agent."),
    });

  return (
    <Panel
      title="Email agent"
      description="Reads your email program and proposes lifecycle campaigns. It never sends anything on its own: you approve each one."
      actions={
        <Button onClick={runNow} disabled={!overview.enabled || running || run.isPending || !overview.modelConfigured} size="sm">
          {running || run.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="mr-2 h-4 w-4" aria-hidden="true" />}
          {running ? "Running…" : "Run now"}
        </Button>
      }
    >
      <div className="flex items-center gap-2">
        <Checkbox id="agent-enabled" checked={overview.enabled} disabled={update.isPending} onCheckedChange={(v) => toggle(v === true)} />
        <Label htmlFor="agent-enabled">Turn the agent on (it checks once a day)</Label>
      </div>

      {!overview.modelConfigured ? (
        <Notice tone="error" title="No model key on the server">
          Set <code className="font-mono">OPENAI_KEY</code> in the backend environment. Until then a run fails.
        </Notice>
      ) : null}
      {!overview.engineEnabled ? (
        <Notice
          tone="warn"
          title="Sending is off"
          action={
            <Button asChild size="sm" variant="outline">
              <Link href={SETTINGS_HREF}>Open settings</Link>
            </Button>
          }
        >
          The agent can still propose, but an approved campaign will not go out until you turn sending on.
        </Notice>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {overview.counts.proposed + overview.counts.approved} waiting · {overview.counts.launched} launched · {overview.counts.rejected} rejected · Last run: {last ? `${relative(last.startedAt)} (${last.status})` : "never"} · model {overview.model}
      </p>
    </Panel>
  );
}

/* ---------------- Proposals ---------------- */

function ProposalCard({ p, onApprove, onReject }: { p: AgentProposal; onApprove: (p: AgentProposal) => void; onReject: (p: AgentProposal) => void }) {
  const actionable = p.status === "proposed" || p.status === "approved";
  const c = p.content;
  return (
    <div className="min-w-0 space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold [overflow-wrap:anywhere]">{p.name}</h3>
            <Badge variant="outline">{p.typeLabel}</Badge>
            {p.status !== "proposed" ? <Badge variant="secondary">{p.status}</Badge> : null}
          </div>
          <p className="text-xs text-muted-foreground">
            <Num value={p.audienceEstimate} exact /> people would get this
            {p.expiresAt && actionable ? ` · valid until ${formatDateTime(p.expiresAt)}` : ""}
          </p>
        </div>
        {actionable ? (
          <div className="flex shrink-0 gap-2">
            <Button size="sm" variant="outline" onClick={() => onReject(p)}>
              <X className="mr-1 h-4 w-4" aria-hidden="true" /> Reject
            </Button>
            <Button size="sm" onClick={() => onApprove(p)}>
              <Check className="mr-1 h-4 w-4" aria-hidden="true" /> Approve &amp; send
            </Button>
          </div>
        ) : null}
      </div>

      <div className="space-y-1 text-sm">
        <p className="font-medium">Why now</p>
        <p className="text-muted-foreground [overflow-wrap:anywhere]">{p.rationale || "No reason given."}</p>
        {p.failureReason ? <p className="text-xs text-destructive">Could not go out: {p.failureReason}</p> : null}
        {p.decisionNote ? <p className="text-xs text-muted-foreground">Note: {p.decisionNote}</p> : null}
      </div>

      <div className="space-y-2 rounded-md border bg-secondary/30 p-3 text-sm">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">The email</p>
        <p className="font-medium [overflow-wrap:anywhere]">{c.subject}</p>
        {c.preheader ? <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{c.preheader}</p> : null}
        <p className="font-semibold [overflow-wrap:anywhere]">{c.heading}</p>
        <p className="whitespace-pre-line [overflow-wrap:anywhere]">{c.body}</p>
        {c.ctaLabel ? (
          <p className="text-xs">
            Button: <span className="font-medium">{c.ctaLabel}</span> → <span className="font-mono">{c.ctaUrl}</span>
          </p>
        ) : null}
      </div>

    </div>
  );
}

function ApproveDialog({ p, onClose }: { p: AgentProposal; onClose: () => void }) {
  const approve = useApproveProposal();
  const [understood, setUnderstood] = useState(false);
  const [needCount, setNeedCount] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const countOk = !needCount || typed.trim() === String(p.audienceEstimate);
  const send = () => {
    setError(null);
    approve.mutate(
      { id: p.id, confirmCount: needCount ? Number(typed) : undefined },
      {
        onSuccess: (r) => {
          toast.success(`Launched to about ${formatExact(r.estimate)} people.`);
          onClose();
        },
        onError: (e) => {
          if (isApiError(e) && e.code === "confirm_required") {
            setNeedCount(true);
            setError(null);
            return;
          }
          setError({ message: isApiError(e) ? e.message : "Something went wrong.", code: isApiError(e) ? e.code : undefined });
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => (!o && !approve.isPending ? onClose() : undefined)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send &ldquo;{p.name}&rdquo;?</DialogTitle>
          <DialogDescription>
            This emails about <Num value={p.audienceEstimate} exact /> people now. The server re-checks the audience and every limit first, so the final number can be lower.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="rounded-md border bg-secondary/30 p-3 [overflow-wrap:anywhere]">
            <span className="font-medium">{p.content.subject}</span>
          </p>
          <div className="flex items-start gap-2">
            <Checkbox id="agent-understood" checked={understood} onCheckedChange={(v) => setUnderstood(v === true)} />
            <Label htmlFor="agent-understood" className="leading-snug">
              I have read this email and want it sent.
            </Label>
          </div>
          {needCount ? (
            <div className="space-y-1">
              <Label htmlFor="agent-count">This is a large send. Type {formatExact(p.audienceEstimate)} to confirm.</Label>
              <Input id="agent-count" inputMode="numeric" value={typed} onChange={(e) => setTyped(e.target.value)} />
            </div>
          ) : null}
          {error ? (
            <Notice
              tone="error"
              action={
                error.code === "engine_disabled" || error.code === "postal_address_required" ? (
                  <Button asChild size="sm" variant="outline">
                    <Link href={SETTINGS_HREF}>Open settings</Link>
                  </Button>
                ) : undefined
              }
            >
              {error.message}
            </Notice>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={approve.isPending}>
            Cancel
          </Button>
          <Button onClick={send} disabled={!understood || !countOk || approve.isPending}>
            {approve.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Send now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({ p, onClose }: { p: AgentProposal; onClose: () => void }) {
  const reject = useRejectProposal();
  const [note, setNote] = useState("");
  return (
    <Dialog open onOpenChange={(o) => (!o && !reject.isPending ? onClose() : undefined)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject &ldquo;{p.name}&rdquo;?</DialogTitle>
          <DialogDescription>Nothing is sent. The agent will not propose this type again for 7 days.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1">
          <Label htmlFor="agent-note">Note (optional)</Label>
          <Textarea id="agent-note" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Why not? Helps you remember." />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={reject.isPending}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={reject.isPending}
            onClick={() =>
              reject.mutate(
                { id: p.id, note: note.trim() || undefined },
                {
                  onSuccess: () => {
                    toast.success("Rejected.");
                    onClose();
                  },
                  onError: (e) => toast.error(isApiError(e) ? e.message : "Could not reject."),
                },
              )
            }
          >
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProposalsPanel() {
  const [view, setView] = useState<"waiting" | "history">("waiting");
  const proposed = useAgentProposals("proposed");
  const approved = useAgentProposals("approved");
  const all = useAgentProposals(undefined);
  const [approving, setApproving] = useState<AgentProposal | null>(null);
  const [rejecting, setRejecting] = useState<AgentProposal | null>(null);

  const waiting = [...(approved.data ?? []), ...(proposed.data ?? [])];
  const history = (all.data ?? []).filter((p) => p.status !== "proposed" && p.status !== "approved");
  const loading = view === "waiting" ? proposed.isLoading || approved.isLoading : all.isLoading;
  const shown = view === "waiting" ? waiting : history;

  return (
    <Panel
      title="Proposals"
      description="Review each one. Nothing is sent until you approve."
      actions={
        <div className="flex gap-1" role="tablist" aria-label="Proposal view">
          {(["waiting", "history"] as const).map((v) => (
            <Button key={v} size="sm" variant={view === v ? "default" : "outline"} onClick={() => setView(v)} role="tab" aria-selected={view === v}>
              {v === "waiting" ? `Waiting (${waiting.length})` : "History"}
            </Button>
          ))}
        </div>
      }
    >
      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {view === "waiting" ? "Nothing waiting. Run the agent, or wait for its daily check." : "No decided proposals yet."}
        </p>
      ) : (
        <div className="space-y-3">
          {shown.map((p) => (
            <ProposalCard key={p.id} p={p} onApprove={setApproving} onReject={setRejecting} />
          ))}
        </div>
      )}
      {approving ? <ApproveDialog key={approving.id} p={approving} onClose={() => setApproving(null)} /> : null}
      {rejecting ? <RejectDialog key={rejecting.id} p={rejecting} onClose={() => setRejecting(null)} /> : null}
    </Panel>
  );
}

/* ---------------- Runs ---------------- */

function RunRow({ r, labels }: { r: AgentRun; labels: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-w-0 rounded-md border p-3 text-sm">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full flex-wrap items-center justify-between gap-2 text-left" aria-expanded={open}>
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn(RUN_TONE[r.status])}>
            {r.status}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatDateTime(r.startedAt)} · {r.trigger ?? "-"}
          </span>
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {r.inputTokens || r.outputTokens ? (
            <span className="tabular-nums" title={`${formatExact(r.inputTokens ?? 0)} input + ${formatExact(r.outputTokens ?? 0)} output tokens`}>
              {formatExact((r.inputTokens ?? 0) + (r.outputTokens ?? 0))} tokens · {formatInr(r.costInr)}
            </span>
          ) : null}
          <span>{r.proposalsCreated} proposed</span>
          {open ? <ChevronUp className="h-3 w-3" aria-hidden="true" /> : <ChevronDown className="h-3 w-3" aria-hidden="true" />}
        </span>
      </button>
      {r.summary ? <p className="mt-2 text-muted-foreground [overflow-wrap:anywhere]">{r.summary}</p> : null}
      {r.error ? <p className="mt-2 text-xs text-destructive">{r.error}</p> : null}
      {open && r.decisions.length ? (
        <ul className="mt-3 space-y-1 border-t pt-3 text-xs">
          {r.decisions.map((d, i) => (
            <li key={`${d.type}-${i}`} className="[overflow-wrap:anywhere]">
              <span className="font-medium">{labels[d.type] ?? d.type}</span> · {AGENT_OUTCOME_LABEL[d.outcome] ?? d.outcome}
              {d.reason ? <span className="text-muted-foreground"> · {d.reason}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function RunsPanel({ overview }: { overview: AgentOverview }) {
  const labels = Object.fromEntries(overview.types.map((t) => [t.key, t.label]));
  return (
    <Panel
      title="What the agent looked at"
      description="The latest runs, with the decision for each type and what each run cost. This is where to see why nothing was proposed."
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href={AGENT_ANALYTICS_HREF}>Agent analytics</Link>
        </Button>
      }
    >
      {overview.runs.length === 0 ? (
        <p className="text-sm text-muted-foreground">No runs yet.</p>
      ) : (
        <div className="space-y-2">
          {overview.runs.map((r) => (
            <RunRow key={r.id} r={r} labels={labels} />
          ))}
        </div>
      )}
    </Panel>
  );
}

/* ---------------- Limits ---------------- */

/* ---------------- Tab ---------------- */

export function AgentTab() {
  const overview = useAgentOverview();
  if (overview.isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading the email agent">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-40 w-full" />
        ))}
      </div>
    );
  }
  if (overview.isError || !overview.data) {
    return (
      <Notice tone="error" title="Could not load the email agent">
        {isApiError(overview.error) ? overview.error.message : "Try again shortly."}
      </Notice>
    );
  }
  return (
    <div className="space-y-6">
      <StatusPanel overview={overview.data} />
      <ProposalsPanel />
      <RunsPanel overview={overview.data} />
    </div>
  );
}
