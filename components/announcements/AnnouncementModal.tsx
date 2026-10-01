"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { personalize } from "@/lib/announcements/display";
import { safeHref } from "@/lib/announcements/safeUrl";
import type { Announcement } from "@/lib/announcements/types";
import { CouponChip, Countdown, CtaLink } from "./AnnouncementParts";
import { badgeFor, themeFor } from "./theme";

type Props = {
  announcement: Announcement;
  open: boolean;
  /** "dismiss" = closed without acting; "primary"/"secondary" = followed a button. */
  onClose: (reason: "dismiss" | "primary" | "secondary") => void;
  onCouponCopied: () => void;
  userName: string | null;
  serverOffsetMs: number;
};

/**
 * The pop-up. Built on the site's Radix Dialog, which provides what WCAG needs from a modal:
 * focus moves into the dialog and is trapped there, Escape and the overlay close it, focus
 * returns to where it was, the page behind is inert (aria-modal), and the title/description
 * are wired to aria-labelledby/-describedby. It always has a close button (the backend refuses
 * a non-dismissible modal).
 */
export function AnnouncementModal({ announcement: a, open, onClose, onCouponCopied, userName, serverOffsetMs }: Props) {
  const theme = themeFor(a.variant);
  const badge = badgeFor(a.template);
  const title = personalize(a.title, userName);
  const message = personalize(a.message, userName);
  const imageUrl = safeHref(a.image?.url);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose("dismiss")}>
      <DialogContent
        hideCloseButton
        // Radix focuses the first focusable (the close button) on open, which draws the focus ring
        // around it before the user touches the keyboard. Focus the dialog itself instead; Tab still
        // reaches the close button and shows the ring then.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement | null)?.focus();
        }}
        data-testid="announcement-modal"
        data-announcement-id={a.id}
        className="max-h-[calc(100dvh-2rem)] max-w-[460px] gap-0 overflow-y-auto border-white/10 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 p-0 sm:rounded-2xl"
        {...(message ? {} : { "aria-describedby": undefined })}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded media on the R2 CDN; next/image would need every media host allow-listed.
          <img src={imageUrl} alt={a.image?.alt ?? ""} className="aspect-video w-full object-cover" />
        ) : (
          <div className={cn("h-1.5 w-full", theme.accent)} aria-hidden />
        )}

        <DialogPrimitive.Close
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label="Close"
          data-testid="announcement-dismiss"
        >
          <X className="h-4 w-4" aria-hidden />
        </DialogPrimitive.Close>

        <div className="flex flex-col gap-4 p-6 text-left">
          {(a.icon || badge) && (
            <div className="flex items-center gap-2 pr-10">
              {a.icon && (
                <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-full text-xl", theme.accent)} aria-hidden>
                  {a.icon}
                </span>
              )}
              {badge && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {badge}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            {/* !text-xl: globals.css forces h2 to 1.5rem !important on mobile. */}
            <DialogTitle className="!text-xl pr-10 font-bold leading-tight text-foreground">{title}</DialogTitle>
            {message && (
              <DialogDescription className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {message}
              </DialogDescription>
            )}
          </div>

          {(a.couponCode || (a.showCountdown && a.endAt)) && (
            <div className="flex flex-wrap items-center gap-3 text-foreground">
              {a.couponCode && (
                <CouponChip
                  code={a.couponCode}
                  className="border-border bg-muted/40 py-0.5 text-sm"
                  focusClass="hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                  onCopied={onCouponCopied}
                />
              )}
              {a.showCountdown && a.endAt && (
                <Countdown endAt={a.endAt} serverOffsetMs={serverOffsetMs} className="text-sm font-medium text-muted-foreground" />
              )}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => onClose("dismiss")}
              className="min-h-[40px] rounded-lg px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              Maybe later
            </button>
            <CtaLink
              cta={a.secondaryCta}
              onClick={() => onClose("secondary")}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            />
            <CtaLink
              cta={a.primaryCta}
              onClick={() => onClose("primary")}
              className={cn(
                "inline-flex min-h-[40px] items-center justify-center rounded-lg px-5 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                theme.bar,
                theme.text,
              )}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
