"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import dynamic from "next/dynamic";

// The modal pulls in the whole share-service surface; keep it out of the initial
// chunk since most sessions never open it.
const ShareChatModal = dynamic(() => import("./ShareChatModal"), { ssr: false });

interface ChatShareButtonProps {
  chatId: string;
  title?: string;
  label?: string;
  /** Compact icon-only trigger, sized for inline icon rows. */
  variant?: "default" | "icon";
  triggerClassName?: string;
  /** Disable when there's nothing shareable yet (empty chat / mid-generation). */
  disabled?: boolean;
}

export default function ChatShareButton({
  chatId,
  title,
  label = "Share",
  variant = "default",
  triggerClassName,
  disabled = false,
}: ChatShareButtonProps) {
  const [open, setOpen] = useState(false);

  const defaultClassName =
    variant === "icon"
      ? "inline-flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-40"
      : "inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 sm:px-3 sm:py-1.5 transition-all duration-200 hover:border-primary/60 hover:bg-primary/5 disabled:opacity-40";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        aria-label={label}
        title={variant === "icon" ? label : undefined}
        className={triggerClassName ?? defaultClassName}
      >
        <Share2 className="h-4 w-4" />
        {variant === "default" && label && (
          <span className="text-sm font-medium">{label}</span>
        )}
      </button>

      {open && (
        <ShareChatModal
          open={open}
          onClose={() => setOpen(false)}
          chatId={chatId}
          chatTitle={title}
        />
      )}
    </>
  );
}
