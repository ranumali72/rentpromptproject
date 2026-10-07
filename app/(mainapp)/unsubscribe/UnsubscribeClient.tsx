"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { MailX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  fetchUnsubscribeInfo,
  unsubscribe,
  updatePreferences,
} from "@/components/dashboard/email-campaigns/api";
import type { CampaignCategory, Prefs } from "@/components/dashboard/email-campaigns/api";

const MAX_TOKEN_LEN = 300;

const CATEGORY_TO_PREF: Partial<Record<CampaignCategory, "promotions" | "lifecycle" | "digest">> = {
  promotional: "promotions",
  lifecycle: "lifecycle",
  digest: "digest",
};
const CATEGORY_NAME: Record<CampaignCategory, string> = {
  promotional: "promotional emails",
  lifecycle: "tips and reminders",
  digest: "the newsletter",
  service: "campaign emails",
};

const PREF_FIELDS: { key: "promotions" | "lifecycle" | "digest"; label: string; hint: string }[] = [
  { key: "promotions", label: "Promotions", hint: "Offers, discounts and product announcements." },
  { key: "lifecycle", label: "Tips and reminders", hint: "Helpful tips and reminders about your account activity." },
  { key: "digest", label: "Newsletter", hint: "Our periodic digest of news and highlights." },
];

type Info = { maskedEmail: string; preferences: Prefs; campaignCategory: CampaignCategory | null };
type Status = { kind: "ok" | "error"; text: string } | null;

function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 429) return e.retryAfter ? `Too many attempts, try again in ${e.retryAfter} seconds.` : "Too many attempts, try again in a minute.";
    // 400 (e.g. no category to unsubscribe from) and 409 complaint_locked carry a specific, user-safe server message.
    if ((e.status === 400 || e.status === 409) && e.message) return e.message;
  }
  return "Something went wrong. Please try again.";
}

export default function UnsubscribeClient() {
  const params = useSearchParams();
  const raw = params.get("t");
  const token = raw && raw.length <= MAX_TOKEN_LEN ? raw : null;

  const [info, setInfo] = useState<Info | null>(null);
  const [loading, setLoading] = useState(!!token);
  const [invalid, setInvalid] = useState(!token);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [draft, setDraft] = useState<Prefs | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    const ac = new AbortController();
    fetchUnsubscribeInfo(token, ac.signal)
      .then((res) => {
        setInfo(res);
        setDraft(res.preferences);
        setInvalid(false);
      })
      .catch((e) => {
        if (ac.signal.aborted) return;
        if (e instanceof ApiError && e.status === 429) setLoadError(errorText(e));
        else setInvalid(true);
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
    return () => ac.abort();
  }, [token, attempt]);

  const run = useCallback(
    async (fn: () => Promise<void>) => {
      setBusy(true);
      setStatus(null);
      try {
        await fn();
      } catch (e) {
        // A spam-complaint lock keeps the user unsubscribed: show the server's current state next to its message.
        if (e instanceof ApiError && e.code === "complaint_locked" && e.preferences) {
          const locked = e.preferences;
          setInfo((cur) => (cur ? { ...cur, preferences: locked } : cur));
          setDraft(locked);
        }
        setStatus({ kind: "error", text: errorText(e) });
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const applyPrefs = (p: Prefs) => {
    setInfo((cur) => (cur ? { ...cur, preferences: p } : cur));
    setDraft(p);
  };

  const onUnsubCategory = () =>
    run(async () => {
      if (!token || !info) return;
      const res = await unsubscribe(token, "category");
      // Service campaigns have no category toggle: the backend widens to "all" and reports it in `scope`.
      if (res.scope === "all") {
        applyPrefs({ ...info.preferences, unsubscribedAll: true });
        setStatus({ kind: "ok", text: "You have been unsubscribed from all marketing and campaign emails." });
        return;
      }
      const field = info.campaignCategory ? CATEGORY_TO_PREF[info.campaignCategory] : undefined;
      // Without a mappable category the backend treats this as all campaign emails.
      const next: Prefs = field
        ? { ...info.preferences, [field]: false }
        : { ...info.preferences, promotions: false, lifecycle: false, digest: false };
      applyPrefs(next);
      setStatus({ kind: "ok", text: `You have been unsubscribed from ${field ? CATEGORY_NAME[info.campaignCategory as CampaignCategory] : "all campaign emails"}.` });
    });

  const onUnsubAll = () =>
    run(async () => {
      if (!token || !info) return;
      await unsubscribe(token, "all");
      applyPrefs({ ...info.preferences, unsubscribedAll: true });
      setStatus({ kind: "ok", text: "You have been unsubscribed from all marketing and campaign emails." });
    });

  const onSave = () =>
    run(async () => {
      if (!token || !draft) return;
      const res = await updatePreferences(token, {
        promotions: draft.promotions,
        lifecycle: draft.lifecycle,
        digest: draft.digest,
      });
      applyPrefs(res.preferences);
      setStatus({ kind: "ok", text: "Your preferences have been saved." });
    });

  const onResubscribe = () =>
    run(async () => {
      if (!token) return;
      const res = await updatePreferences(token, {
        unsubscribedAll: false,
        promotions: true,
        lifecycle: true,
        digest: true,
      });
      applyPrefs(res.preferences);
      setStatus({ kind: "ok", text: "You are subscribed again. Welcome back!" });
    });

  if (invalid) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Link not valid</CardTitle>
          <CardDescription>This link is invalid or has expired.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild>
            <Link href="/">Go to home page</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="w-full max-w-md" aria-busy="true">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <span role="status" className="sr-only">Loading your email preferences</span>
        </CardContent>
      </Card>
    );
  }

  if (loadError || !info || !draft) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Could not load preferences</CardTitle>
          <CardDescription role="alert">{loadError ?? "Something went wrong. Please try again."}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            onClick={() => {
              setLoadError(null);
              setLoading(true);
              setAttempt((n) => n + 1);
            }}
          >Try again</Button>
        </CardFooter>
      </Card>
    );
  }

  const all = info.preferences.unsubscribedAll;
  const catField = info.campaignCategory ? CATEGORY_TO_PREF[info.campaignCategory] : undefined;
  const catLabel = catField && info.campaignCategory ? CATEGORY_NAME[info.campaignCategory] : "all campaign emails";
  const dirty =
    draft.promotions !== info.preferences.promotions ||
    draft.lifecycle !== info.preferences.lifecycle ||
    draft.digest !== info.preferences.digest;

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MailX className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <CardTitle>Email preferences</CardTitle>
        </div>
        <CardDescription>
          Managing emails for <span className="font-medium text-foreground">{info.maskedEmail}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div role="status" aria-live="polite" className="min-h-[1.25rem] text-sm">
          {status && (
            <p className={status.kind === "error" ? "text-destructive" : "text-foreground"}>
              {status.kind === "error" ? "Error: " : "Done: "}
              {status.text}
            </p>
          )}
        </div>

        {all ? (
          <div className="space-y-3 rounded-md border border-border p-4">
            <p className="text-sm">
              You are unsubscribed from all marketing and campaign emails. We will only send you essential
              account and service notices.
            </p>
            <Button onClick={onResubscribe} disabled={busy}>
              Resubscribe
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Button className="w-full whitespace-normal" onClick={onUnsubCategory} disabled={busy}>
              {catField ? `Unsubscribe from ${catLabel}` : "Unsubscribe from all campaign emails"}
            </Button>
            <Button variant="outline" className="w-full whitespace-normal" onClick={onUnsubAll} disabled={busy}>
              Unsubscribe from all marketing and campaign emails
            </Button>
          </div>
        )}

        <Separator />

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void onSave();
          }}
          aria-labelledby="prefs-heading"
        >
          <h2 id="prefs-heading" className="text-sm font-semibold">
            Choose what you receive
          </h2>
          {PREF_FIELDS.map((f) => (
            <div key={f.key} className="flex items-start gap-3">
              <Checkbox
                id={`pref-${f.key}`}
                checked={draft[f.key]}
                disabled={busy || all}
                aria-describedby={`pref-${f.key}-hint`}
                onCheckedChange={(v) => setDraft({ ...draft, [f.key]: v === true })}
              />
              <div className="grid gap-0.5 leading-none">
                <Label htmlFor={`pref-${f.key}`}>{f.label}</Label>
                <p id={`pref-${f.key}-hint`} className="text-xs text-muted-foreground">
                  {f.hint}
                </p>
              </div>
            </div>
          ))}
          <Button type="submit" variant="secondary" disabled={busy || all || !dirty}>
            Save preferences
          </Button>
        </form>

        <p className="text-xs text-muted-foreground">
          Important account and service notices (for example security, billing and order messages) are not
          affected by these category choices and may still be sent. Only choosing &quot;Unsubscribe from all
          marketing and campaign emails&quot; stops everything except essential notices required to operate
          your account.
        </p>
      </CardContent>
    </Card>
  );
}
