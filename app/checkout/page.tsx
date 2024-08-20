import React from 'react';

const Checkout = () => {
  // Sample order details
  const orderDetails = {
    packageId: 'PKG12345',
    packageName: 'Premium Subscription',
    packageAmount: 499.99,
    packageTax: 50.00,
    totalPaidAmount: 549.99,
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white shadow-lg rounded-lg max-w-md w-full p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-800 text-center">
          Order Summary
        </h1>
        
        <div className="space-y-4">
          <div className="flex justify-between text-gray-700">
            <span>Package ID:</span>
            <span className="font-semibold">{orderDetails.packageId}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Package Name:</span>
            <span className="font-semibold">{orderDetails.packageName}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Package Amount:</span>
            <span className="font-semibold">₹{orderDetails.packageAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Tax:</span>
            <span className="font-semibold">₹{orderDetails.packageTax.toFixed(2)}</span>
          </div>
          <div className="border-t pt-4 flex justify-between text-gray-700">
            <span className="font-bold text-lg">Total Paid:</span>
            <span className="font-bold text-lg">₹{orderDetails.totalPaidAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-4">
          <button className="w-full bg-purple-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-purple-700 transition">
            <img src="/path/to/phonepe-logo.png" alt="PhonePe" className="w-6 h-6" />
            <span>Pay with PhonePe</span>
          </button>
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition">
            <img src="/path/to/razorpay-logo.png" alt="Razorpay" className="w-6 h-6" />
            <span>Pay with Razorpay</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
