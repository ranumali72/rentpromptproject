"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { safeHref } from "@/lib/announcements/safeUrl";
import { formatCountdown } from "@/lib/announcements/display";
import type { AnnouncementCta } from "@/lib/announcements/types";

/**
 * A CTA link. The href is re-validated here (safeHref) even though the API already did it —
 * an unsafe URL renders nothing at all, never a link. `onClick` also fires for a middle-click,
 * which opens the link in a new tab without a click event.
 */
export function CtaLink({
  cta,
  className,
  onClick,
}: {
  cta: AnnouncementCta | null;
  className?: string;
  onClick?: () => void;
}) {
  const href = safeHref(cta?.url);
  if (!cta || !href || !cta.label) return null;

  const newTab = cta.openInNewTab;
  const onAuxClick = (e: React.MouseEvent) => {
    if (e.button === 1) onClick?.();
  };
  const content = (
    <>
      {cta.label}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );

  if (href.startsWith("/") && !newTab) {
    return (
      <Link href={href} prefetch={false} className={className} onClick={onClick} onAuxClick={onAuxClick}>
        {content}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      onClick={onClick}
      onAuxClick={onAuxClick}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}

export function CouponChip({
  code,
  className,
  focusClass,
  onCopied,
}: {
  code: string;
  className?: string;
  focusClass?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied?.();
    } catch {
      // Clipboard blocked (insecure context / permissions) — the code stays visible to copy by hand.
    }
  };

  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md border border-dashed pl-2 font-mono text-xs font-semibold tracking-wider", className)}>
      <span>{code}</span>
      <button
        type="button"
        onClick={copy}
        className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md", focusClass)}
        aria-label={copied ? `Copied code ${code}` : `Copy code ${code}`}
      >
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Code copied" : ""}
      </span>
    </span>
  );
}

/** Live countdown to `endAt`. Ticks every second in the last hour, every 30s before that. */
export function Countdown({ endAt, serverOffsetMs, className }: { endAt: string; serverOffsetMs: number; className?: string }) {
  const [now, setNow] = useState(() => Date.now() + serverOffsetMs);

  useEffect(() => {
    const remaining = Date.parse(endAt) - now;
    if (!(remaining > 0)) return;
    const t = setTimeout(() => setNow(Date.now() + serverOffsetMs), remaining < 3_600_000 ? 1000 : 30_000);
    return () => clearTimeout(t);
  }, [now, endAt, serverOffsetMs]);

  const label = formatCountdown(endAt, now);
  if (!label) return null;
  return (
    <time dateTime={endAt} className={cn("whitespace-nowrap tabular-nums", className)}>
      Ends in {label}
    </time>
  );
}
