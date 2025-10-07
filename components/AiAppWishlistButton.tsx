"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";

interface AiAppWishlistButtonProps {
  appId: string;
  userId: string | null;
  initialWishlisted?: boolean;
  onToggle?: (wishlisted: boolean) => void;
}

const AiAppWishlistButton = ({
  appId,
  userId,
  initialWishlisted = false,
  onToggle,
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

  return (
    <button
      onClick={handleWishlistToggle}
      disabled={loading}
      className={`flex items-center gap-1 sm:gap-2 rounded-lg px-2 py-2 sm:px-3 text-sm transition-colors ${
        isWishlisted
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-card hover:bg-accent"
      } ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <Bookmark className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
      <span className="hidden sm:inline">
        {isWishlisted ? "Wishlisted" : "Add to wishlist"}
      </span>
    </button>
  );
};

export default AiAppWishlistButton;
