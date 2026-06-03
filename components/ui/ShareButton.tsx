"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Share2, X, Link2, CheckCircle } from "lucide-react";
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

// Twitter/X — plain icon, no background
const XLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.98 2H17.8L12.94 9.35 7.8 2H2l7.96 11.35L2.34 22h3.18l4.96-7.3L15.8 22h5.8l-8.09-11.63L20.98 2Z" />
  </svg>
);

// LinkedIn — single path, fill used directly, no background element
const LinkedInLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#0A66C2"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0 4a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4zm7.5 1.25a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zM5.5 9.5v7h2v-7h-2zm4 0v7h2v-3.75c0-.97.53-1.75 1.5-1.75s1.5.78 1.5 1.75V16.5h2V12.5c0-1.93-1.07-3-2.75-3a2.6 2.6 0 0 0-2.25 1.2V9.5h-2z"
    />
  </svg>
);

// Facebook — single path, fill used directly, no background element
const FacebookLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm1.397 18.9v-6.039h1.704l.264-2.051H13.397V9.671c0-.33.21-.577.396-.577h1.572V7.954s-.774-.058-1.531-.058c-1.508 0-2.663.948-2.663 2.614v1.3H9.638v2.051h1.533V18.9h2.226z"
    />
  </svg>
);

// WhatsApp — single path, fill used directly, no background element
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#25D366"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M20.463 3.488A11.822 11.822 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413zM12.05 21.785h-.004a9.864 9.864 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.859 9.859 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.898 9.825 9.825 0 0 1 2.892 6.993c-.003 5.45-4.437 9.885-9.884 9.885zm5.422-7.403c-.297-.149-1.758-.867-2.031-.967-.272-.099-.47-.148-.669.15-.198.296-.767.966-.94 1.164-.174.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51-.173-.008-.372-.01-.571-.01-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479c0 1.462 1.065 2.875 1.213 3.074.148.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.757-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347z"
    />
  </svg>
);

// Reddit — orange circle built into the SVG
const RedditLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#FF4500" />
    <path fill="#fff" d="M20 11.5c0-1.1-.9-2-2-2-.64 0-1.24.32-1.62.83-1.09-.67-2.5-1.1-4-.13l.85-2.66 2.76.59c.02.69.59 1.24 1.27 1.24.7 0 1.27-.57 1.27-1.27s-.57-1.27-1.27-1.27c-.55 0-1.02.35-1.2.84l-3.04-.65c-.16-.04-.32.06-.37.22l-.95 2.97c-1.54.03-3 .47-4.13 1.17A2 2 0 0 0 4 11.5C4 12.6 4.9 13.5 6 13.5c.35 0 .67-.1.95-.26C6.88 13.74 6.9 14.26 6.9 14.5c0 2.57 2.96 4.65 6.6 4.65s6.6-2.08 6.6-4.65c0-.24-.02-.75-.09-1.26.28.16.6.26.95.26 1.1 0 2-.9 2-2Zm-5.09 3.81c-.69.69-2.03.75-2.41.75-.38 0-1.72-.06-2.41-.75a.25.25 0 0 1 .35-.35c.45.45 1.41.61 2.06.61.65 0 1.61-.16 2.06-.61a.25.25 0 0 1 .35.35ZM10.5 13c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1Zm4 1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1Z" />
  </svg>
);

// ─── Social Options Config ────────────────────────────────────────────────────

const getSocialOptions = (title: string, url: string, shareText: string) => [
  {
    id: "twitter",
    label: "Twitter / X",
    Icon: XLogo,
    iconColor: "text-foreground",
    href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${shareText} ${title}`)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    Icon: LinkedInLogo,
    iconColor: "",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    Icon: FacebookLogo,
    iconColor: "",
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(`${shareText} ${title}`)}`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    Icon: WhatsAppIcon,
    iconColor: "",
    href: `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    Icon: RedditLogo,
    iconColor: "",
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
          <opt.Icon className={`h-6 w-6 flex-shrink-0 ${opt.iconColor}`} />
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
