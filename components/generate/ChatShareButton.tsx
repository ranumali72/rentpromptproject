"use client";

import { useState } from "react";
import { toast } from "sonner";
import ShareButton from "@/components/ui/ShareButton";
import { updateMultiGenChat } from "@/services/chats/multiGenChatServices";

interface ChatShareButtonProps {
  chatId: string;
  title?: string;
  /** Known share state (e.g. from a freshly-loaded chat). Skips the publish call once true. */
  isPublic?: boolean;
  /** Fires once the chat has been made public, so the parent can cache the new state. */
  onShared?: () => void;
  label?: string;
  variant?: "default" | "icon";
  triggerClassName?: string;
}

export default function ChatShareButton({
  chatId,
  title,
  isPublic,
  onShared,
  label = "Share",
  variant = "default",
  triggerClassName,
}: ChatShareButtonProps) {
  const [published, setPublished] = useState(!!isPublic);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/generate/ai-chat/share/${chatId}`
      : `/generate/ai-chat/share/${chatId}`;

  const ensurePublic = async () => {
    if (published) return true;
    try {
      await updateMultiGenChat(chatId, { isPublic: true });
      setPublished(true);
      onShared?.();
      return true;
    } catch {
      toast.error("Couldn't share this chat — try again");
      return false;
    }
  };

  return (
    <ShareButton
      title={title || "AI Chat"}
      url={shareUrl}
      label={label}
      headerText="Share this chat"
      shareText="Check out this AI conversation:"
      onBeforeOpen={ensurePublic}
      variant={variant}
      triggerClassName={triggerClassName}
    />
  );
}
