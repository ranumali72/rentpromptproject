"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";

interface ProductWishlistButtonProps {
  productId: string;
  userId: string | null;
  initialWishlisted?: boolean;
}

const ProductWishlistButton = ({ productId, userId, initialWishlisted = false }: ProductWishlistButtonProps) => {
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [loading, setLoading] = useState(false);

  const handleWishlistToggle = async () => {
    if (!userId) {
      toast.error("Please log in to add to wishlist");
      return;
    }

    setLoading(true);
    
    try {
      // Here you would implement your wishlist API call
      // For now, we'll just toggle the state
      setIsWishlisted(!isWishlisted);
      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
    } catch (error) {
      toast.error("Failed to update wishlist");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleWishlistToggle}
      disabled={loading}
      className={`flex items-center justify-center rounded-lg transition-colors h-10 w-10 sm:h-11 sm:w-11 ${
        isWishlisted
          ? "bg-primary text-primary-foreground"
          : "bg-card border border-border hover:bg-accent"
      } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Bookmark
        className={`h-4 w-4 sm:h-5 sm:w-5 ${isWishlisted ? "fill-current" : ""}`}
      />
    </button>
  );
};

export default ProductWishlistButton;
