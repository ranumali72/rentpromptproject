"use client";

import { useEffect, useRef, useState, useCallback } from "react";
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
  className?: string;
  /** Whether to show the text label on mobile screens. Defaults to false (icon-only on mobile). */
  showTextOnMobile?: boolean;
}

// ─── Social Options Config ─────────────────────────────────────────────────────
// Icons are Font Awesome 6's actual brand glyphs (react-icons/fa6), not hand-approximated
// paths — each is a single badge-shaped glyph coloured via the `color` prop to match the
// platform's real brand colour.

const getSocialOptions = (title: string, url: string, shareText: string) => [
  {
    id: "twitter",
    label: "Twitter / X",
    Icon: FaSquareXTwitter,
    color: "#000000",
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
  className,
  showTextOnMobile = false,
}: ShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hasNativeShare, setHasNativeShare] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(Math.random().toString(36).slice(2));

  useEffect(() => {
    const checkEnv = () => {
      setIsMobile(window.innerWidth < 640);
      setHasNativeShare(typeof navigator !== "undefined" && "share" in navigator);
    };
    checkEnv();
    window.addEventListener("resize", checkEnv);
    return () => window.removeEventListener("resize", checkEnv);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  useEffect(() => {
    const handleGlobalClose = (e: CustomEvent) => {
      if (e.detail !== idRef.current) setIsOpen(false);
    };
    window.addEventListener("closeAllSharePopups" as any, handleGlobalClose);
    return () => window.removeEventListener("closeAllSharePopups" as any, handleGlobalClose);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(e.target as Node)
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
      if ((err as Error).name !== "AbortError") console.warn("[ShareButton] Native share failed:", err);
    }
  }, [title, url, shareText]);

  const togglePopup = () => {
    if (!isOpen) {
      window.dispatchEvent(new CustomEvent("closeAllSharePopups", { detail: idRef.current }));
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setOpenUpward(window.innerHeight - rect.bottom < 340);
      }
    }
    if (!isOpen && isMobile && hasNativeShare) {
      handleNativeShare();
      return;
    }
    setIsOpen((prev) => !prev);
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

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        id={`share-btn-${idRef.current}`}
        onClick={togglePopup}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={label}
        className={cn(
          "inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-border bg-transparent p-0 sm:px-3 transition-all duration-200 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer select-none",
          className
        )}
      >
        <Share2 className="h-4 w-4 shrink-0" />
        <span className={cn("text-sm font-medium", showTextOnMobile ? "inline" : "hidden sm:inline")}>
          {label}
        </span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} aria-hidden="true" />

          {/* Mobile — bottom sheet */}
          {isMobile ? (
            <div
              ref={dropdownRef}
              role="dialog"
              aria-label="Share options"
              className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in-0 slide-in-from-bottom-5 duration-200"
            >
              <PanelContent {...panelProps} />
            </div>
          ) : (
            /* Desktop — dropdown */
            <div
              ref={dropdownRef}
              role="dialog"
              aria-label="Share options"
              className={`absolute right-0 w-56 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 ${openUpward ? "bottom-full mb-2" : "top-full mt-2"}`}
            >
              <PanelContent {...panelProps} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ShareButton;
