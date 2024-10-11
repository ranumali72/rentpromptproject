import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PiStarFill } from "react-icons/pi";

const ProductTotalRating = ({ productId, user }) => {
  const [totalProductRating, setTotalProductRating] = useState(0);

  useEffect(() => {
    const fetchTotalProductRating = async () => {
      if (!user?.id) {
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/rating/${productId}`,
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
        console.log("data.productRating", data.rating);
        if (response.ok) {
          setTotalProductRating(data.rating); // Set the total product rating from the data
        } else {
          toast.error(data.error || "Failed to fetch product rating.");
        }
      } catch (error) {
        console.error("Error fetching product rating:", error);
        toast.error("An error occurred while fetching the product rating.");
      }
    };

    fetchTotalProductRating();
  }, [productId, user]);

  return (
    <div className="flex items-center">
      <div className="flex items-center justify-center">
        <PiStarFill
          style={{
            color: "#FFFF00", 
            width: "1rem", 
            height: "1rem",
          }}
        />
      </div>
      <p className="text-white font-semibold ml-2">{totalProductRating}</p>
    </div>
  );
};

export default ProductTotalRating;
