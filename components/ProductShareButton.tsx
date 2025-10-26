"use client";

import { useState } from "react";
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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleTwitterShare = () => {
    const text = `Check out this amazing product: ${productName}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(productUrl)}`;
    window.open(twitterUrl, "_blank", "width=600,height=400");
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      productUrl
    )}`;
    window.open(facebookUrl, "_blank", "width=600,height=400");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:px-3 sm:py-1.5"
      >
        <Share2 className="h-4 w-4" />
        <span className="hidden sm:inline text-sm">Share</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-max sm:w-48 bg-card border border-border rounded-lg shadow-lg z-50 p-2">
            <div className="flex items-center justify-between p-2 border-b border-border mb-2 font-bold">
              <span className="text-sm font-medium">Share this product</span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-accent rounded"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1">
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

              <button
                onClick={handleTwitterShare}
                className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
              >
                {/* <Twitter className="h-4 w-4 text-blue-400" /> */}
                <X className="h-4 w-4 text-white" />
                <span className="text-sm">Share on Twitter</span>
              </button>

              <button
                onClick={handleFacebookShare}
                className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded transition-colors"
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

export default ProductShareButton;
