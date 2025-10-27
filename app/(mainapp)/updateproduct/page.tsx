"use client";

import { useState } from "react";

const UpdateAllProductsButton = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleUpdate = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/update-all-products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",

            // Include auth token if required, e.g.,
            // "Authorization": `Bearer ${session?.accessToken}`
          },
          credentials: "include",
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMessage(data.message);
      } else {
        setMessage(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      setMessage("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={handleUpdate}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Updating..." : "Update All Products"}
        </button>
        {message && <p className="text-sm mt-2">{message}</p>}
      </div>
    </div>
  );
};

export default UpdateAllProductsButton;
