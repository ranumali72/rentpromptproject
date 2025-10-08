"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";

interface AiAppWishlistButtonProps {
  appId: string;
  userId: string | null;
  initialWishlisted?: boolean;
  onToggle?: (wishlisted: boolean) => void;
  size?: "sm" | "md" | "lg";
}

const AiAppWishlistButton = ({
  appId,
  userId,
  initialWishlisted = false,
  onToggle,
  size = "sm",
}: AiAppWishlistButtonProps) => {
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  const handleWishlistToggle = async () => {
    if (!userId) {
      toast.error("Please log in to add to wishlist");
      return;
    }

    setLoading(true);

    try {
      const nextState = !isWishlisted;
      setIsWishlisted(nextState);
      onToggle?.(nextState);
      toast.success(nextState ? "Added to wishlist" : "Removed from wishlist");
      // TODO: integrate with API
    } catch (error) {
      console.error("Failed to update wishlist:", error);
      toast.error("Failed to update wishlist");
    } finally {
      setLoading(false);
    }
  };

  const dimension = size === "lg" ? 52 : size === "md" ? 40 : 32;
  const iconSize = size === "lg" ? 24 : size === "md" ? 18 : 16;

  return (
    <button
      onClick={handleWishlistToggle}
      disabled={loading}
      className={`flex items-center justify-center rounded-full transition-colors ${
        isWishlisted
          ? "bg-primary/90 text-primary-foreground"
          : "border border-border bg-card hover:bg-accent"
      } ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      style={{ width: dimension, height: dimension }}
    >
      <Bookmark className={`${isWishlisted ? "fill-current" : ""}`} width={iconSize} height={iconSize} />
    </button>
  );
};

export default AiAppWishlistButton;