import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const StarRating = ({ rappId, user }) => {
  const [rating, setRating] = useState(0); 
  const [hover, setHover] = useState(0);

  const handleRatingClick = async (rate) => {
    if (!user?.id) {
      toast.error("You are not logged in.");
      return;
    }

    setRating(rate); 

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
      console.log("result",result)

      if (!result.ok) {
        toast.error("Failed to submit rating. on RatingStar");
      } else {
        toast.success("Rating submitted! on RatingStar");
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
              starRating <= (hover || rating) ? "text-yellow-400" : "text-gray-300"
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
