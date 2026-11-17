"use client";

import { forwardRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { personalize } from "@/lib/announcements/display";
import type { Announcement } from "@/lib/announcements/types";
import type { AnnouncementEventType } from "@/lib/announcements/track";
import { CouponChip, Countdown, CtaLink } from "./AnnouncementParts";
import { themeFor } from "./theme";

type Props = {
  bars: Announcement[];
  index: number;
  /** True while the bar is still stepping through announcements on its own. */
  autoRotating: boolean;
  onIndexChange: (index: number) => void;
  onDismiss: (announcement: Announcement) => void;
  onTrack: (announcement: Announcement, type: AnnouncementEventType) => void;
  userName: string | null;
  serverOffsetMs: number;
};

/**
 * The top bar: one slim, centred line — 40px on phones, 44px from `sm` up.
 *
 * Layout: icon · text · button sit together as one group, centred on the page, with text and
 * button label the same size. The close button is pinned to the right edge and the pager (when
 * several announcements are live) to the left edge, both absolutely positioned with matching
 * side padding, so they never pull the group off-centre. Nothing wraps; as the screen narrows,
 * lower-priority parts step out:
 *
 *   always          icon · title (ellipsised) · primary button · close
 *   ≥ sm  (640px)   + optional tag · coupon chip · page counter · previous arrow
 *   ≥ md  (768px)   + message (ellipsised)
 *   ≥ lg  (1024px)  + countdown · secondary link
 *
 * On a phone a coupon chip is shown in place of the button when there is no button. The text
 * line carries the full title + message as a tooltip, and screen readers get the message on
 * small screens from an sr-only copy.
 *
 * One announcement at a time; when several are live they rotate on their own (see
 * SiteAnnouncements: ~7.5s each, two passes, then it stops on the first), highest priority first.
 * Dots + arrows at the left let a visitor jump to any of them at any time. Rotation holds while
 * the bar is hovered or focused (WCAG 2.2.2). The bar is a labelled landmark; the message slot is
 * a polite live region only once rotation has stopped.
 */
export const AnnouncementBar = forwardRef<HTMLElement, Props>(function AnnouncementBar(
  { bars, index, autoRotating, onIndexChange, onDismiss, onTrack, userName, serverOffsetMs },
  ref,
) {
  const current = bars[Math.min(index, bars.length - 1)];
  if (!current) return null;

  const theme = themeFor(current.variant);
  const badge = current.badge?.trim() || "";
  const title = personalize(current.title, userName);
  const message = personalize(current.message, userName);
  const multiple = bars.length > 1;
  const hasCta = Boolean(current.primaryCta);
  const iconButton = cn(
    "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/15",
    theme.focus,
  );

  return (
    <section
      ref={ref}
      aria-label="Site announcements"
      data-testid="announcement-bar"
      data-announcement-id={current.id}
      data-variant={current.variant}
      className={cn("w-full motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300", theme.bar, theme.text)}
    >
      <div
        className={cn(
          "relative mx-auto flex h-10 w-full max-w-screen-2xl items-center justify-center overflow-hidden sm:h-11",
          // Equal padding on both sides keeps the centred group truly centred; it reserves room
          // for the pager (left) and close button (right).
          // sm: arrows + "1/3" counter; md and up: arrows + one 24px dot per bar, so reserve only what the count needs.
          multiple ? (bars.length > 2 ? "px-10 sm:px-28 md:px-40" : "px-10 sm:px-28 md:px-32") : "px-10 sm:px-14",
        )}
      >
        {multiple && (
          <div className="absolute inset-y-0 left-1.5 flex items-center sm:left-4">
            <button
              type="button"
              className={cn(iconButton, "hidden sm:inline-flex")}
              aria-label="Previous announcement"
              onClick={() => onIndexChange((index - 1 + bars.length) % bars.length)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <span className={cn("hidden min-w-[2.25rem] text-center text-xs tabular-nums sm:inline md:hidden", theme.muted)} aria-hidden>
              {index + 1}/{bars.length}
            </span>
            <div className="hidden items-center md:flex" role="group" aria-label="Choose announcement">
              {bars.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  className={cn("group inline-flex h-7 w-6 shrink-0 items-center justify-center rounded-full", theme.focus)}
                  aria-label={`Show announcement ${i + 1} of ${bars.length}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => onIndexChange(i)}
                >
                  <span
                    className={cn(
                      "h-1.5 rounded-full bg-current transition-all duration-300",
                      i === index ? "w-3 opacity-100" : "w-1.5 opacity-40 group-hover:opacity-70",
                    )}
                    aria-hidden
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              className={iconButton}
              aria-label="Next announcement"
              onClick={() => onIndexChange((index + 1) % bars.length)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}

        {/* The live region stays mounted (a freshly inserted one is often not announced); only its content is keyed.
            Silent while it rotates by itself (else every flip is announced); polite once a visitor steps through. */}
        <div
          className="flex min-w-0 items-center justify-center"
          {...(multiple ? { "aria-live": autoRotating ? ("off" as const) : ("polite" as const), "aria-atomic": true } : {})}
        >
        <div
          // Keyed per announcement so each change replays the slide-in.
          key={current.id}
          className="flex min-w-0 items-center justify-center gap-2.5 text-[13px] font-medium leading-none motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 sm:gap-3 sm:text-sm"
        >
          {multiple && <span className="sr-only">Announcement {index + 1} of {bars.length}:</span>}

          <p className="flex min-w-0 items-center gap-2" title={message ? `${title} — ${message}` : title}>
            {current.icon && (
              <span className="shrink-0 text-[15px] leading-none" aria-hidden>
                {current.icon}
              </span>
            )}
            {badge && (
              <span
                className={cn(
                  "hidden h-5 shrink-0 items-center rounded-full border px-2 text-[10px] font-bold uppercase leading-none tracking-wide sm:inline-flex",
                  theme.chip,
                )}
                data-testid="announcement-badge"
              >
                {badge}
              </span>
            )}
            {/* relative: anchors the sr-only copy inside this clipping box (WebKit otherwise counts it as overflow). */}
            <span className="relative min-w-0 truncate">
              <span className="font-semibold">{title}</span>
              {message && (
                <>
                  {/* A dot between title and message, so the two do not read as one sentence. */}
                  <span className="hidden md:inline">
                    {" "}
                    <span className={cn("mr-1.5", theme.muted)} aria-hidden>
                      ·
                    </span>
                    <span className={theme.muted}>{message}</span>
                  </span>
                  <span className="sr-only md:hidden"> {message}</span>
                </>
              )}
            </span>
          </p>

          {current.couponCode && (
            <CouponChip
              code={current.couponCode}
              className={cn(
                // Same box and type as the primary button, so every element on the line matches.
                "h-7 shrink-0 gap-1 rounded-md pl-2.5 pr-1 font-sans text-[13px] font-semibold leading-none tracking-normal",
                theme.chip,
                hasCta ? "hidden sm:inline-flex" : "inline-flex",
              )}
              // 24px: the WCAG 2.5.8 minimum target size, and still inside the 28px chip.
              focusClass={cn("h-6 w-6 rounded", theme.focus)}
              onCopied={() => onTrack(current, "coupon_copy")}
            />
          )}
          {current.showCountdown && current.endAt && (
            <Countdown
              endAt={current.endAt}
              serverOffsetMs={serverOffsetMs}
              className={cn("hidden shrink-0 text-[13px] font-medium leading-none lg:inline", theme.muted)}
            />
          )}
          <CtaLink
            cta={current.primaryCta}
            onClick={() => onTrack(current, "primary_click")}
            className={cn(
              // Same type size as the text, compact rounded-rectangle button right after it.
              "inline-block h-7 max-w-[9rem] shrink-0 truncate rounded-md px-2.5 text-center text-[13px] font-semibold leading-7 shadow-sm transition-colors sm:max-w-[15rem]",
              theme.button,
              theme.focus,
            )}
          />
          <CtaLink
            cta={current.secondaryCta}
            onClick={() => onTrack(current, "secondary_click")}
            className={cn("hidden max-w-[12rem] shrink-0 truncate text-[13px] font-medium leading-none lg:inline-block", theme.link, theme.focus)}
          />
        </div>
        </div>

        {current.dismissible && (
          <button
            type="button"
            className={cn(iconButton, "absolute right-1.5 top-1/2 -translate-y-1/2 sm:right-4")}
            aria-label={`Dismiss announcement: ${title}`}
            data-testid="announcement-dismiss"
            onClick={() => onDismiss(current)}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
});
