"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  X,
  Link2,
  CheckCircle,
  Loader2,
  Globe,
  RefreshCw,
  Ban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createChatShare,
  getChatShareStatus,
  refreshChatShare,
  revokeChatShare,
  type ShareStatus,
} from "@/services/chats/sharedChatServices";

interface ShareChatModalProps {
  open: boolean;
  onClose: () => void;
  chatId: string;
  chatTitle?: string;
}

// Reused by every social target; kept local so the modal stays self-contained.
const socialTargets = (title: string, url: string) => [
  {
    id: "whatsapp",
    label: "WhatsApp",
    // URL on its own line — link detectors handle an isolated URL far more
    // reliably than one embedded mid-sentence.
    href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
  },
  {
    id: "twitter",
    label: "Twitter / X",
    href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
  },
];

export default function ShareChatModal({
  open,
  onClose,
  chatId,
  chatTitle,
}: ShareChatModalProps) {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<ShareStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Guards against a double-click minting/among racing two create calls before
  // the first response lands (the server is idempotent too, but this keeps the
  // UI from flickering between two in-flight states).
  const inFlightRef = useRef(false);

  useEffect(() => setMounted(true), []);

  // Opening the modal IS the intent to share, so mint the link immediately rather
  // than making the user confirm through an extra screen. Existing shares are
  // reused (the create endpoint is idempotent), so reopening never re-snapshots.
  useEffect(() => {
    if (!open || !chatId) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        const existing = await getChatShareStatus(chatId);
        if (cancelled) return;
        if (existing.shared) {
          setStatus(existing);
          return;
        }
        const created = await createChatShare(chatId);
        if (cancelled) return;
        setStatus({
          shared: true,
          shareId: created.shareId,
          url: created.url,
          sharedMessageCount: created.messageCount,
          hasNewerMessages: false,
          viewCount: 0,
        });
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Couldn't create share link");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, chatId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const copy = useCallback(async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2500);
  }, []);

  const handleCreate = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsWorking(true);
    try {
      const result = await createChatShare(chatId);
      setStatus({
        shared: true,
        shareId: result.shareId,
        url: result.url,
        sharedMessageCount: result.messageCount,
        hasNewerMessages: false,
        viewCount: 0,
      });
      await copy(result.url);
    } catch (err: any) {
      toast.error(err?.message || "Couldn't create share link");
    } finally {
      inFlightRef.current = false;
      setIsWorking(false);
    }
  };

  const handleRefresh = async () => {
    if (!status?.shareId || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsWorking(true);
    try {
      const result = await refreshChatShare(status.shareId);
      setStatus((prev) =>
        prev
          ? {
              ...prev,
              sharedMessageCount: result.messageCount,
              hasNewerMessages: false,
            }
          : prev,
      );
      toast.success("Share link updated with the latest messages");
    } catch (err: any) {
      toast.error(err?.message || "Couldn't update the link");
    } finally {
      inFlightRef.current = false;
      setIsWorking(false);
    }
  };

  const handleRevoke = async () => {
    if (!status?.shareId || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsWorking(true);
    try {
      const ok = await revokeChatShare(status.shareId);
      if (ok) {
        toast.success("Link revoked — it no longer works for anyone");
        // Close rather than fall back to the no-share state: this modal auto-creates
        // a link on open, so staying put would either immediately re-mint the link
        // the user just revoked, or (since that effect only runs on open) strand them
        // on the "couldn't create a link" error branch. Reopening Share is the
        // explicit way to make a new one.
        setStatus(null);
        onClose();
      } else {
        toast.error("Couldn't revoke the link");
      }
    } finally {
      inFlightRef.current = false;
      setIsWorking(false);
    }
  };

  if (!mounted || !open) return null;

  // Always rebuild from the current origin rather than trusting the server's
  // configured base URL — that env var drifts between environments and produced
  // https:// links against an http:// dev server (ERR_SSL_PROTOCOL_ERROR).
  const url = status?.shareId
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/generate/shared/${status.shareId}`
    : status?.url || "";
  const title = chatTitle || "AI Chat";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Share chat"
        className="relative w-full max-w-md rounded-2xl border border-border/50 bg-card shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 border-b border-border/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">
                Share this chat
              </h3>
              <p className="text-xs text-muted-foreground truncate max-w-[220px]">
                {title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-accent transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-5 space-y-3 sm:space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <p className="text-xs">Creating your share link…</p>
            </div>
          ) : error || !status?.shared ? (
            <div className="py-4 text-center space-y-3">
              <p className="text-sm text-destructive">
                {error || "Couldn't create a share link for this chat."}
              </p>
              <button
                onClick={handleCreate}
                disabled={isWorking}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60"
              >
                {isWorking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Link2 className="w-4 h-4" />
                )}
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/40 px-3 py-2.5">
                <Link2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="flex-1 text-xs text-foreground/80 truncate font-mono">
                  {url}
                </span>
                <button
                  onClick={() => copy(url)}
                  className={cn(
                    "shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors",
                    copied
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-primary text-primary-foreground hover:brightness-110",
                  )}
                >
                  {copied ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Copied
                    </span>
                  ) : (
                    "Copy"
                  )}
                </button>
              </div>

              {status.hasNewerMessages && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 space-y-2">
                  <p className="text-[11px] text-amber-300/90 leading-relaxed">
                    This chat has new messages that the link does{" "}
                    <span className="font-semibold">not</span> show. Update it
                    to include them — the URL stays the same.
                  </p>
                  <button
                    onClick={handleRefresh}
                    disabled={isWorking}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-200 text-xs font-semibold hover:bg-amber-500/30 transition-colors disabled:opacity-60"
                  >
                    {isWorking ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    Update link to include new messages
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {socialTargets(title, url).map((t) => (
                  <button
                    key={t.id}
                    onClick={() =>
                      window.open(
                        t.href,
                        "_blank",
                        "width=600,height=460,noopener,noreferrer",
                      )
                    }
                    className="py-2 rounded-lg border border-border/60 bg-secondary/30 text-xs font-medium text-foreground/80 hover:bg-secondary hover:text-foreground transition-colors"
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleRevoke}
                disabled={isWorking}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-destructive/30 text-destructive text-xs font-semibold hover:bg-destructive/10 transition-colors disabled:opacity-60"
              >
                <Ban className="w-3.5 h-3.5" />
                Revoke link
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
