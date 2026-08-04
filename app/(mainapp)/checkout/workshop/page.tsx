"use client";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import { trackCheckoutStarted } from "@/lib/analytics";
import { attributionPayload } from "@/lib/attribution";

const WorkshopCheckout = () => {
  const searchParams = useSearchParams();
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState<boolean>(false);
  const [originalAmount, setOriginalAmount] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [finalAmount, setFinalAmount] = useState<number>(0);
  const router = useRouter();

  const packageId = searchParams.get("packageId");
  const packageName = searchParams.get("packageName");
  const packageAmount = searchParams.get("packageAmount");
  const userName = searchParams.get("userName");
  const userEmail = searchParams.get("userEmail");
  const userPhone = searchParams.get("userPhone");
  const existingOrderId = searchParams.get("orderId"); // Order already created from enroll modal

  // Initialize amounts on component mount
  React.useEffect(() => {
    const amount = parseInt(packageAmount || "0");
    setOriginalAmount(amount);
    setFinalAmount(amount);
  }, [packageAmount]);

  // One InitiateCheckout per workshop per session (the enroll modal used to fire
  // a second one). content_ids is the shared catalogue id, not the Payload id,
  // so it matches what the backend sends for Purchase.
  React.useEffect(() => {
    if (!packageId || !originalAmount) return;
    trackCheckoutStarted(`workshop:${packageId}`, {
      purchase_type: 'workshop',
      value: originalAmount,
      item_name: packageName ?? undefined,
      contentIds: ['workshop_ai_income_2hr'],
    });
  }, [packageId, originalAmount, packageName]);

  // Validate coupon code
  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    setCouponLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/validate-coupon`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          workshopId: packageId,
          originalPrice: originalAmount,
          userId: undefined
        }),
      });

      const result = await response.json();

      if (result.valid) {
        setAppliedCoupon(result.coupon);
        setDiscountAmount(result.discountAmount || 0);
        setFinalAmount(result.finalPrice || originalAmount);
        toast.success(result.message || "Coupon applied successfully!");
      } else {
        toast.error(result.message || "Invalid coupon code");
      }
    } catch (error) {
      console.error("Error validating coupon:", error);
      toast.error("Failed to validate coupon. Please try again.");
    } finally {
      setCouponLoading(false);
    }
  };

  // Remove applied coupon
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setDiscountAmount(0);
    setFinalAmount(originalAmount);
    toast.success("Coupon removed");
  };

  const formatIndianNumber = (number: number | string) => {
    const numStr = number.toString();
    const parts = numStr.split('.');
    let wholePart = parts[0];
    const decimalPart = parts[1] || '';
  
    let lastThree = wholePart.slice(-3);
    let otherDigits = wholePart.slice(0, -3);
    if (otherDigits !== '') {
      lastThree = ',' + lastThree;
    }
    const formatted = otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
    
    return decimalPart ? `${formatted}.${decimalPart}` : formatted;
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const displayRazorpay = async ({
    pricePackageId,
    totalCoins,
  }: {
    pricePackageId: string | null;
    totalCoins: string;
  }) => {
    try {
      // Meta Pixel Event: PayWithRazorpayClick
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('trackCustom', 'PayWithRazorpayClick', {
          content_name: packageName || 'Workshop',
          content_ids: [packageId],
          currency: 'INR',
          value: finalAmount
        });
      }

      await loadRazorpayScript();
      
      let orderId = existingOrderId;
      
      // If coupon is applied OR no existing order, create/recreate order
      // This ensures coupon discount is applied correctly
      if (!orderId || appliedCoupon) {
        const orderRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${packageId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: userName,
              email: userEmail,
              phone: userPhone,
              couponCode: appliedCoupon?.code || null,
              ...attributionPayload(),
            }),
          }
        );

        const orderData = await orderRes.json();
        
        if (!orderData.success) {
          toast.error(orderData.error || "Failed to create order");
          return;
        }
        orderId = orderData.order.id;
      }

      // Initialize Razorpay payment - Backend will get amount from order (secure)
      const initRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-razorpay`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderId,
            // Don't send amount - backend calculates from order
            currency: "INR",
          }),
        }
      );

      const initData = await initRes.json();
      
      if (!initData.success) {
        toast.error("Failed to initialize payment");
        return;
      }

      const { id, amount, currency } = initData.razorpayOrder || initData.data;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: new String(amount),
        currency: currency || "INR",
        name: "RentPrompts Academy",
        description: packageName || "Workshop Enrollment",
        order_id: id,
        prefill: {
          name: userName,
          email: userEmail,
          contact: userPhone,
        },
        handler: async function (response: any) {
          try {
            toast.loading("Verifying Your Payment...");
            const verifyRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-razorpay`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  orderCreationId: orderId,
                }),
              }
            );

            const verifyData = await verifyRes.json();
            toast.dismiss();
            
            console.log("Verification response:", verifyData);
            
            // Check if verification was successful - backend returns status: "paid"
            if (verifyRes.ok && verifyData.data?.isPaid === true) {
              toast.success("Enrollment successful!");
              // Use orderId from response or fallback to our orderId
              const successOrderId = verifyData.data.OrderId || orderId;
              // Pass workshopId so the success page renders workshop details
              // without fetching the now owner-scoped /api/workshop-orders record.
              router.push(`/thank-you/workshop-success?orderId=${successOrderId}&workshopId=${packageId}&title=${encodeURIComponent(packageName || '')}`);
            } else {
              toast.error("Payment verification failed");
              console.error("Verification failed:", verifyData);
            }
          } catch (error) {
            toast.dismiss();
            console.error("Payment verification error:", error);
            toast.error("Payment verification failed");
          }
        },
        theme: {
          color: "#3399cc",
        },
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error("Razorpay error:", error);
      toast.error("Failed to initialize payment");
    }
  };

  //  const handlePhonePe = async ({
  //   pricePackageId,
  //   totalCoins,
  // }: {
  //   pricePackageId: string | null;
  //   totalCoins: string;
  // }) => {
  //   try {
  //     let orderId = existingOrderId;
      
  //     // If coupon is applied OR no existing order, create/recreate order
  //     // This ensures coupon discount is applied correctly
  //     if (!orderId || appliedCoupon) {
  //       const orderRes = await fetch(
  //         `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${packageId}`,
  //         {
  //           method: "POST",
  //           headers: { "Content-Type": "application/json" },
  //           body: JSON.stringify({
  //             name: userName,
  //             email: userEmail,
  //             phone: userPhone,
  //             couponCode: appliedCoupon?.code || null
  //           }),
  //         }
  //       );

  //       const orderData = await orderRes.json();
        
  //       if (!orderData.success) {
  //         toast.error(orderData.error || "Failed to create order");
  //         return;
  //       }
  //       orderId = orderData.order.id;
  //     }

  //     // Validate orderId before proceeding
  //     if (!orderId) {
  //       toast.error("Order ID is missing. Please try again.");
  //       return;
  //     }

  //     // Initialize PhonePe payment
  //     console.log("Initializing PhonePe with orderId:", orderId);
      
  //     const initRes = await fetch(
  //       `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-phonepe`,
  //       {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({ orderId }),
  //       }
  //     );

  //     const initBody = await initRes.json();
  //     console.log("PhonePe init response:", initBody);
      
  //     if (!initRes.ok || initBody.success === false) {
  //       toast.error(initBody.message || "Failed to initialize payment");
  //       return;
  //     }

  //     const paymentUrl =
  //       initBody?.data?.paymentUrl ??
  //       initBody?.data?.Url ??
  //       initBody?.paymentUrl;

  //     if (paymentUrl) {
  //       window.location.href = paymentUrl;
  //       return;
  //     }
      
  //     console.error("Invalid PhonePe init response:", initBody);
  //     toast.error("Payment URL not found in the response");
  //   } catch (error) {
  //     console.error("PhonePe error:", error);
  //     toast.error("Failed to initialize payment");
  //   }
  // };

  // const paymentGatewayCharge = (finalAmount * 0.02).toFixed(2);
  // const gstAmount = (finalAmount * 0.18).toFixed(2);

  return (
    <div className="min-h-screen bg-background">
      <AcademyNavbar />
      
      <main className="pt-24 sm:pt-32 md:pt-40 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-card border border-border shadow-lg rounded-lg p-4 sm:p-6 space-y-4 sm:space-y-6">
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-foreground text-center">
              Workshop Checkout
            </h1>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between text-secondary-foreground font-bold text-base sm:text-lg">
                <span>Order Summary:</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-2 text-muted-foreground">
                <span className="text-sm sm:text-base">Workshop Name:</span>
                <span className="font-semibold text-sm sm:text-base break-words sm:text-right">{packageName}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm sm:text-base">
                <span>Package Amount:</span>
                <span className="font-semibold">₹{formatIndianNumber(packageAmount || "0")}</span>
              </div>
              
              {/* Coupon Section */}
              <div className="border-t py-3 sm:py-4 space-y-2 sm:space-y-3">
                <div className="text-xs sm:text-sm font-semibold text-muted-foreground">Have a coupon code?</div>
                
                {!appliedCoupon ? (
                  <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      maxLength={20}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                      className="flex-1 px-3 sm:px-4 py-2 bg-background border border-input rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      disabled={couponLoading}
                    />
                    <button
                      onClick={validateCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-primary text-primary-foreground rounded-md text-xs sm:text-sm font-semibold hover:bg-primary/90 disabled:bg-muted disabled:cursor-not-allowed"
                    >
                      {couponLoading ? "Validating..." : "Apply"}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                    <div className="text-xs sm:text-sm">
                      <div className="font-semibold text-green-700 dark:text-green-400">
                        Coupon &quot;{appliedCoupon.code}&quot; applied!
                      </div>
                      <div className="text-green-600 dark:text-green-500">
                        {appliedCoupon.discountType === 'percentage' 
                          ? `${appliedCoupon.discountValue}% off` 
                          : `₹${appliedCoupon.discountValue} off`}
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-xs sm:text-sm underline self-start sm:self-auto"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Show discount if coupon is applied */}
              {appliedCoupon && discountAmount > 0 && (
                <div className="flex border-t justify-between text-green-600 dark:text-green-400 text-sm sm:text-base">
                  <span>Discount ({appliedCoupon.code}):</span>
                  <span className="font-semibold">-₹{formatIndianNumber(discountAmount)}</span>
                </div>
              )}
              
              {/* <div className="flex justify-between text-muted-foreground">
                <span>GST (18%):</span>
                <span className="font-semibold">₹{gstAmount}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Payment Gateway Charge (2%):</span>
                <span className="font-semibold">₹{paymentGatewayCharge}</span>
              </div> */}

              <div className="border-t border-border pt-3 sm:pt-4 flex justify-between text-secondary-foreground">
                <span className="font-bold text-base sm:text-lg">Total Amount:</span>
                <span className="font-bold text-base sm:text-lg">
                  ₹{formatIndianNumber(finalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {/* <button
                className="w-full bg-indigo-600 text-white py-2.5 sm:py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-700 transition text-sm sm:text-base font-semibold"
                onClick={() =>
                  handlePhonePe({
                    pricePackageId: packageId,
                    totalCoins: finalAmount.toString(),
                  })
                }
              >
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/phonepe logo.png`}
                  alt="PhonePe"
                  width={20}
                  height={20}
                  className="w-5 h-5 sm:w-6 sm:h-6"
                />
                <span>Pay with PhonePe</span>
              </button> */}
              <button
                className="w-full bg-blue-600 text-white py-2.5 sm:py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition text-sm sm:text-base font-semibold"
                onClick={() =>
                  displayRazorpay({
                    pricePackageId: packageId,
                    totalCoins: finalAmount.toString(),
                  })
                }
              >
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/razorpay logo.png`}
                  alt="Razorpay"
                  width={20}
                  height={20}
                  className="w-5 h-5 sm:w-6 sm:h-6"
                />
                <span>Pay with Razorpay</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <AcademyFooter />
    </div>
  );
};

export default WorkshopCheckout;
