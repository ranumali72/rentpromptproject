"use client";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";

const Checkout = () => {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<boolean>(true);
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
  const packageTax = searchParams.get("packageTax");
  const totalPaidAmount = searchParams.get("totalPaidAmount");
  const receivedCoins = searchParams.get("receivedCoins");
  const userName = searchParams.get("userName");
  const userEmail = searchParams.get("userEmail");
  const userPhone = searchParams.get("userPhone");
  const type = searchParams.get("type");
  const existingOrderId = searchParams.get("orderId"); // Order already created from enroll modal
  
  // Enterprise tier discount from pricing page
  const originalAmountParam = searchParams.get("originalAmount");
  const discountPercentageParam = searchParams.get("discountPercentage");
  const discountAmountParam = searchParams.get("discountAmount");

  // Initialize amounts on component mount
  React.useEffect(() => {
    const amount = parseInt(packageAmount || "0");
    setOriginalAmount(amount);
    setFinalAmount(amount);
  }, [packageAmount]);

  // Validate coupon code
  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    if (type !== 'workshop') {
      toast.error("Coupons are only valid for workshops");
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

  const formatIndianNumber = (number) => {
    const numStr = number.toString();
    const parts = numStr.split('.');
    let wholePart = parts[0];
    const decimalPart = parts[1] || '';
  
    // Add commas in Indian style
    let lastThree = wholePart.slice(-3);
    let otherDigits = wholePart.slice(0, -3);
    if (otherDigits !== '') {
      lastThree = ',' + lastThree;
    }
    let result = otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
  
    // Add decimal part if it exists
    if (decimalPart) {
      result += '.' + decimalPart;
    }
  
    return result;
  };
  // -------------------------- Razorpay Handler ----------------------------------

  const loadRazorpayScript = () => {
    // console.log("script loaded")
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        reject(new Error('Failed to load Razorpay script'));
      };
      document.body.appendChild(script);
    });
  };
  const displayRazorpay = async ({
    totalCoins,
    pricePackageId,
  }: {
    totalCoins: string;
    pricePackageId: string;
  }) => {
    try {
      await loadRazorpayScript();
      if (type === 'workshop') {
        let orderId = existingOrderId;
        
        // If coupon is applied OR no existing order, create/recreate order
        // This ensures coupon discount is applied correctly
        if (!orderId || appliedCoupon) {
          const orderRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${packageId}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                name: userName,
                email: userEmail,
                phone: userPhone,
                couponCode: appliedCoupon?.code || null,
              }),
            }
          );
          
          if (!orderRes.ok) {
            console.error("Order creation failed:", orderRes.status, orderRes.statusText);
            toast.error("Failed to create workshop order");
            return;
          }
          
          const orderBody = await orderRes.json();
          
          if (!orderBody.success || !orderBody.order) {
            toast.error("Failed to create workshop order: " + (orderBody.message || 'Unknown error'));
            return;
          }
          orderId = orderBody.order.id;
        }

        // Init payment - Backend will get amount from order (secure)
        const initRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-razorpay`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ 
              orderId,
              // Don't send amount - backend calculates from order
              currency: "INR"
            }),
          }
        );
        const initBody = await initRes.json();
        if (!initBody.success) {
          toast.error("Failed to initialize payment");
          return;
        }
        const { id, amount, currency } = initBody.razorpayOrder || initBody.data;

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: new String(amount),
          currency: currency || "INR",
          name: "RentPrompts",
          description: `Enrollment in ${packageName}`,
          order_id: id,
          handler: async function (response) {
            const data = {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              orderCreationId: orderId,
            };
            toast.loading("Verifying Your Payment...");
            const verifyRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-razorpay`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
              }
            );
            const verifyBody = await verifyRes.json();
            toast.dismiss(); // Dismiss the loading toast
            
            console.log("Workshop verification response:", verifyBody);
            
            // Check if verification was successful - backend returns status: "paid"
            if (verifyRes.ok && verifyBody.data?.isPaid === true) {
              toast.success("Enrollment successful!");
              const successOrderId = verifyBody.data.OrderId || orderId;
              router.push(`/thank-you/workshop-success?orderId=${successOrderId}&title=${encodeURIComponent(packageName || '')}`);
            } else {
              toast.error("Payment verification failed");
              console.error("Verification failed:", verifyBody);
            }
          },
          prefill: {
            name: userName,
            email: userEmail,
            contact: userPhone,
          },
          theme: {
            color: "#3399cc",
          },
        } as any;
        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();
        return;
      }
      if (type === 'course') {
        // Create course order first (handles free and paid)
        const orderRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${packageId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: userName, email: userEmail, phone: userPhone }),
          }
        );
        if (!orderRes.ok) {
          toast.error("Failed to create course order");
          return;
        }
        const orderBody = await orderRes.json();
        if (!orderBody.success || !orderBody.order) {
          toast.error(orderBody.message || 'Failed to create course order');
          return;
        }
        // Free course: redirect immediately with optional pdfUrl
        if (orderBody.paymentDetails?.requiresPayment === false) {
          toast.success(orderBody.message || 'Enrollment successful!');
          const qp = new URLSearchParams({ orderId: String(orderBody.order.id) });
          if (userEmail) qp.set('email', String(userEmail));
          router.push(`/thank-you/course-success?${qp.toString()}`);
          return;
        }
        const orderId = orderBody.order.id;

        // Init Razorpay for course (paid)
        const initRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-razorpay/${orderId}`,
          { method: "POST", headers: { "Content-Type": "application/json" } }
        );
        const initBody = await initRes.json();
        if (!initRes.ok || !initBody.success) {
          toast.error("Failed to initialize payment");
          return;
        }
        const { razorpayOrderId, amount, currency, keyId } = initBody;

        const options = {
          key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: String(amount),
          currency: currency || "INR",
          name: "RentPrompts",
          description: `Enrollment in ${packageName}`,
          order_id: razorpayOrderId,
          handler: async function (response: any) {
            const data = {
              orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            };
            toast.loading("Verifying Your Payment...");
            const verifyRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-course-razorpay`,
              { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
            );
            const verifyBody = await verifyRes.json();
            toast.dismiss();
            if (verifyRes.ok && verifyBody.success) {
              toast.success("Enrollment successful!");
              const qp = new URLSearchParams({ orderId: String(orderId) });
              if (userEmail) qp.set('email', String(userEmail));
              router.push(`/thank-you/course-success?${qp.toString()}`);
            } else {
              toast.error("Payment verification failed");
            }
          },
          prefill: { name: userName, email: userEmail, contact: userPhone },
          theme: { color: "#3399cc" },
        } as any;
        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();
        return;
      }
      // Coins / default flow
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/buy-coins`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            paymentMethod: "RAZORPAY",
            totalCoins: totalCoins,
            pricePackageId: pricePackageId,
            type: type,
            // Send discounted amount if available (from pricing page)
            customAmount: packageAmount ? parseFloat(packageAmount) : undefined,
            originalAmount: originalAmountParam ? parseFloat(originalAmountParam) : undefined,
            discountAmount: discountAmountParam ? parseFloat(discountAmountParam) : undefined,
          }),
        }
      );
      
      if (!result) {
        console.log("Server error. Are you online?");
        return;
      }
      const body = await result.json();

      if (body.success) {
        const { id, receipt, amount, currency, status } = body.data;
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY, // need to remove hardcoded keys
          amount: new String(amount),
          currency: currency ? currency : "INR",
          name: "RentPrompts",
          description: "User purchase of credits for generative AI and Cloud Infra services",
          order_id: id ? id : body.data.id,
          handler: async function (response: any) {
            const data = {
              orderCreationId: receipt,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            };

            // Console log for debugging (optional)
            // console.log('data sent to razor pay ::', JSON.stringify(data));

            toast.loading("Verifying Your Payment...");

            // Log payment data received from Razorpay
            // console.log("=== Razorpay Payment Data ===");
            // console.log("Payment ID:", data.razorpayPaymentId);
            // console.log("Order ID:", data.razorpayOrderId);
            // console.log("Order Creation ID:", data.orderCreationId);
            // console.log("Signature:", data.razorpaySignature);

            try {
              const verificationPayload = {
                orderCreationId: data.orderCreationId,
                razorpayPaymentId: data.razorpayPaymentId,
                razorpayOrderId: data.razorpayOrderId,
                razorpaySignature: data.razorpaySignature,
              };

              // console.log("=== Sending Verification Request ===");
              // console.log("Payload:", JSON.stringify(verificationPayload, null, 2));

              const result = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-razorpay`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  credentials: "include",
                  body: JSON.stringify(verificationPayload),
                }
              );

              const body = await result.json();
              // console.log("=== Verification Response ===");
              // console.log("Status:", result.status);
              // console.log("Response:", JSON.stringify(body, null, 2));
              
              // Check if payment ID was saved to backend
              // if (body.data?.gatewayPaymentId) {
              //   console.log("✅ Gateway Payment ID saved:", body.data.gatewayPaymentId);
              // } else {
              //   console.warn("⚠️ Gateway Payment ID NOT found in response");
              // }

              if (!result.ok) {
                toast.dismiss();
                toast.warning("Your Payment is Pending...")
                return router.push(
                  `/payment-success?orderId=${body.data?.OrderId}`
                );
              }

              if (
                body.data.status === "completed" &&
                body.data.isPaid === true
              ) {
                toast.dismiss();
                const redirectUrl = body.data.redirectUrl || `/payment-success?orderId=${body.data?.OrderId}`;
                return router.push(redirectUrl);
              }

              if (body.data.status === "pending") {
                toast.dismiss();
                toast.loading("Your Payment is Pending...");
                return router.push(
                  `/payment-success?orderId=${body.data?.OrderId}`
                );
              }

              if (body.data.status === "rejected") {
                toast.dismiss();
                toast.error("Your Payment has been Failed, Please try again later");
              }
            } catch (error) {
              toast.dismiss();
              console.error("Error verifying payment:", error);
            }
          },
          prefill: {
            name: userName,
            email:userEmail,
            // contact: "9131233767",
          },
          notes: {
            address: "Razorpay Corporate Office",
          },
          theme: {
            color: "#3399cc",
          },
        } as any;
        
        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();
      } else {
        toast.dismiss();
        toast.error(
          "Something went wrong while processing your request, Please reach out to support team. "
        );
      }
    } catch (err: any) {
      console.log(err);
      toast.error(
        "Something went wrong while processing your request, Please reach out to support team."
      );
    } finally {
      toast.dismiss();
      setLoading(false);
    }
  };

  // -------------------------- PhonePe Handler ----------------------------------
  const handlePhonePe = async ({
    totalCoins,
    pricePackageId,
  }: {
    totalCoins: string;
    pricePackageId: string;
  }) => {

    // if(true){
    //   toast.info("PhonePe is currently disabled due to technical issue.")
    //   return
    // }

    if (packageName === "Enterprice") {
      router.push("/aboutus#write-to-us");
    } else {
             if (type === 'workshop') {
         let orderId = existingOrderId;
         
         // If coupon is applied OR no existing order, create/recreate order
         // This ensures coupon discount is applied correctly
         if (!orderId || appliedCoupon) {
           const orderRes = await fetch(
             `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${packageId}`,
             {
               method: "POST",
               headers: {
                 "Content-Type": "application/json",
               },
               body: JSON.stringify({
                 name: userName,
                 email: userEmail,
                 phone: userPhone,
                 couponCode: appliedCoupon?.code || null,
               }),
             }
           );
           
           if (!orderRes.ok) {
             console.error("PhonePe Order creation failed:", orderRes.status, orderRes.statusText);
             toast.error("Failed to create workshop order");
             return;
           }
           
           const orderBody = await orderRes.json();
           
           if (!orderBody.success || !orderBody.order) {
             toast.error("Failed to create workshop order: " + (orderBody.message || 'Unknown error'));
             return;
           }
           orderId = orderBody.order.id;
         }

        const initRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-phonepe`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ 
              orderId,
              // Don't send amount - backend calculates from order
              userPhone: userPhone
            }),
          }
        );
        const initBody = await initRes.json();
        if (!initBody.success) {
          toast.error("Failed to initialize payment");
          return;
        }
        const paymentUrl = initBody.paymentUrl || initBody.data?.Url;
        if (paymentUrl) {
          return router.push(paymentUrl);
        }
        toast.error('Payment URL not found');
        return;
      }
      try {
        if (type === 'course') {
          // Create course order first (handles free and paid)
          const orderRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${packageId}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: userName, email: userEmail, phone: userPhone }),
            }
          );
          if (!orderRes.ok) {
            toast.error("Failed to create course order");
            return;
          }
          const orderBody = await orderRes.json();
          if (!orderBody.success || !orderBody.order) {
            toast.error(orderBody.message || 'Failed to create course order');
            return;
          }
          if (orderBody.paymentDetails?.requiresPayment === false) {
            toast.success(orderBody.message || 'Enrollment successful!');
            const qp = new URLSearchParams({ orderId: String(orderBody.order.id) });
            if (userEmail) qp.set('email', String(userEmail));
            return router.push(`/thank-you/course-success?${qp.toString()}`);
          }
          const orderId = orderBody.order.id;

          const initRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-phonepe/${orderId}`,
            { method: "POST", headers: { "Content-Type": "application/json" } }
          );
          const initBody = await initRes.json();
          if (!initRes.ok || !initBody.success) {
            toast.error("Failed to initialize payment");
            return;
          }
          const paymentUrl = initBody.paymentUrl || initBody.data?.Url;
          return router.push(paymentUrl);
        }
        if (type === 'workshop') {
          // Create workshop order
          const orderRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${packageId}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: userName,
                email: userEmail,
                phone: userPhone,
                paymentMethod: "PHONEPE"
              }),
            }
          );
          
          if (!orderRes.ok) {
            const error = await orderRes.json().catch(() => ({}));
            toast.error(error.message || 'Failed to create workshop order');
            return;
          }
          
          const orderBody = await orderRes.json();
          if (!orderBody.success || !orderBody.order) {
            toast.error(orderBody.message || 'Failed to process workshop order');
            return;
          }
          
          // If it's a free workshop
          if (orderBody.paymentDetails?.requiresPayment === false) {
            toast.success(`Enrollment successful for ${packageName}!`);
            return router.push(`/thank-you/workshop-success?orderId=${orderBody.order.id}&title=${encodeURIComponent(packageName || '')}`);
          }
          
          // For paid workshops, initialize PhonePe payment
          const orderId = orderBody.order.id;
          const initRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-phonepe`,
            { 
              method: "POST", 
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderId,
                // Don't send amount - backend calculates from order
                userPhone: userPhone
              })
            }
          );
          
          const initBody = await initRes.json();
          if (!initRes.ok || !initBody.success) {
            toast.error(initBody.message || 'Failed to initialize payment');
            return;
          }
          
          const paymentUrl = initBody.paymentUrl || initBody.data?.Url;
          if (paymentUrl) {
            return router.push(paymentUrl);
          }
          
          toast.error('Payment URL not found');
          return;
        }
        
        // Existing coins purchase flow
        const result = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/buy-coins`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              paymentMethod: "PHONEPE",
              totalCoins: totalCoins,
              pricePackageId: pricePackageId,
              type: type,
              // Send discounted amount if available (from pricing page)
              customAmount: packageAmount ? parseFloat(packageAmount) : undefined,
              originalAmount: originalAmountParam ? parseFloat(originalAmountParam) : undefined,
              discountAmount: discountAmountParam ? parseFloat(discountAmountParam) : undefined,
            }),
          }
        );

        if (!result) {
          console.log("Server error. Are you online?");
          return;
        }
        const body = await result.json();
        if (body.success) {
          const { OrderId, Url } = body.data;

          return router.push(Url); // redirect to phonepe modal
        } else {
          toast.error(
            "Error initiating payment, Please reach out to support team."
          );
        }
        setLoading(false);
      } catch (error) {
        toast.error(
          "Error initiating payment, Please reach out to support team."
        );
        return;
      }
    }
  };

  const paymentGatewayCharge = (finalAmount * 0.02).toFixed(2);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-card border border-border shadow-lg rounded-lg max-w-md w-full p-6 space-y-6">
        <h1 className="text-2xl font-bold text-secondary-foreground text-center">
          Checkout
        </h1>

        <div className="space-y-4 text-lg">
          <div className="flex justify-between text-secondary-foreground font-bold">
            <span>Order Summary:</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Package Name:</span>
            <span className="font-semibold">{packageName}</span>
          </div>
          {/* Show original amount if discount exists (from pricing page) */}
          {originalAmountParam && discountAmountParam && parseFloat(discountAmountParam) > 0 ? (
            <>
              <div className="flex justify-between text-muted-foreground">
                <span>Original Amount:</span>
                <span className="font-semibold line-through">₹{formatIndianNumber(originalAmountParam)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Discount ({discountPercentageParam}% OFF):</span>
                <span className="font-semibold">-₹{formatIndianNumber(discountAmountParam)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Discounted Amount:</span>
                <span className="font-semibold text-lg text-secondary-foreground">₹{formatIndianNumber(packageAmount)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-muted-foreground">
              <span>Package Amount:</span>
              <span className="font-semibold">₹{formatIndianNumber(packageAmount)}</span>
            </div>
          )}
          
          {/* Coupon Section - Only for workshops */}
          {type === 'workshop' && (
            <div className="border-t border-b py-4 space-y-3">
              <div className="text-sm font-semibold text-muted-foreground">Have a coupon code?</div>
              
              {!appliedCoupon ? (
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 px-4 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={couponLoading}
                  />
                  <button
                    onClick={validateCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-5 py-2 bg-primary text-primary-foreground rounded-md text-sm font-semibold hover:bg-primary/90 disabled:bg-muted disabled:cursor-not-allowed"
                  >
                    {couponLoading ? "Validating..." : "Apply"}
                  </button>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <div className="flex justify-between items-center">
                    <div className="text-sm">
                      <div className="font-semibold text-green-700">
                        Coupon &quot;{appliedCoupon.code}&quot; applied!
                      </div>
                      <div className="text-green-600">
                        {appliedCoupon.discountType === 'percentage' 
                          ? `${appliedCoupon.discountValue}% off` 
                          : `₹${appliedCoupon.discountValue} off`}
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-red-600 hover:text-red-800 text-sm underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Show discount if coupon is applied */}
          {appliedCoupon && discountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount ({appliedCoupon.code}):</span>
              <span className="font-semibold">-₹{formatIndianNumber(discountAmount)}</span>
            </div>
          )}
          {type !== 'workshop' && type !== 'course' && (
            <div className="flex justify-between text-muted-foreground">
              <span>Number of Credits:</span>
              <span className="font-semibold flex items-center">
                {formatIndianNumber(receivedCoins)}
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={20}
                  height={20}
                />
              </span>
            </div>
          )}
          <div className="flex justify-between text-gray-700">
            <span>GST:</span>
            <span className="font-semibold">₹{packageTax}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Payment Gateway Charge:</span>
            <span className="font-semibold">₹{paymentGatewayCharge}</span>
          </div>

          <div className="border-t border-border pt-4 flex justify-between text-secondary-foreground">
            <span className="font-bold text-lg">Total Paid:</span>
            <span className="font-bold text-lg">
              ₹{formatIndianNumber(finalAmount + Number(packageTax) + Number(paymentGatewayCharge))}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <button
            className="w-full bg-indigo-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-indigo-700 transition"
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
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span>Pay with PhonePe</span>
          </button>
          <button
            className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition"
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
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span>Pay with Razorpay</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;