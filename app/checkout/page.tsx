import React from "react";
import CheckoutButtons from "@/components/CheckoutButtons";

const Checkout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white shadow-lg rounded-lg max-w-md w-full p-6 space-y-6">
        <CheckoutButtons />
      </div>
    </div>
  );
};

export default Checkout;
