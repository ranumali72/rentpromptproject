import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";

const TotalRating = ({ rappId, user, onRatingFetched, totalRating }) => {
  // Calculate the filled width for the star based on the rating (1 star = 20%).
  const filledWidth = (totalRating / 5) * 100;

  if (totalRating === 0) {
    return null;
  }
  return (
    <div className="flex items-center">
      <div className="relative flex items-center ">
        {/* Background star (empty) */}
        <div
          style={{
            position: "relative",
            width: "1rem",
            height: "1rem",
            marginRight: "0.4rem",
          }}
        >
          <Star
            style={{
              position: "absolute",
              color: "#FFFFFF", // Background color for empty part
              width: "100%",
              height: "100%",
            }}
          />

          {/* Foreground star (filled) */}
          <Star
            style={{
              position: "absolute",
              color: "#FACC15", // Filled color for rating part
              width: "100%",
              height: "100%",
              clipPath: `inset(0 ${100 - filledWidth}% 0 0)`, // Fill based on rating percentage
            }}
            className="fill-yellow-400"
          />
        </div>
        <div className=" text-white font-semibold text-sm -ml-1">
          {totalRating === 0 ? 0 : totalRating.toFixed(1)}
        </div>
      </div>
    </div>
  );
};

export default TotalRating;
