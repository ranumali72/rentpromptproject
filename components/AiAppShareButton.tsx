"use client";

import { useEffect, useState } from "react";
import { Share2, Facebook, Twitter, Copy, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";

interface AiAppShareButtonProps {
  appName: string;
  appUrl: string;
  appImage?: string;
}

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

  const handleTwitterShare = () => {
    const text = `Check out this AI app: ${appName}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareLink)}`;
    window.open(twitterUrl, "_blank", "width=600,height=400");
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`;
    window.open(facebookUrl, "_blank", "width=600,height=400");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 sm:gap-2 rounded-lg border border-border bg-card px-2 py-2 sm:px-3 transition-colors hover:bg-accent"
      >
        <Share2 className="h-4 w-4" />
        <span className="hidden text-sm sm:inline">Share</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-border bg-card p-3 shadow-xl">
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
                onClick={handleTwitterShare}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left transition-colors hover:bg-accent"
              >
                <Twitter className="h-4 w-4 text-blue-400" />
                <span className="text-sm">Share on Twitter</span>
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
