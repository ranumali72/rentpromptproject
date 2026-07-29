"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import { track } from "@/lib/analytics";

const CourseCheckout = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  useEffect(() => { track('CHECKOUT_STARTED', { purchase_type: 'course' }) }, []);
  const [isChecking, setIsChecking] = useState(true);
  const [existingOrderId, setExistingOrderId] = useState<string | null>(null); // Store order ID
  const [paymentDetails, setPaymentDetails] = useState<any>(null); // Store payment details from backend
  const hasChecked = useRef(false); // Prevent duplicate API calls

  const packageId = searchParams.get("packageId");
  const packageName = searchParams.get("packageName");
  const packageAmount = searchParams.get("packageAmount");
  const userName = searchParams.get("userName");
  const userEmail = searchParams.get("userEmail");
  const userPhone = searchParams.get("userPhone");
  
  // Coupon params (fallback if backend doesn't return payment details)
  const couponCode = searchParams.get("couponCode");
  const originalAmount = searchParams.get("originalAmount");
  const discountAmount = searchParams.get("discountAmount");

  // Use payment details from backend if available, otherwise use URL params.
  // Once the backend has responded, it is the single source of truth — URL
  // params are only a pre-response placeholder (they may carry a coupon the
  // backend has since rejected, e.g. an expired one).
  // baseAmount should be the FINAL price after discount (what user will pay)
  const baseAmount = paymentDetails
    ? (paymentDetails.amount ?? 0)
    : parseInt(packageAmount || "0");
  const originalPrice = paymentDetails
    ? (paymentDetails.originalAmount ?? null)
    : (originalAmount ? parseInt(originalAmount) : null);
  const discount = paymentDetails
    ? (paymentDetails.discountAmount ?? 0)
    : (discountAmount ? parseInt(discountAmount) : 0);
  const appliedCoupon = paymentDetails
    ? (paymentDetails.couponApplied ?? null)
    : (couponCode ? { code: couponCode } : null);
  const gatewayCharge = Math.round(baseAmount * 0.02); // 2% gateway charge on DISCOUNTED price
  const finalAmount = baseAmount + gatewayCharge;
  
  // console.log('💵 Checkout Calculations:', {
  //   paymentDetails,
  //   baseAmount,
  //   originalPrice,
  //   discount,
  //   appliedCoupon,
  //   gatewayCharge,
  //   finalAmount
  // });

  // Check for duplicate purchase on page load
  useEffect(() => {
    const checkDuplicatePurchase = async () => {
      if (!packageId || !userEmail) {
        setIsChecking(false);
        return;
      }

      // Prevent duplicate API calls (React StrictMode calls useEffect twice)
      if (hasChecked.current) {
        return;
      }
      hasChecked.current = true;

      try {
        const createOrder = (withCoupon: boolean) =>
          fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/create-course-order/${packageId}`,
            {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: userName,
                email: userEmail,
                phone: userPhone,
                couponCode: withCoupon ? couponCode || undefined : undefined,
              }),
            }
          );

        let response = await createOrder(true);
        let data = await response.json();

        // If the coupon was rejected (e.g. it expired between preview and
        // checkout), tell the user why and retry once at full price so they
        // can still complete the purchase.
        if (!response.ok && !data.success && couponCode) {
          toast.error(
            (data.message || "This coupon is no longer valid.") +
              " Continuing without the discount."
          );
          response = await createOrder(false);
          data = await response.json();
        }

        // If user already enrolled, redirect based on whether course has materials
        if (data.alreadyEnrolled) {
          toast.success(data.message || "You already purchased this course!");

          // If course has no materials, redirect to coming-soon page
          if (!data.hasMaterials) {
            const titleParam = encodeURIComponent(packageName || "Course");
            const nextUrl = `/thank-you/coming-soon?title=${titleParam}${
              userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
            }`;
            router.push(nextUrl);
            return;
          }

          const titleParam = encodeURIComponent(packageName || "Course");
          const dtParam = data.downloadToken
            ? `&dt=${encodeURIComponent(data.downloadToken)}`
            : "";
          const nextUrl = `/thank-you/course-success?orderId=${
            data.order?.id
          }&title=${titleParam}${
            userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
          }&alreadySent=${data.pdfAlreadySent ? "true" : "false"}${dtParam}`;
          router.push(nextUrl);
          return;
        }

        // If free course was successfully enrolled (order created), redirect to success page
        if (
          data.success &&
          data.order &&
          data.paymentDetails &&
          !data.paymentDetails.requiresPayment
        ) {
          toast.success(data.message || "Successfully enrolled in course!");
          const titleParam = encodeURIComponent(packageName || "Course");
          // Free / 100%-discount fulfilment returns a signed token so guest
          // buyers get the on-page download restored.
          const dtParam = data.downloadToken
            ? `&dt=${encodeURIComponent(data.downloadToken)}`
            : "";
          const nextUrl = `/thank-you/course-success?orderId=${
            data.order.id
          }&title=${titleParam}${
            userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
          }&alreadySent=false${dtParam}`;
          router.push(nextUrl);
          return;
        }

        // Paid course - store order ID and payment details for payment handlers
        if (
          data.success &&
          data.order &&
          data.paymentDetails?.requiresPayment
        ) {
          
          setExistingOrderId(data.order.id);
          setPaymentDetails(data.paymentDetails); // Store payment details from backend
        }

        // Not a duplicate and requires payment, show checkout page
        setIsChecking(false);
      } catch (error) {
        console.error("Error checking duplicate purchase:", error);
        // On error, show checkout page anyway
        setIsChecking(false);
      }
    };

    checkDuplicatePurchase();
  }, [packageId, userEmail, userName, userPhone, packageName, router]);

  const formatIndianNumber = (number: number | string) => {
    // Round to 2 decimal places first to avoid floating point precision issues
    const rounded = typeof number === 'number' ? parseFloat(number.toFixed(2)) : parseFloat(parseFloat(number).toFixed(2));
    const numStr = rounded.toString();
    const parts = numStr.split(".");
    let wholePart = parts[0];
    const decimalPart = parts[1] || "";

    let lastThree = wholePart.slice(-3);
    let otherDigits = wholePart.slice(0, -3);
    if (otherDigits !== "") {
      lastThree = "," + lastThree;
    }
    const formatted =
      otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;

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
      await loadRazorpayScript();

      // Use existing order ID (already created in useEffect)
      if (!existingOrderId) {
        toast.error("Order not found. Please try again.");
        return;
      }

      const orderId = existingOrderId;

      // Initialize Razorpay payment for paid course
      const initRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-razorpay/${orderId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      const initData = await initRes.json();

      if (!initRes.ok || !initData.success) {
        toast.error("Failed to initialize payment");
        return;
      }

      const { razorpayOrderId, amount, currency, keyId } = initData;

      const options = {
        key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: String(amount),
        currency: currency || "INR",
        name: "RentPrompts Academy",
        description: packageName || "Course Enrollment",
        order_id: razorpayOrderId,
        prefill: {
          name: userName,
          email: userEmail,
          contact: userPhone,
        },
        handler: async function (response: any) {
          try {
            const data = {
              orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            };
            toast.loading("Verifying Your Payment...");
            const verifyRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-course-razorpay`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
              }
            );

            const verifyData = await verifyRes.json();
            toast.dismiss();

            if (verifyRes.ok && verifyData.success) {
              toast.success("Enrollment successful!");
              const qp = new URLSearchParams({ orderId: String(orderId) });
              if (userEmail) qp.set("email", String(userEmail));
              // Thread the signed download token so guest (no-session) buyers can
              // fetch the on-page download; registered users rely on the session.
              if (verifyData.downloadToken)
                qp.set("dt", String(verifyData.downloadToken));
              router.replace(`/thank-you/course-success?${qp.toString()}`);
            } else {
              toast.error("Payment verification failed");
            }
          } catch (error) {
            toast.dismiss();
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

  const handlePhonePe = async ({
    pricePackageId,
    totalCoins,
  }: {
    pricePackageId: string | null;
    totalCoins: string;
  }) => {
    try {
      // Use existing order ID (already created in useEffect)
      if (!existingOrderId) {
        toast.error("Order not found. Please try again.");
        return;
      }

      const orderId = existingOrderId;

      // Initialize PhonePe payment for paid course
      const initRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-phonepe/${orderId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      const initBody = await initRes.json();

      if (initBody.success && initBody.paymentUrl) {
        return router.push(initBody.paymentUrl);
      }

      toast.error("Payment URL not found");
    } catch (error) {
      console.error("PhonePe error:", error);
      toast.error("Failed to initialize payment");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AcademyNavbar />

      <main className="pt-32 md:pt-40 pb-16 px-4 sm:px-6 lg:px-8">
        {isChecking ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-card border border-border shadow-lg rounded-lg p-12 space-y-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                <svg
                  className="w-12 h-12 animate-spin text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <h2 className="text-xl font-semibold text-secondary-foreground">
                  Verifying your enrollment...
                </h2>
                <p className="text-muted-foreground text-center">
                  Please wait while we check your course access
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="bg-card border border-border shadow-lg rounded-lg p-6 space-y-6">
              <h1 className="text-2xl font-bold text-secondary-foreground text-center">
                Course Checkout
              </h1>

              <div className="space-y-4 text-lg">
                <div className="flex justify-between text-secondary-foreground font-bold">
                  <span>Order Summary:</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Course Name:</span>
                  <span className="font-semibold">{packageName}</span>
                </div>
                
                {/* Show original price if coupon applied */}
                {appliedCoupon && originalPrice ? (
                  <>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Original Price:</span>
                      <span className="font-semibold line-through">
                        ₹{formatIndianNumber(originalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedCoupon.code}):</span>
                      <span className="font-semibold">
                        -₹{formatIndianNumber(discount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Discounted Price:</span>
                      <span className="font-semibold text-green-600">
                        ₹{formatIndianNumber(baseAmount)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Course Price:</span>
                    <span className="font-semibold">
                      ₹{formatIndianNumber(baseAmount)}
                    </span>
                  </div>
                )}

                {baseAmount > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Payment Gateway Charge (2%):</span>
                    <span className="font-semibold">
                      ₹{formatIndianNumber(gatewayCharge)}
                    </span>
                  </div>
                )}

                <div className="border-t border-border pt-4 flex justify-between text-secondary-foreground">
                  <span className="font-bold text-lg">Total Amount:</span>
                  <span className="font-bold text-lg">
                    ₹{formatIndianNumber(finalAmount)}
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
        )}
      </main>

      <AcademyFooter />
    </div>
  );
};

export default CourseCheckout;
