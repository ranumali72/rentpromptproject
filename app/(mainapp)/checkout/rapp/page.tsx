"use client";
import React from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { trackCheckoutStarted } from "@/lib/analytics";
import { attributionPayload } from "@/lib/attribution";

const RappCheckout = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { openModal } = useAuthModal();

    const rappId = searchParams.get("rappId");
    const rappName = searchParams.get("rappName");
    const rappPrice = searchParams.get("rappPrice");
    const rappImage = searchParams.get("rappImage");
    const rappSlug = searchParams.get("rappSlug");
    const userName = searchParams.get("userName");
    const userEmail = searchParams.get("userEmail");
    const userPhone = searchParams.get("userPhone");

    const finalAmount = parseInt(rappPrice || "0");

    // One InitiateCheckout per app per session, with the real price attached.
    React.useEffect(() => {
        if (!rappId) return;
        trackCheckoutStarted(`rapp:${rappId}`, {
            purchase_type: 'rapp',
            value: finalAmount,
            item_name: rappName ?? undefined,
            contentIds: [String(rappId)],
        });
    }, [rappId, finalAmount, rappName]);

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

    const displayRazorpay = async () => {
        try {
            await loadRazorpayScript();

            // Create rapp order first
            const orderRes = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-rapp-order/${rappId}`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: userName,
                        email: userEmail,
                        phone: userPhone,
                        ...attributionPayload(),
                    }),
                }
            );

            const orderData = await orderRes.json();

            if (!orderData.success) {
                toast.error(orderData.error || "Failed to create order");
                return;
            }

            // If free prompt, redirect to success page
            if (!orderData.paymentDetails?.requiresPayment) {
                toast.success("Prompt purchased successfully!");
                const titleParam = encodeURIComponent(rappName || 'AI App Prompt');
                const nextUrl = `/thank-you/rapp-success?orderId=${orderData.order?.id}&rappId=${rappId}&title=${titleParam}${userEmail ? `&email=${encodeURIComponent(userEmail)}` : ''}`;
                return router.push(nextUrl);
            }

            // Initialize Razorpay payment for paid prompt
            const orderId = orderData.order.id;
            const initRes = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-rapp-razorpay/${orderId}`,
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
                key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: String(amount),
                currency: currency || "INR",
                name: "RentPrompts",
                description: rappName || "AI App Prompt Purchase",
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
                            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-rapp-razorpay`,
                            {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(data),
                            }
                        );

                        const verifyData = await verifyRes.json();
                        toast.dismiss();

                        if (verifyRes.ok && verifyData.success) {
                            toast.success("Purchase successful!");
                            const qp = new URLSearchParams({ orderId: String(orderId) });
                            if (rappId) qp.set('rappId', String(rappId));
                            if (userEmail) qp.set('email', String(userEmail));
                            if (rappName) qp.set('title', rappName);
                            // amount is in paise (Razorpay) — pass rupees so the
                            // success page's Meta Purchase carries real value.
                            if (amount) qp.set('amount', String(Number(amount) / 100));
                            router.push(`/thank-you/rapp-success?${qp.toString()}`);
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

    return (
        <div className="min-h-screen flex items-center justify-center p-2 pt-16">
            <div className="bg-card border border-border shadow-lg rounded-lg max-w-md w-full p-4 space-y-4 mb-4">
                <h1 className="text-xl font-bold text-secondary-foreground text-center">
                    Prompt Checkout
                </h1>

                {/* Rapp Preview */}
                {rappImage && (
                    <div className="flex justify-center">
                        <div className="w-24 h-24 rounded-lg overflow-hidden border border-border">
                            <Image
                                src={rappImage}
                                alt={rappName || "AI App"}
                                width={96}
                                height={96}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                )}

                <div className="space-y-2 text-base">
                    <div className="flex justify-between text-secondary-foreground font-bold">
                        <span>Order Summary:</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground text-sm">
                        <span>AI App:</span>
                        <span className="font-semibold text-right max-w-[200px] truncate">{rappName}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground text-sm">
                        <span>Prompt Price:</span>
                        <span className="font-semibold">₹{formatIndianNumber(rappPrice || "0")}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between text-secondary-foreground">
                        <span className="font-bold">Total Amount:</span>
                        <span className="font-bold">
                            ₹{formatIndianNumber(finalAmount)}
                        </span>
                    </div>
                </div>

                <div className="space-y-3">
                    <button
                        className="w-full bg-blue-600 text-white py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition text-sm font-medium"
                        onClick={displayRazorpay}
                    >
                        <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/razorpay logo.png`}
                            alt="Razorpay"
                            width={20}
                            height={20}
                            className="w-5 h-5"
                        />
                        <span>Pay with Razorpay</span>
                    </button>
                </div>

                {/* Signup incentive message */}
                <div className="text-center space-y-1">
                    <p className="text-xs text-muted-foreground">
                        Already have an account?{" "}
                        <button
                          onClick={() => openModal("signin")}
                          className="text-primary hover:underline cursor-pointer border-0 bg-transparent p-0"
                        >
                            Login
                        </button>{" "}
                        to use credits.
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                        <span className="text-green-500 font-medium">Tip:</span> Sign up to get 10 free credits!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RappCheckout;
