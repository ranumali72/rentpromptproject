"use client";

import { Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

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

  useEffect(() => {
    setLikes(initialLikes);
    setIsLike(isInitiallyLiked);
  }, [initialLikes, isInitiallyLiked]);

  const handleLikeClick = async () => {
    if (!userId) {
      toast.error("You are not logged in.");
      return;
    }

    setLoading(true);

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
        console.error("Error:", result.status, result.statusText);
        setLoading(false);
        return;
      }

      const body = await result.json();
      setLikes(body.likeCount);
      setIsLike(body.isLikeUpdated);
      onLikeChange?.(body.likeCount, body.isLikeUpdated);
    } catch (error) {
      console.error("Error during the like request:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex items-center gap-1 sm:gap-2 rounded-xl bg-white/30 px-2 py-1 w-fit cursor-pointer text-card-foreground hover:bg-white/40 transition-colors"
      onClick={handleLikeClick}
    >
      <Heart
        className={`h-4 w-4 sm:h-6 sm:w-6 ${
          isLike ? "fill-red-600 text-red-600" : ""
        } ${loading ? "animate-pulse" : ""}`}
      />
      <p className="text-sm sm:text-base md:text-xl font-bold">{likes}</p>
    </div>
  );
};

export default LikeButton;
