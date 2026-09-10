"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircleIcon, DownloadIcon } from "@heroicons/react/outline";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";

const ProductSuccessPage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { openModal } = useAuthModal();
    const { user } = useUser();
    const orderId = searchParams.get("orderId");
    const title = searchParams.get("title");
    const email = searchParams.get("email");
    const productId = searchParams.get("productId");
    const amount = searchParams.get("amount");
    const dt = searchParams.get("dt");

    const [downloading, setDownloading] = useState(false);

    // Purchase pixel, backend-gated — see lib/purchaseTracking.ts.
    const trackedRef = useRef(false);
    useEffect(() => {
        if (trackedRef.current || !orderId) return;
        trackedRef.current = true;
        trackVerifiedPurchase("product", orderId);
    }, [orderId]);

    const handleDownload = async () => {
        if (!orderId || !productId || downloading) {
            if (!downloading) toast.error("Download information not available");
            return;
        }

        setDownloading(true);
        try {
            const dtParam = dt ? `?dt=${encodeURIComponent(dt)}` : '';
            const downloadUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/download-guest-product/${orderId}/${productId}${dtParam}`;

            const response = await fetch(downloadUrl, { credentials: "include" });

            if (!response.ok) {
                let message = "Failed to download. Please try the email link.";
                try {
                    const err = await response.json();
                    message = err?.error || message;
                } catch {
                    /* non-JSON error body — keep the generic message */
                }
                toast.error(message);
                return;
            }

            const blob = await response.blob();
            const disposition = response.headers.get("Content-Disposition") || "";
            const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
            const filename = filenameMatch?.[1] || "download";

            const objectUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(objectUrl);
        } catch (error) {
            console.error("Download error:", error);
            toast.error("Failed to download. Please try the email link.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-2 pt-8">
            <div className="bg-card border border-border shadow-lg rounded-lg max-w-md w-full p-5 text-center space-y-3 mt-4">
                {/* Success Icon */}
                <div className="flex justify-center">
                    <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircleIcon className="w-8 h-8 text-green-500" />
                    </div>
                </div>

                {/* Success Message */}
                <div className="space-y-1">
                    <h1 className="text-xl font-bold text-secondary-foreground">
                        Purchase Successful!
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Thank you for your purchase.
                    </p>
                </div>

                {/* Product Details */}
                {title && (
                    <div className="bg-accent/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground">Product</p>
                        <p className="font-semibold text-sm text-secondary-foreground">
                            {decodeURIComponent(title)}
                        </p>
                    </div>
                )}

                {/* Download Button */}
                {orderId && productId && (
                    <button
                        onClick={handleDownload}
                        disabled={downloading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 transition disabled:opacity-50"
                    >
                        {downloading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <DownloadIcon className="w-4 h-4" />
                        )}
                        {downloading ? "Downloading..." : "Download Your Product"}
                    </button>
                )}

                {/* Order ID - shown below download button */}
                {orderId && (
                    <p className="text-xs text-muted-foreground">
                        Order ID: <span className="font-mono">{orderId}</span>
                    </p>
                )}

                {/* Email Confirmation */}
                {email && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2.5">
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Email with download link sent to{" "}
                            <span className="font-semibold">{decodeURIComponent(email)}</span>
                        </p>
                    </div>
                )}

                {/* Signup CTA or View Purchases */}
                {!user ? (
                    <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-3 space-y-1">
                        <p className="font-medium text-sm text-secondary-foreground">
                            🎉 Get 10 Free Credits!
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Sign up to access your purchases anytime.
                        </p>
                        <button
                            onClick={() => openModal("signup", () => router.push("/purchases"))}
                            className="inline-block mt-1 px-5 py-1.5 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition border-0 cursor-pointer"
                        >
                            Create Account
                        </button>
                    </div>
                ) : (
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 space-y-2">
                        <p className="text-xs text-muted-foreground">
                            This purchase is saved to your account.
                        </p>
                        <Link
                            href="/purchases"
                            className="inline-flex items-center justify-center px-4 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition"
                        >
                            View in My Purchases
                        </Link>
                    </div>
                )}

                {/* Navigation Links */}
                <div className="flex flex-row gap-2 justify-center pt-2">
                    <Link
                        href="/marketplace?displayProducts=true"
                        className="px-4 py-1.5 text-sm border border-border rounded-lg text-secondary-foreground hover:bg-accent transition"
                    >
                        Browse Products
                    </Link>
                    <Link
                        href="/"
                        className="px-4 py-1.5 text-sm border border-border rounded-lg text-secondary-foreground hover:bg-accent transition"
                    >
                        Home
                    </Link>
                </div>

                {/* Support Link */}
                <p className="text-xs text-muted-foreground pt-1">
                    Facing an issue with your order?{" "}
                    <Link href="/contact-us" className="text-primary hover:underline font-medium">
                        Contact Support
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ProductSuccessPage;

