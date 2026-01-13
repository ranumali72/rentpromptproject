"use client";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";

const CourseCheckout = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const packageId = searchParams.get("packageId");
  const packageName = searchParams.get("packageName");
  const packageAmount = searchParams.get("packageAmount");
  const userName = searchParams.get("userName");
  const userEmail = searchParams.get("userEmail");
  const userPhone = searchParams.get("userPhone");

  const baseAmount = parseInt(packageAmount || "0");
  const gatewayCharge = Math.round(baseAmount * 0.02); // 2% gateway charge
  const finalAmount = baseAmount + gatewayCharge;

  const formatIndianNumber = (number: number | string) => {
    const numStr = number.toString();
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

      // Create course order first
      const orderRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${packageId}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: userName,
            email: userEmail,
            phone: userPhone,
          }),
        }
      );

      const orderData = await orderRes.json();

      // Handle duplicate enrollment - user already purchased
      if (orderData.alreadyEnrolled) {
        toast.success(
          orderData.message || "You already purchased this course!"
        );
        const titleParam = encodeURIComponent(packageName || "Course");
        const nextUrl = `/thank-you/course-success?orderId=${
          orderData.order?.id
        }&title=${titleParam}${
          userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
        }&alreadySent=${orderData.pdfAlreadySent ? "true" : "false"}`;
        return router.push(nextUrl);
      }

      if (!orderData.success) {
        toast.error(orderData.error || "Failed to create order");
        return;
      }

      // If free course, redirect to success page
      if (orderData.isFree) {
        toast.success("Course enrolled successfully!");
        const coverUrl = encodeURIComponent("/img/workshop-default.png");
        const titleParam = encodeURIComponent(packageName || "Course");
        const nextUrl = `/thank-you/course-success?orderId=${
          orderData.order?.id
        }&title=${titleParam}&cover=${coverUrl}${
          userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
        }`;
        return router.push(nextUrl);
      }

      // Initialize Razorpay payment for paid course
      const orderId = orderData.order.id;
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
              router.push(`/thank-you/course-success?${qp.toString()}`);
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
      // Create course order first
      const orderRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${packageId}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: userName,
            email: userEmail,
            phone: userPhone,
          }),
        }
      );

      const orderData = await orderRes.json();

      // Handle duplicate enrollment - user already purchased
      if (orderData.alreadyEnrolled) {
        toast.success(
          orderData.message || "You already purchased this course!"
        );
        const titleParam = encodeURIComponent(packageName || "Course");
        const nextUrl = `/thank-you/course-success?orderId=${
          orderData.order?.id
        }&title=${titleParam}${
          userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
        }&alreadySent=${orderData.pdfAlreadySent ? "true" : "false"}`;
        return router.push(nextUrl);
      }

      if (!orderData.success) {
        toast.error(orderData.error || "Failed to create order");
        return;
      }

      // If free course, redirect to success page
      if (orderData.isFree) {
        toast.success("Course enrolled successfully!");
        const coverUrl = encodeURIComponent("/img/workshop-default.png");
        const titleParam = encodeURIComponent(packageName || "Course");
        const nextUrl = `/thank-you/course-success?orderId=${
          orderData.order?.id
        }&title=${titleParam}&cover=${coverUrl}${
          userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""
        }`;
        return router.push(nextUrl);
      }

      // Initialize PhonePe payment for paid course
      const orderId = orderData.order.id;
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
              <div className="flex justify-between text-muted-foreground">
                <span>Course Price:</span>
                <span className="font-semibold">
                  ₹{formatIndianNumber(baseAmount)}
                </span>
              </div>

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
      </main>

      <AcademyFooter />
    </div>
  );
};

export default CourseCheckout;
