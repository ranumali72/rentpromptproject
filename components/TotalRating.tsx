import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PiStarFill } from "react-icons/pi";

const TotalRating = ({ rappId, user }) => {
  const [totalRating, setTotalRating] = useState(0);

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
        console.log("data.rating", data.rating);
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
      <div
        className="flex items-center justify-center">
        <PiStarFill
          style={{
            color: "#FFFF00", 
            width: "1rem", 
            height: "1rem",
          }}
        />
      </div>
      <p className="text-white font-semibold ml-2">{totalRating}</p>
    </div>
  );
};

export default TotalRating;
