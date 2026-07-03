"use client";

import { useState, useEffect, useRef } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { setCachedLike, setCachedLikeCount } from "@/hooks/useMyLikes";
import { track } from "@/lib/analytics";

interface LikeButtonProps {
  productId: string;
  userId: string | null;
  initialLikes: number;
  isInitiallyLiked: boolean;
  onLikeChange?: (likeCount: number, isLiked: boolean) => void;
}

const LikeButton = ({
  productId,
  userId,
  initialLikes,
  isInitiallyLiked,
  onLikeChange,
}: LikeButtonProps) => {
  const [likes, setLikes] = useState<number>(initialLikes);
  const [isLike, setIsLike] = useState<boolean>(isInitiallyLiked);
  const [loading, setLoading] = useState<boolean>(false);
  const latestActionIdRef = useRef(0);
  const activeRequestsRef = useRef<Set<number>>(new Set());
  const { openModal } = useAuthModal();
  const { user: contextUser } = useUser();
  const activeUserId = contextUser?.id || userId;

  useEffect(() => {
    setLikes(initialLikes);
    setIsLike(isInitiallyLiked);
  }, [initialLikes, isInitiallyLiked]);

  const handleLikeClick = async () => {
    if (!activeUserId) {
      toast.error("Please Login To Like The Ai-apps");
      openModal("signin");
      return;
    }

    if (activeRequestsRef.current.size > 0) {
      // Prevent spamming requests while one is in-flight
      return;
    }

    const previousLikes = likes;
    const previousIsLike = isLike;
    const optimisticIsLike = !previousIsLike;
    const optimisticLikes = Math.max(
      0,
      previousLikes + (optimisticIsLike ? 1 : -1)
    );

    const actionId = latestActionIdRef.current + 1;
    latestActionIdRef.current = actionId;

    setIsLike(optimisticIsLike);
    setLikes(optimisticLikes);
    onLikeChange?.(optimisticLikes, optimisticIsLike);
    // Keep the shared my-likes cache in sync so lists (marketplace, reels)
    // reflect the new state on client-side back-navigation without a refresh.
    setCachedLike("rapps", activeUserId, productId, optimisticIsLike);
    setCachedLikeCount("rapps", productId, optimisticLikes);

    activeRequestsRef.current.add(actionId);
    setLoading(true);

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      timeoutId = setTimeout(() => {
        console.warn("Like request is taking longer than 2s");
      }, 2000);

      const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/rappsLikes/${productId}`;
      const requestOptions: RequestInit = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      };

      const response = await fetch(url, requestOptions);

      if (!response.ok) {
        console.error("Error:", response.status, response.statusText);
        if (latestActionIdRef.current === actionId) {
          setIsLike(previousIsLike);
          setLikes(previousLikes);
          onLikeChange?.(previousLikes, previousIsLike);
          setCachedLike("rapps", activeUserId, productId, previousIsLike);
          setCachedLikeCount("rapps", productId, previousLikes);
        }
        toast.error("Unable to update like. Please try again.");
        return;
      }

      const body = await response.json();
      if (latestActionIdRef.current === actionId) {
        setLikes(body.likeCount);
        setIsLike(body.isLikeUpdated);
        onLikeChange?.(body.likeCount, body.isLikeUpdated);
        setCachedLike("rapps", activeUserId, productId, body.isLikeUpdated);
        setCachedLikeCount("rapps", productId, body.likeCount);
        track('CONTENT_LIKED', { content_type: 'rapp', content_id: productId, liked: !!body.isLikeUpdated });
      }
    } catch (error) {
      console.error("Error during like request:", error);
      if (latestActionIdRef.current === actionId) {
        setIsLike(previousIsLike);
        setLikes(previousLikes);
        onLikeChange?.(previousLikes, previousIsLike);
        setCachedLike("rapps", activeUserId, productId, previousIsLike);
        setCachedLikeCount("rapps", productId, previousLikes);
      }
      toast.error("Something went wrong. Please retry.");
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
      const requests = activeRequestsRef.current;
      requests.delete(actionId);
      setLoading(requests.size > 0);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLikeClick}
      className={`inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-4 py-2 transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:px-3 sm:py-1.5 ${
        loading ? "opacity-70" : ""
      }`}
      aria-pressed={isLike}
    >
      <Heart
        className={`h-4 w-4 ${
          isLike ? "fill-red-500 text-red-500" : "text-muted-foreground"
        } ${loading ? "animate-pulse" : ""}`}
      />
      <span className="text-sm font-medium text-foreground">
        {likes}
      </span>
    </button>
  );
};

export default LikeButton;
