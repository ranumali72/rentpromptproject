"use client";
import { Star } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const StarRating = ({ rappId, user }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    const fetchUserRating = async () => {
      if (!user?.id) {
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/rating/${rappId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
            credentials: "include",
          }
        );

        const data = await response.json();
        if (response.ok) {
          setRating(data.rating); 
        } else {
          toast.error("Failed to load user rating.");
        }
      } catch (error) {
        console.error("Error fetching user rating:", error);
      }
    };

    fetchUserRating();
  }, [rappId, user]);

  const handleRatingClick = async (rate) => {
    if (!user?.id) {
      toast.error("You are not logged in.");
      return;
    }

    setRating(rate); // User ki rating local state mein set karenge

    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/rating/${rappId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
          body: JSON.stringify({ rate: rate }),
        }
      );

      if (!result.ok) {
        toast.error("Failed to submit rating.");
      } else {
        toast.success("Rating submitted!");
      }
    } catch (error) {
      console.error("Error submitting rating:", error);
    }
  };

  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, index) => {
        const starRating = index + 1;
        return (
          <Star
            key={index}
            className={`cursor-pointer ${
              starRating <= (hover || rating)
                ? "text-yellow-400"
                : "text-gray-300"
            }`}
            onClick={() => handleRatingClick(starRating)}
            onMouseEnter={() => setHover(starRating)}
            onMouseLeave={() => setHover(0)}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
