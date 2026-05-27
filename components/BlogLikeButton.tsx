"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

interface BlogLikeButtonProps {
  blogId: string;
  initialLikes: number;
  isInitiallyLiked: boolean;
  /** Optional: display in compact (icon-only) mode for listing cards */
  compact?: boolean;
  onLikeChange?: (likeCount: number, isLiked: boolean) => void;
}

const BlogLikeButton = ({
  blogId,
  initialLikes,
  isInitiallyLiked,
  compact = false,
  onLikeChange,
}: BlogLikeButtonProps) => {
  const [likes, setLikes] = useState<number>(initialLikes);
  const [isLiked, setIsLiked] = useState<boolean>(isInitiallyLiked);
  const [loading, setLoading] = useState<boolean>(false);

  // Race-condition guards — same battle-tested pattern as RappLikeButton
  const latestActionIdRef = useRef(0);
  const activeRequestsRef = useRef<Set<number>>(new Set());

  const { openModal } = useAuthModal();
  const { user } = useUser();

  // Sync if parent re-renders with new initial values (e.g. after router refresh)
  useEffect(() => {
    setLikes(initialLikes);
    setIsLiked(isInitiallyLiked);
  }, [initialLikes, isInitiallyLiked]);

  const handleLikeClick = useCallback(
    async (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();

      if (!user) {
        toast.error("Please sign in to like this blog.");
        openModal("signin");
        return;
      }

      // Block duplicate in-flight requests (anti-spam)
      if (activeRequestsRef.current.size > 0) return;

      // Snapshot previous state for rollback
      const previousLikes = likes;
      const previousIsLiked = isLiked;

      // Optimistic update
      const optimisticIsLiked = !previousIsLiked;
      const optimisticLikes = Math.max(
        0,
        previousLikes + (optimisticIsLiked ? 1 : -1)
      );

      const actionId = latestActionIdRef.current + 1;
      latestActionIdRef.current = actionId;
      activeRequestsRef.current.add(actionId);

      setIsLiked(optimisticIsLiked);
      setLikes(optimisticLikes);
      onLikeChange?.(optimisticLikes, optimisticIsLiked);
      setLoading(true);

      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      try {
        timeoutId = setTimeout(() => {
          console.warn("[BlogLikeButton] Like request taking longer than 3s");
        }, 3000);

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/likes/${blogId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          // Handle rate limit gracefully
          if (response.status === 429) {
            // Silently revert optimistic update — don't show error for rate limit
            if (latestActionIdRef.current === actionId) {
              setIsLiked(previousIsLiked);
              setLikes(previousLikes);
              onLikeChange?.(previousLikes, previousIsLiked);
            }
            return;
          }
          throw new Error(errorData?.error ?? "Failed to update like");
        }

        const body = await response.json();

        // Only apply server response if this is still the latest action
        if (latestActionIdRef.current === actionId) {
          setLikes(body.likeCount);
          setIsLiked(body.isLikeUpdated);
          onLikeChange?.(body.likeCount, body.isLikeUpdated);
        }
      } catch (error) {
        console.error("[BlogLikeButton] Error:", error);
        // Rollback to previous state on error
        if (latestActionIdRef.current === actionId) {
          setIsLiked(previousIsLiked);
          setLikes(previousLikes);
          onLikeChange?.(previousLikes, previousIsLiked);
        }
        toast.error("Something went wrong. Please try again.");
      } finally {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        activeRequestsRef.current.delete(actionId);
        setLoading(activeRequestsRef.current.size > 0);
      }
    },
    [blogId, user, likes, isLiked, onLikeChange, openModal]
  );

  if (compact) {
    // Compact pill used on listing cards (read-only display, no click handler needed for cards)
    return (
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white bg-black/60 backdrop-blur-sm"
        aria-label={`${likes} likes`}
      >
        <Heart
          className={`w-3 h-3 ${isLiked ? "fill-red-400 text-red-400" : "text-white"}`}
        />
        <span>{likes}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      id={`blog-like-btn-${blogId}`}
      onClick={handleLikeClick}
      disabled={loading}
      aria-pressed={isLiked}
      aria-label={`${isLiked ? "Unlike" : "Like"} this blog. ${likes} likes.`}
      className={`
        inline-flex items-center gap-2 rounded-full border border-border bg-transparent
        px-4 py-2 sm:px-3 sm:py-1.5 transition-all duration-200
        hover:border-red-400/60 hover:bg-red-500/5
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40
        disabled:opacity-60 disabled:cursor-not-allowed
        ${loading ? "opacity-70" : ""}
      `}
    >
      <Heart
        className={`h-4 w-4 transition-all duration-200 ${
          isLiked
            ? "fill-red-500 text-red-500 scale-110"
            : "text-muted-foreground"
        } ${loading ? "animate-pulse" : ""}`}
      />
      <span className="text-sm font-medium text-foreground tabular-nums">
        {likes}
      </span>
    </button>
  );
};

export default BlogLikeButton;
