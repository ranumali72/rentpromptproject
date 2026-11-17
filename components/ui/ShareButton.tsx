"use client";

import { useEffect, useId, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { Share2, X, Link2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  FaSquareXTwitter,
  FaLinkedin,
  FaFacebook,
  FaWhatsapp,
  FaReddit,
} from "react-icons/fa6";

interface ShareButtonProps {
  title: string;
  url: string;
  /** Text shown inside the trigger button. Defaults to "Share". */
  label?: string;
  /** Text shown in the dropdown/sheet header. Defaults to "Share". */
  headerText?: string;
  /** Text prepended to the title in social share links. Defaults to "Check out:". */
  shareText?: string;
  /**
   * Runs right before the popup (or native share sheet) opens — e.g. to publish
   * something as a prerequisite for its share link to resolve. If it resolves
   * falsy, the open is aborted. While it's pending, the trigger shows a spinner.
   */
  onBeforeOpen?: () => Promise<boolean> | boolean;
  /** Compact icon-only trigger (no label/border), sized for inline icon rows. */
  variant?: "default" | "icon";
  /** Overrides the trigger button's className entirely instead of the variant default. */
  triggerClassName?: string;
}

// ─── Social Options Config ─────────────────────────────────────────────────────
// Icons are Font Awesome 6's actual brand glyphs (react-icons/fa6), not hand-approximated
// paths — each is a single badge-shaped glyph coloured via the `color` prop to match the
// platform's real brand colour.
// ─── Social Options Config ─────────────────────────────────────────────────────
// Icons are Font Awesome 6's actual brand glyphs (react-icons/fa6), not hand-approximated
// paths — each is a single badge-shaped glyph coloured via the `color` prop to match the
// platform's real brand colour.
// ─── Brand Icons ──────────────────────────────────────────────────────────────

// Twitter/X — plain icon, adapts to text color
const XLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    {/* Black badge + white glyph — the real X mark, and unlike a bare currentColor
        path it stays visible whatever the surrounding theme resolves to. */}
    <rect width="24" height="24" rx="5" fill="#000" />
    <path
      fill="#fff"
      transform="translate(2.4 2.4) scale(0.8)"
      d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"
    />
  </svg>
);

// LinkedIn — Official blue with white "in"
const LinkedInLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#0A66C2"
      d="M22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
    />
    <path
      fill="#fff"
      d="M7.119 20.452H3.555V9h3.564v11.452zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm15.11 13.019h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"
    />
  </svg>
);

// Facebook — Official blue circle with white "f"
const FacebookLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
    />
    <path
      fill="#fff"
      d="M16.671 15.543l.532-3.47h-3.328v-2.25c0-.949.465-1.874 1.956-1.874h2.441V5.006s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v3.47H8.006v3.47h3.047v8.385a12.09 12.09 0 0 0 2.146 0v-8.385h2.796z"
    />
  </svg>
);

// WhatsApp — Official green bubble with white phone
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#25D366"
      d="M12.031 0C5.385 0 .015 5.37.015 12.015c0 2.128.552 4.2 1.6 6.03L.045 24l6.09-1.59c1.785.945 3.81 1.455 5.895 1.455 6.645 0 12.015-5.37 12.015-12.015C24.045 5.37 18.675 0 12.031 0z"
    />
    <path
      fill="#fff"
      d="M17.475 14.385c-.3-.15-1.77-.87-2.04-.975-.27-.105-.465-.15-.66.15-.195.3-.765.975-.945 1.17-.18.195-.36.225-.66.075-1.725-.855-3.045-2.43-3.69-3.48-.18-.285-.015-.45.135-.6.135-.135.3-.345.45-.525.15-.18.195-.3.285-.495.09-.195.045-.375-.03-.525-.075-.15-.66-1.605-.915-2.205-.24-.585-.48-.51-.66-.51h-.57c-.195 0-.51.075-.78.375-.27.3-1.035 1.02-1.035 2.49 0 1.47 1.065 2.895 1.215 3.09.15.195 2.1 3.21 5.085 4.5 1.995.87 2.76.99 3.84.84 1.155-.165 3.285-1.35 3.75-2.655.465-1.305.465-2.43.33-2.67-.135-.24-.495-.39-.795-.54z"
    />
  </svg>
);

// Reddit — Official orange circle with white snoo
const RedditLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#FF4500" />
    <path
      fill="#fff"
      d="M20 11.5c0-1.1-.9-2-2-2-.64 0-1.24.32-1.62.83-1.09-.67-2.5-1.1-4-.13l.85-2.66 2.76.59c.02.69.59 1.24 1.27 1.24.7 0 1.27-.57 1.27-1.27s-.57-1.27-1.27-1.27c-.55 0-1.02.35-1.2.84l-3.04-.65c-.16-.04-.32.06-.37.22l-.95 2.97c-1.54.03-3 .47-4.13 1.17A2 2 0 0 0 4 11.5C4 12.6 4.9 13.5 6 13.5c.35 0 .67-.1.95-.26C6.88 13.74 6.9 14.26 6.9 14.5c0 2.57 2.96 4.65 6.6 4.65s6.6-2.08 6.6-4.65c0-.24-.02-.75-.09-1.26.28.16.6.26.95.26 1.1 0 2-.9 2-2Zm-5.09 3.81c-.69.69-2.03.75-2.41.75-.38 0-1.72-.06-2.41-.75a.25.25 0 0 1 .35-.35c.45.45 1.41.61 2.06.61.65 0 1.61-.16 2.06-.61a.25.25 0 0 1 .35.35ZM10.5 13c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1Zm4 1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1Z"
    />
  </svg>
);

// ─── Social Options Config ────────────────────────────────────────────────────

const getSocialOptions = (title: string, url: string, shareText: string) => [
  {
    id: "twitter",
    label: "Twitter / X",
    Icon: FaSquareXTwitter,
    // currentColor, not a fixed hex: X's mark is monochrome, so a hardcoded black
    // disappeared against the dark panel. Inheriting the panel's own text colour
    // keeps it legible in either theme.
    color: "currentColor",
    href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${shareText} ${title}`)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    Icon: FaLinkedin,
    color: "#0A66C2",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    Icon: FaFacebook,
    color: "#1877F2",
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(`${shareText} ${title}`)}`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    Icon: FaWhatsapp,
    color: "#25D366",
    href: `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    Icon: FaReddit,
    color: "#FF4500",
    href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(`${shareText} ${title}`)}`,
  },
];

// ─── Shared Panel Content ─────────────────────────────────────────────────────

const PanelContent = ({
  headerText,
  socialOptions,
  copied,
  onClose,
  onSocialClick,
  onCopyClick,
}: {
  headerText: string;
  socialOptions: ReturnType<typeof getSocialOptions>;
  copied: boolean;
  onClose: () => void;
  onSocialClick: (href: string) => void;
  onCopyClick: () => void;
}) => (
  <>
    {/* Header */}
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
      <span className="text-xs font-bold uppercase tracking-widest text-foreground">
        {headerText}
      </span>
      <button
        onClick={onClose}
        className="p-1 hover:bg-accent rounded transition-colors"
        aria-label="Close share menu"
      >
        <X className="h-4 w-4" />
      </button>
    </div>

    {/* Social options */}
    <div className="py-1">
      {socialOptions.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onSocialClick(opt.href)}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-accent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <opt.Icon className="h-6 w-6 flex-shrink-0" color={opt.color} />
          <span className="text-sm font-medium">{opt.label}</span>
        </button>
      ))}
    </div>

    {/* Divider + Copy link */}
    <div className="border-t border-border pt-1 pb-1">
      <button
        onClick={onCopyClick}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-accent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {copied ? (
          <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-500" />
        ) : (
          <Link2 className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
        )}
        <span className="text-sm font-medium">
          {copied ? "Copied!" : "Copy link"}
        </span>
      </button>
    </div>
  </>
);

// ─── Component ────────────────────────────────────────────────────────────────

const ShareButton = ({
  title,
  url,
  label = "Share",
  headerText = "Share",
  shareText = "Check out:",
  onBeforeOpen,
  variant = "default",
  triggerClassName,
}: ShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hasNativeShare, setHasNativeShare] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  // Snapshot of the trigger's position at open-time — lets the panel be portaled to
  // <body> (escaping any ancestor's stacking context / overflow clipping, e.g. a
  // backdrop-blur'd header or a scrollable list) while still anchoring correctly.
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [mounted, setMounted] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // useId is identical on the server and the client; Math.random() made every
  // share button a hydration mismatch.
  const instanceId = useId();
  const idRef = useRef(instanceId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const checkEnv = () => {
      setIsMobile(window.innerWidth < 640);
      setHasNativeShare(
        typeof navigator !== "undefined" && "share" in navigator,
      );
    };
    checkEnv();
    window.addEventListener("resize", checkEnv);
    return () => window.removeEventListener("resize", checkEnv);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  useEffect(() => {
    const handleGlobalClose = (e: CustomEvent) => {
      if (e.detail !== idRef.current) setIsOpen(false);
    };
    window.addEventListener(
      "closeAllSharePopups",
      handleGlobalClose as EventListener,
    );
    return () =>
      window.removeEventListener(
        "closeAllSharePopups",
        handleGlobalClose as EventListener,
      );
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, [isOpen]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(true);
        toast.success("Link copied!");
        setTimeout(() => setCopied(false), 2500);
      } catch {
        toast.error("Failed to copy link");
      }
    }
    setIsOpen(false);
  }, [url]);

  const openUrl = useCallback((href: string) => {
    window.open(href, "_blank", "width=600,height=400,noopener,noreferrer");
    setIsOpen(false);
  }, []);

  const handleNativeShare = useCallback(async () => {
    try {
      await navigator.share({ title, text: `${shareText} ${title}`, url });
    } catch (err) {
      if ((err as Error).name !== "AbortError")
        console.warn("[ShareButton] Native share failed:", err);
    }
  }, [title, url, shareText]);

  const togglePopup = async () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    if (onBeforeOpen) {
      setIsPreparing(true);
      let ok = true;
      try {
        ok = !!(await onBeforeOpen());
      } catch {
        ok = false;
      } finally {
        setIsPreparing(false);
      }
      if (!ok) return;
    }

    window.dispatchEvent(
      new CustomEvent("closeAllSharePopups", { detail: idRef.current }),
    );
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setAnchorRect(rect);
      setOpenUpward(window.innerHeight - rect.bottom < 340);
    }

    // navigator.share() requires a live user-activation window — awaiting onBeforeOpen
    // above (a network call) consumes it, so the native sheet would silently no-op.
    // Fall back to the in-app panel/bottom-sheet whenever there was an async gate.
    if (isMobile && hasNativeShare && !onBeforeOpen) {
      handleNativeShare();
      return;
    }
    setIsOpen(true);
  };

  const socialOptions = getSocialOptions(title, url, shareText);
  const panelProps = {
    headerText,
    socialOptions,
    copied,
    onClose: () => setIsOpen(false),
    onSocialClick: openUrl,
    onCopyClick: handleCopyLink,
  };

  const defaultTriggerClassName =
    variant === "icon"
      ? "inline-flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-60"
      : "inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 sm:px-3 sm:py-1.5 transition-all duration-200 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60";

  // Desktop dropdown position — computed here (not just clamped in the style prop)
  // so it can pick which SIDE to open from, not just how far to sit from an edge.
  // A trigger past the screen's midpoint (typical: a header/toolbar button) opens
  // leftward, right-aligned to it — the usual dropdown feel. A trigger before the
  // midpoint (e.g. an icon inside a ~260px sidebar) opens rightward instead, left-
  // aligned to it, so the panel expands into the spacious main content area rather
  // than cramming itself back into the same narrow column it came from. Just clamping
  // the min offset (as before) still let it land nearly flush against a sidebar's own
  // edge whenever the sidebar happened to be *just* wider than the panel — this picks
  // the side with genuinely more room instead of merely avoiding going off-screen.
  const DESKTOP_PANEL_WIDTH = 224; // w-56
  let desktopLeft: number | null = null;
  if (anchorRect) {
    const openRightward = anchorRect.left < window.innerWidth / 2;
    desktopLeft = openRightward
      ? anchorRect.left
      : anchorRect.right - DESKTOP_PANEL_WIDTH;
    desktopLeft = Math.max(
      8,
      Math.min(desktopLeft, window.innerWidth - DESKTOP_PANEL_WIDTH - 8),
    );
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        id={`share-btn-${idRef.current}`}
        onClick={togglePopup}
        disabled={isPreparing}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={label || "Share"}
        title={variant === "icon" ? label || "Share" : undefined}
        className={triggerClassName ?? defaultTriggerClassName}
      >
        {isPreparing ? (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        {variant === "default" && label && (
          <span className="text-sm font-medium">{label}</span>
        )}
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <>
            {/* z-[100]/[110], not the usual z-40/z-50 — this is portaled straight to
                <body> specifically so it renders as a true top-level overlay, above
                any app chrome that itself uses a modest z-index for its own reasons
                (e.g. a persistent sidebar at z-50 — which a z-50 popup here would lose
                ties against on DOM order, since the sidebar mounts first). */}
            <div
              className="fixed inset-0 z-[100]"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* Mobile — bottom sheet */}
            {isMobile ? (
              <div
                ref={dropdownRef}
                role="dialog"
                aria-label="Share options"
                className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[110] w-[70%] max-w-sm bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in-0 slide-in-from-bottom-5 duration-200"
              >
                <PanelContent {...panelProps} />
              </div>
            ) : (
              /* Desktop — dropdown, positioned from the trigger's viewport rect since
                 it's portaled out of the normal DOM flow (no relative-ancestor anchor) */
              <div
                ref={dropdownRef}
                role="dialog"
                aria-label="Share options"
                className="fixed w-56 bg-card border border-border rounded-xl shadow-xl z-[110] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
                style={
                  anchorRect && desktopLeft !== null
                    ? {
                        left: desktopLeft,
                        ...(openUpward
                          ? {
                              bottom: Math.max(
                                8,
                                window.innerHeight - anchorRect.top + 8,
                              ),
                            }
                          : { top: anchorRect.bottom + 8 }),
                      }
                    : undefined
                }
              >
                <PanelContent {...panelProps} />
              </div>
            )}
          </>,
          document.body,
        )}
    </div>
  );
};

export default ShareButton;
