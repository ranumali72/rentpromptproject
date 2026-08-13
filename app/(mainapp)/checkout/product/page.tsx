"use client";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { trackCheckoutStarted } from "@/lib/analytics";
import { attributionPayload } from "@/lib/attribution";
import PaymentVerifyingOverlay from "@/components/PaymentVerifyingOverlay";

const ProductCheckout = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { openModal } = useAuthModal();

    const productId = searchParams.get("productId");
    const productName = searchParams.get("productName");
    const productPrice = searchParams.get("productPrice");
    const productImage = searchParams.get("productImage");
    const productSlug = searchParams.get("productSlug");
    const userName = searchParams.get("userName");
    const userEmail = searchParams.get("userEmail");
    const userPhone = searchParams.get("userPhone");
    const enrollmentIdParam = searchParams.get("enrollmentId");
    const orderIdParam = searchParams.get("orderId");

    const [loading, setLoading] = useState(false);
    // Separate from `loading` (which only disables the Razorpay button): this
    // drives a full-page overlay for the window between "payment captured" and
    // "redirected to the success page" — verification does a signature check,
    // a live Razorpay status call, and several DB writes server-side, so it can
    // take a couple of seconds. Without this the user is just staring at an
    // unchanged checkout card with no indication anything is happening.
    const [verifying, setVerifying] = useState(false);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(orderIdParam);

    const finalAmount = parseFloat(productPrice || "0");

    // One InitiateCheckout per product per session, with real price + content id.
    React.useEffect(() => {
        if (!productId) return;
        trackCheckoutStarted(`product:${productId}`, {
            purchase_type: 'product',
            value: finalAmount,
            item_name: productName ?? undefined,
            contentIds: [String(productId)],
        });
    }, [productId, finalAmount, productName]);

    // Preload the Razorpay SDK on mount so the modal doesn't wait on it later.
    React.useEffect(() => {
        loadRazorpayScript();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Fallback for when the Razorpay `handler` never fires (e.g. mobile UPI app-switch kills the tab's JS) — reconcile against order status instead of leaving the user stuck.
    React.useEffect(() => {
        if (!currentOrderId) return;

        let cancelled = false;
        let pollTimer: ReturnType<typeof setTimeout> | null = null;

        const redirectToSuccess = () => {
            const qp = new URLSearchParams({ orderId: String(currentOrderId) });
            if (productId) qp.set('productId', String(productId));
            if (userEmail) qp.set('email', String(userEmail));
            if (productName) qp.set('title', productName);
            if (finalAmount) qp.set('amount', String(finalAmount));
            router.push(`/thank-you/product-success?${qp.toString()}`);
        };

        const poll = async (attemptsLeft: number) => {
            if (cancelled) return;
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/product-order-status/${currentOrderId}`
                );
                const data = await res.json();
                // Re-check: `cancelled` may have flipped true while the fetch was in flight.
                if (cancelled) return;
                if (data?.paid) {
                    cancelled = true;
                    setVerifying(true);
                    toast.success("Purchase successful!");
                    redirectToSuccess();
                    return;
                }
            } catch {
                // A network hiccup right after an app-switch is expected — just retry.
            }
            if (attemptsLeft > 1 && !cancelled) {
                pollTimer = setTimeout(() => poll(attemptsLeft - 1), 2500);
            }
        };

        poll(4);

        const onForeground = () => {
            if (document.visibilityState === "visible") poll(4);
        };
        document.addEventListener("visibilitychange", onForeground);
        window.addEventListener("pageshow", onForeground);

        return () => {
            cancelled = true;
            if (pollTimer) clearTimeout(pollTimer);
            document.removeEventListener("visibilitychange", onForeground);
            window.removeEventListener("pageshow", onForeground);
        };
    }, [currentOrderId, productId, userEmail, productName, finalAmount, router]);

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
            if ((window as any).Razorpay) {
                resolve(true);
                return;
            }
            const existing = document.querySelector<HTMLScriptElement>(
                'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
            );
            if (existing) {
                existing.addEventListener("load", () => resolve(true));
                existing.addEventListener("error", () => resolve(false));
                return;
            }
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const displayRazorpay = async () => {
        if (loading) return; // guard against double-click / double-tap re-entrancy
        setLoading(true);

        try {
            await loadRazorpayScript();

            let orderId = currentOrderId;
            // Set when create-product-order already created the Razorpay intent
            // inline — skips the separate init-product-razorpay round trip below.
            let initData: any = null;

            if (!orderId) {
                // Create product order when user clicks "Pay with Razorpay"
                const orderRes = await fetch(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-product-order/${productId}`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            name: userName,
                            email: userEmail,
                            phone: userPhone,
                            enrollmentId: enrollmentIdParam,
                            // Which ad/campaign brought this buyer — see lib/attribution.ts.
                            ...attributionPayload(),
                        }),
                    }
                );

                const orderData = await orderRes.json();

                if (!orderData.success) {
                    toast.error(orderData.error || "Failed to create order");
                    setLoading(false);
                    return;
                }

                // If free product, redirect to success page
                if (!orderData.paymentDetails?.requiresPayment) {
                    toast.success("Product purchased successfully!");
                    const titleParam = encodeURIComponent(productName || 'Product');
                    const dtParam = orderData.dt ? `&dt=${encodeURIComponent(orderData.dt)}` : '';
                    const nextUrl = `/thank-you/product-success?orderId=${orderData.order?.id}&productId=${productId}&title=${titleParam}${userEmail ? `&email=${encodeURIComponent(userEmail)}` : ''}${dtParam}`;
                    return router.push(nextUrl);
                }

                orderId = orderData.order.id;
                setCurrentOrderId(orderId);

                // Persist the order id in the URL so a page reload, or a retry
                // after the Razorpay popup is dismissed, reuses this same order
                // instead of creating a new one.
                const nextParams = new URLSearchParams(searchParams.toString());
                nextParams.set("orderId", orderId as string);
                router.replace(`/checkout/product?${nextParams.toString()}`);

                if (orderData.razorpay) {
                    initData = { success: true, ...orderData.razorpay };
                }
            }

            // Retry path (existing orderId), or the inline creation above didn't
            // return razorpay data — fall back to the standalone endpoint.
            if (!initData) {
                const initRes = await fetch(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-product-razorpay/${orderId}`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                    }
                );

                initData = await initRes.json();

                if (!initRes.ok || !initData.success) {
                    toast.error("Failed to initialize payment");
                    setLoading(false);
                    return;
                }
            }

            const { razorpayOrderId, amount, currency, keyId } = initData;

            const options = {
                key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: String(amount),
                currency: currency || "INR",
                name: "RentPrompts",
                description: productName || "Product Purchase",
                order_id: razorpayOrderId,
                prefill: {
                    name: userName,
                    email: userEmail,
                    contact: userPhone,
                },
                modal: {
                    // Popup closed without paying — re-enable the button so a retry
                    // reuses this same order (via currentOrderId) instead of
                    // creating a duplicate.
                    ondismiss: () => {
                        setLoading(false);
                    },
                },
                handler: async function (response: any) {
                    setVerifying(true);
                    try {
                        const data = {
                            orderId,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        };
                        // No toast.loading here — the full-page "Verifying your
                        // payment..." overlay (driven by `verifying`) already covers
                        // this wait, so a second stacked toast was redundant.
                        const verifyRes = await fetch(
                            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-product-razorpay`,
                            {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(data),
                            }
                        );

                        const verifyData = await verifyRes.json();

                        if (verifyRes.ok && verifyData.success) {
                            toast.success("Purchase successful!");
                            const qp = new URLSearchParams({ orderId: String(orderId) });
                            if (productId) qp.set('productId', String(productId));
                            if (userEmail) qp.set('email', String(userEmail));
                            if (productName) qp.set('title', productName);
                            // amount is in paise (Razorpay) — pass rupees so the
                            // success page's Meta Purchase carries real value.
                            if (amount) qp.set('amount', String(Number(amount) / 100));
                            if (verifyData.dt) qp.set('dt', String(verifyData.dt));
                            router.push(`/thank-you/product-success?${qp.toString()}`);
                            // Deliberately leave `verifying` true — the overlay stays up
                            // until this page unmounts on navigation, instead of
                            // flashing back to the checkout card for one frame first.
                        } else {
                            toast.error("Payment verification failed");
                            setLoading(false);
                            setVerifying(false);
                        }
                    } catch (error) {
                        toast.dismiss();
                        toast.error("Payment verification failed");
                        setLoading(false);
                        setVerifying(false);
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
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            {verifying && <PaymentVerifyingOverlay />}
            <div className="bg-card border border-border shadow-lg rounded-lg max-w-md w-full p-6 space-y-6">
                <h1 className="text-2xl font-bold text-secondary-foreground text-center">
                    Product Checkout
                </h1>

                {/* Product Preview */}
                {productImage && (
                    <div className="flex justify-center">
                        <div className="w-32 h-32 rounded-lg overflow-hidden border border-border">
                            <Image
                                src={productImage}
                                alt={productName || "Product"}
                                width={128}
                                height={128}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                )}

                <div className="space-y-4 text-lg">
                    <div className="flex justify-between text-secondary-foreground font-bold">
                        <span>Order Summary:</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                        <span>Product Name:</span>
                        <span className="font-semibold">{productName}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                        <span>Amount:</span>
                        <span className="font-semibold">₹{formatIndianNumber(productPrice || "0")}</span>
                    </div>

                    <div className="border-t border-border pt-4 flex justify-between text-secondary-foreground">
                        <span className="font-bold text-lg">Total Amount:</span>
                        <span className="font-bold text-lg">
                            ₹{formatIndianNumber(finalAmount)}
                        </span>
                    </div>
                </div>

                <div className="space-y-4">
                    <button
                        className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={displayRazorpay}
                        disabled={loading}
                    >
                        <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/razorpay logo.png`}
                            alt="Razorpay"
                            width={24}
                            height={24}
                            className="w-6 h-6"
                        />
                        <span>{loading ? "Processing..." : "Pay with Razorpay"}</span>
                    </button>
                </div>

                {/* Signup incentive message */}
                <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <button
                          onClick={() => openModal("signin")}
                          className="text-primary hover:underline cursor-pointer border-0 bg-transparent p-0"
                        >
                            Login
                        </button>{" "}
                        to use your credits instead.
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                        <span className="text-green-500 font-medium">Tip:</span> Sign up to get 10 free credits!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ProductCheckout;
