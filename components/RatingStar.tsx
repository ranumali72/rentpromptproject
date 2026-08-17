"use client";
import { Star } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { User } from "../server/payload-types";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";

interface StarRatingProps {
  rappId?: string; // ID for rapps
  productId?: string; // ID for products
  user?: User; // The logged-in user
  initialRating?: number; // Pre-fetched rating from server
  asOutputComp?: boolean;
  outRating?: React.Dispatch<React.SetStateAction<number>>;
  onRatingSubmit?: () => void; // Called after a successful rating to refresh the displayed average
}

const StarRating = ({ rappId, productId, user, initialRating = 0, asOutputComp, outRating, onRatingSubmit }: StarRatingProps) => {
  const [rating, setRating] = useState(initialRating); // Current rating for the entity (rapp/product)
  const [hover, setHover] = useState(0); // Hover state for stars
  const redirectToSignIn = useRedirectToSignIn();

  // Update rating if initialRating changes (e.g., on navigation)
  useEffect(() => {
    setRating(initialRating);
  }, [initialRating]);

  // Handle rating submission based on rapp or product
  const handleRatingClick = async (rate: number) => {

    if (asOutputComp) {
      outRating(rate)
      setRating(rate)
      return;
    }

    if (!user?.id || (!rappId && !productId)) {
      toast.error("You are not logged in.");
      redirectToSignIn();
      return;
    }

    setRating(rate); // Optimistic update of rating in the UI

    const targetId = rappId
      ? `rapps/rating/${rappId}`
      : `products/rating/${productId}`; // Dynamic endpoint

    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${targetId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ rate }),
        }
      );

      let responseData;
      try {
        responseData = await result.json();
      } catch (e) {}

      if (!result.ok) {
        setRating(initialRating); // Revert optimistic update
        toast.error(responseData?.error || "Failed to submit rating.");
      } else {
        toast.success("Rating submitted!");
        onRatingSubmit?.(); // Refresh the average-rating badge in the parent
      }
    } catch (error) {
      setRating(initialRating); // Revert optimistic update
      console.error("Error submitting rating:", error);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, index) => {
        const starRating = index + 1;
        return (
          <Star
            key={index}
            className={`cursor-pointer transition-colors duration-200 ${starRating <= (hover || rating)
              ? "fill-yellow-500 text-yellow-500"
              : "fill-gray-300 text-gray-300"
              }`}
            onClick={() => handleRatingClick(starRating)}
            onMouseEnter={() => setHover(starRating)}
            onMouseLeave={() => setHover(0)}
            style={{ width: "1.5rem", height: "1.5rem" }}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
