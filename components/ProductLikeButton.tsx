"use client";

import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import { Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useUser } from "@/app/context/UserContext";
import { setCachedLike, setCachedLikeCount } from "@/hooks/useMyLikes";
import { track } from "@/lib/analytics";

interface LikeButtonProps {
  productId: string;
  initialLikes: number;
  isInitiallyLiked: boolean;
  userId: string | null;
  onLikeChange?: (likeCount: number, isLiked: boolean) => void;
}

const LikeButton = ({
  productId,
  initialLikes,
  isInitiallyLiked,
  userId,
  onLikeChange,
}: LikeButtonProps) => {
  const [likes, setLikes] = useState(initialLikes);
  const [isLike, setIsLike] = useState(isInitiallyLiked);
  const [loading, setLoading] = useState(false);
  const redirectToSignIn = useRedirectToSignIn();
  const { user: contextUser } = useUser();
  const activeUserId = contextUser?.id || userId;

  useEffect(() => {
    setLikes(initialLikes);
    setIsLike(isInitiallyLiked);
  }, [initialLikes, isInitiallyLiked]);

  const handleLikeClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeUserId) {
      toast.error("You are not logged in.");
      redirectToSignIn();
      return;
    }

    const previousLikes = likes;
    const previousIsLike = isLike;
    const optimisticIsLike = !previousIsLike;
    const optimisticLikes = Math.max(
      0,
      previousLikes + (optimisticIsLike ? 1 : -1)
    );

    // Optimistically update states immediately
    setIsLike(optimisticIsLike);
    setLikes(optimisticLikes);
    onLikeChange?.(optimisticLikes, optimisticIsLike);
    // Keep the shared my-likes cache in sync so lists reflect the new state
    // on client-side back-navigation without a hard refresh.
    setCachedLike("products", activeUserId, productId, optimisticIsLike);
    setCachedLikeCount("products", productId, optimisticLikes);

    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/likes/${productId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!result.ok) {
        throw new Error("Failed request");
      }

      const body = await result.json();
      setLikes(body.likeCount);
      setIsLike(body.isLikeUpdated);
      onLikeChange?.(body.likeCount, body.isLikeUpdated);
      setCachedLike("products", activeUserId, productId, body.isLikeUpdated);
      setCachedLikeCount("products", productId, body.likeCount);
      track('CONTENT_LIKED', { content_type: 'product', content_id: productId, liked: !!body.isLikeUpdated });
    } catch (error) {
      console.error("Error during the like request:", error);
      // Rollback to previous state on error
      setIsLike(previousIsLike);
      setLikes(previousLikes);
      onLikeChange?.(previousLikes, previousIsLike);
      setCachedLike("products", activeUserId, productId, previousIsLike);
      setCachedLikeCount("products", productId, previousLikes);
      toast.error("Something went wrong. Please retry.");
    }
  };

  return (
    <div
      data-nprogress-disable
      className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-transparent px-4 sm:h-9 sm:px-3 transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
      onClick={handleLikeClick}
    >
      <Heart
        data-nprogress-disable
        className={`h-4 w-4 sm:h-5 sm:w-5 ${isLike ? "fill-red-500 text-red-500" : "text-muted-foreground"
          } ${loading ? "animate-pulse" : ""}`}
      />
      <p className="text-base font-semibold text-foreground sm:text-sm">
        {likes}
      </p>
    </div>
  );
};

export default LikeButton;
