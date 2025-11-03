"use client";

import { useEffect, useState } from "react";
import { Share2, Facebook, Copy, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";

interface AiAppShareButtonProps {
  appName: string;
  appUrl: string;
  appImage?: string;
}

const XLogo = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M20.98 2H17.8L12.94 9.35 7.8 2H2l7.96 11.35L2.34 22h3.18l4.96-7.3L15.8 22h5.8l-8.09-11.63L20.98 2Z"
      fill="currentColor"
    />
  </svg>
);

const AiAppShareButton = ({ appName, appUrl, appImage }: AiAppShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(appUrl);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentUrl(window.location.href);
    }
  }, [appUrl]);

  const shareLink = currentUrl || appUrl;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleXShare = () => {
    const text = `Check out this AI app: ${appName}`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareLink)}`;
    window.open(xUrl, "_blank", "width=600,height=400");
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`;
    window.open(facebookUrl, "_blank", "width=600,height=400");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:px-3 sm:py-1.5"
      >
        <Share2 className="h-4 w-4" />
        <span className="hidden text-sm sm:inline">Share</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 bottom-full md:bottom-auto md:top-full z-50 mb-2 md:mb-0 md:mt-2 w-52 rounded-lg border border-border bg-card p-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-sm font-medium">Share this AI app</span>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded p-1 transition hover:bg-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2 space-y-1">
              <button
                onClick={handleCopyLink}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left transition-colors hover:bg-accent"
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span className="text-sm">{copied ? "Copied!" : "Copy link"}</span>
              </button>

              <button
                onClick={handleXShare}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left transition-colors hover:bg-accent"
              >
                <XLogo className="h-4 w-4" />
                <span className="text-sm">Share on X</span>
              </button>

              <button
                onClick={handleFacebookShare}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left transition-colors hover:bg-accent"
              >
                <Facebook className="h-4 w-4 text-blue-600" />
                <span className="text-sm">Share on Facebook</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AiAppShareButton;
