import { Star } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const TotalRating = ({ rappId, user }) => {
  const [totalRating, setTotalRating] = useState(0);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    const fetchTotalRating = async () => {
      if (!user?.id) {
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRapp/${rappId}`,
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
          setTotalRating(data.rating); // Set the total rating from the data
        } else {
          toast.error(data.error || "Failed to fetch total rating.");
        }
      } catch (error) {
        console.error("Error fetching total rating:", error);
        toast.error("An error occurred while fetching the total rating.");
      }
    };

    fetchTotalRating();
  }, [rappId, user]);

  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, index) => {
        const starRating = index + 1;
        return (
          <Star
            key={index}
            className={`cursor-pointer ${
              hover >= starRating
                ? "text-yellow-400" 
                : totalRating >= starRating
                ? "text-yellow-400" 
                : totalRating >= starRating - 0.5 && totalRating < starRating
                ? "text-yellow-400" 
                : "text-gray-300" 
            }`}
            style={{ width: "1.5rem", height: "1.5rem" }}
          />
        );
      })}
    </div>
  );
};

export default TotalRating;
