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
      className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg transition-colors ${
        isWishlisted 
          ? "bg-primary text-primary-foreground" 
          : "bg-card border border-border hover:bg-accent"
      } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <Bookmark 
        className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} 
      />
      <span className="hidden sm:inline text-sm">
        {isWishlisted ? "Wishlisted" : "Add to wishlist"}
      </span>
    </button>
  );
};

export default ProductWishlistButton;
