"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Share2, X, Facebook, Link2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface ShareButtonProps {
  title: string;
  url: string;
  /** Text shown inside the trigger button. Defaults to "Share". */
  label?: string;
  /** Text shown in the dropdown/sheet header. Defaults to "Share". */
  headerText?: string;
  /** Text prepended to the title in social share links. Defaults to "Check out:". */
  shareText?: string;
}

// ─── Brand Icons ──────────────────────────────────────────────────────────────

const XLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.98 2H17.8L12.94 9.35 7.8 2H2l7.96 11.35L2.34 22h3.18l4.96-7.3L15.8 22h5.8l-8.09-11.63L20.98 2Z" />
  </svg>
);

const WhatsAppLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const LinkedInLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const RedditLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.75-1.64-5.99-1.72l1.27-3.99 4.15.88c.03 1.03.88 1.86 1.91 1.86 1.05 0 1.9-0.85 1.9-1.9s-0.85-1.9-1.9-1.9c-0.83 0-1.54.54-1.79 1.29l-4.57-0.97c-0.24-0.05-0.48.09-0.55.33l-1.42 4.47c-2.31.06-4.5.7-6.19 1.73-0.56-.73-1.44-1.19-2.43-1.19-1.65 0-3 1.35-3 3 0 1.11.61 2.07 1.51 2.58-.06.42-.09.84-.09 1.27 0 3.86 4.49 7 10 7s10-3.14 10-7c0-.42-.03-.84-.08-1.25.9-.5 1.5-1.47 1.5-2.58zM6 13.5c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm10.96 4.72c-1.04 1.04-3 1.12-3.46 1.12s-2.42-.08-3.46-1.12c-.2-.2-.2-.51 0-.71.19-.19.51-.19.7 0 .73.73 2.11.85 2.76.85s2.03-.12 2.76-.85c.19-.2.51-.2.7 0 .2.2.2.51 0 .71zm-.46-2.72c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
  </svg>
);

// ─── Social Options Config ────────────────────────────────────────────────────

const getSocialOptions = (title: string, url: string, shareText: string) => [
  {
    id: "twitter",
    label: "Twitter / X",
    Icon: XLogo,
    iconBg: "bg-black",
    href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${shareText} ${title}`)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    Icon: LinkedInLogo,
    iconBg: "bg-[#0A66C2]",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    Icon: Facebook,
    iconBg: "bg-[#1877F2]",
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(`${shareText} ${title}`)}`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    Icon: WhatsAppLogo,
    iconBg: "bg-[#25D366]",
    href: `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    Icon: RedditLogo,
    iconBg: "bg-[#FF4500]",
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
          <span className={`inline-flex items-center justify-center h-7 w-7 rounded-md flex-shrink-0 ${opt.iconBg}`}>
            <opt.Icon className="h-4 w-4 text-white" />
          </span>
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
    window.addEventListener("closeAllSharePopups", handleGlobalClose as EventListener);
    return () => window.removeEventListener("closeAllSharePopups", handleGlobalClose as EventListener);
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
        className="inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 sm:px-3 sm:py-1.5 transition-all duration-200 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <Share2 className="h-4 w-4" />
        <span className="text-sm font-medium">{label}</span>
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
              className={`absolute right-0 w-52 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 ${openUpward ? "bottom-full mb-2" : "top-full mt-2"}`}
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
