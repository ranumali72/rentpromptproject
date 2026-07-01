"use client";

import { useEffect, useRef, useState } from "react";
import { Share2, Facebook, Twitter, Copy, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";

interface ProductShareButtonProps {
  productName: string;
  productUrl: string;
  productImage?: string;
}

const ProductShareButton = ({
  productName,
  productUrl,
  productImage,
}: ProductShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const idRef = useRef(Math.random().toString(36).slice(2));

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize(); // Initial check on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  useEffect(() => {
    const handleGlobalClose = (e: CustomEvent) => {
      if (e.detail !== idRef.current) setIsOpen(false);
    };
    window.addEventListener(
      "closeAllSharePopups",
      handleGlobalClose as EventListener
    );
    return () =>
      window.removeEventListener(
        "closeAllSharePopups",
        handleGlobalClose as EventListener
      );
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
    setIsOpen(false);
  };

  const handleTwitterShare = () => {
    const text = `Check out this amazing product: ${productName}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(productUrl)}`;
    window.open(twitterUrl, "_blank", "width=600,height=400");
    setIsOpen(false);
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      productUrl
    )}&quote=${encodeURIComponent(`Check out ${productName}!`)}`;
    window.open(facebookUrl, "_blank", "width=600,height=400");
    setIsOpen(false);
  };

  const togglePopup = () => {
    if (!isOpen) {
      window.dispatchEvent(
        new CustomEvent("closeAllSharePopups", { detail: idRef.current })
      );
    }
    setIsOpen((prev) => !prev);
  };
  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={togglePopup}
        className="inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-border bg-transparent transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:h-9 sm:w-auto sm:px-3"
      >
        <Share2 className="h-4 w-4 sm:h-5 sm:w-5" />
        <span className="hidden sm:inline text-sm">Share</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setIsOpen(false)}
          />
          {isMobile ? (
            <div
              className="
                fixed bottom-10 left-1/2 -translate-x-1/2 
                z-50 w-[90%] max-w-sm bg-card border border-border 
                rounded-lg shadow-xl p-3 
                animate-in fade-in-0 slide-in-from-bottom-5
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border pb-2 mb-2">
                <span className="text-sm font-medium">Share this product</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-accent rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Share Options */}
              <div className="space-y-1">
                {/* Copy Link */}
                <button
                  onClick={handleCopyLink}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span className="text-sm">
                    {copied ? "Copied!" : "Copy link"}
                  </span>
                </button>

                {/* Share on Twitter */}
                <button
                  onClick={handleTwitterShare}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  {/* <X className="h-4 w-4 text-blue-400" />
                   */}
                  <span className="sr-only"> X </span>

                  <svg
                    className="text-blue-400 h-3 w-3"
                    viewBox="0 0 396 396"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                  </svg>
                  <span className="text-sm">Share on Twitter</span>
                </button>

                {/* Share on Facebook */}
                <button
                  onClick={handleFacebookShare}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  <Facebook className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Share on Facebook</span>
                </button>
              </div>
            </div>
          ) : (
            /* ---------- DESKTOP VIEW (Normal dropdown) ---------- */
            <div
              className="
                absolute right-0 top-full mt-2 w-max sm:w-48 
                bg-card border border-border rounded-lg 
                shadow-lg z-50 p-2
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between p-2 border-b border-border mb-2 font-bold">
                <span className="text-sm font-medium">Share this product</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-accent rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Share Options */}
              <div className="space-y-1">
                {/* Copy Link */}
                <button
                  onClick={handleCopyLink}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span className="text-sm">
                    {copied ? "Copied!" : "Copy link"}
                  </span>
                </button>

                {/* Share on Twitter */}
                <button
                  onClick={handleTwitterShare}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  <span className="sr-only"> X </span>

                  <svg
                    className="text-blue-400 h-3 w-3"
                    viewBox="0 0 396 396"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                  </svg>
                  <span className="text-sm">Share on Twitter</span>
                </button>

                {/* Share on Facebook */}
                <button
                  onClick={handleFacebookShare}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
                >
                  <Facebook className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Share on Facebook</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductShareButton;
