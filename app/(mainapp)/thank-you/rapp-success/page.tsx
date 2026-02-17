"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircleIcon, ClipboardCopyIcon } from "@heroicons/react/outline";
import Link from "next/link";
import { toast } from "sonner";

const RappSuccessPage = () => {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");
    const title = searchParams.get("title");
    const email = searchParams.get("email");
    const rappId = searchParams.get("rappId");

    const [promptData, setPromptData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPrompt = async () => {
            if (!orderId || !rappId) {
                setLoading(false);
                return;
            }

            try {
                // Fetch prompt data from the order - secured with orderId
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getPrompt/${rappId}?orderId=${orderId}`,
                    { credentials: "include" }
                );
                if (res.ok) {
                    const data = await res.json();
                    setPromptData(data?.data);
                }
            } catch (error) {
                console.error("Failed to fetch prompt:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPrompt();
    }, [orderId, rappId]);

    const copyToClipboard = (text: string) => {
        const plainText = text?.replace(/[#*_`>-]/g, "")?.replace(/\n{2,}/g, "\n");
        navigator.clipboard
            .writeText(plainText)
            .then(() => toast.success("Copied to clipboard!"))
            .catch((error) => console.error("Failed to copy:", error));
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-2 pt-20">
            <div className="bg-card border border-border shadow-lg rounded-lg max-w-lg w-full p-4 text-center space-y-2 mb-8">
                {/* Success Icon */}
                <div className="flex justify-center">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircleIcon className="w-7 h-7 text-green-500" />
                    </div>
                </div>

                {/* Success Message */}
                <div className="space-y-1">
                    <h1 className="text-xl font-bold text-secondary-foreground">
                        Purchase Successful!
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Your prompt is ready to use.
                    </p>
                </div>

                {/* Prompt Details */}
                {title && (
                    <div className="bg-accent/50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">AI App</p>
                        <p className="font-semibold text-sm text-secondary-foreground">
                            {decodeURIComponent(title)}
                        </p>
                    </div>
                )}

                {/* Order ID */}
                {orderId && (
                    <p className="text-xs text-muted-foreground">
                        Order ID: <span className="font-mono">{orderId}</span>
                    </p>
                )}

                {/* Prompt Content */}
                {loading ? (
                    <div className="bg-accent/30 rounded-lg p-3 animate-pulse">
                        <div className="h-3 bg-accent rounded w-3/4 mx-auto mb-2"></div>
                        <div className="h-3 bg-accent rounded w-1/2 mx-auto"></div>
                    </div>
                ) : promptData ? (
                    <div className="bg-accent/30 rounded-lg p-3 text-left space-y-2">
                        {promptData.systemprompt && (
                            <div>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-muted-foreground uppercase">System Prompt</p>
                                    <button
                                        onClick={() => copyToClipboard(promptData.systemprompt)}
                                        className="text-primary hover:text-primary/80"
                                    >
                                        <ClipboardCopyIcon className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar">{promptData.systemprompt}</p>
                            </div>
                        )}
                        {promptData.prompt && (
                            <div>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-muted-foreground uppercase">User Prompt</p>
                                    <button
                                        onClick={() => copyToClipboard(promptData.prompt)}
                                        className="text-primary hover:text-primary/80"
                                    >
                                        <ClipboardCopyIcon className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar">{promptData.prompt}</p>
                            </div>
                        )}
                        {promptData.negativeprompt && (
                            <div>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-muted-foreground uppercase">Negative Prompt</p>
                                    <button
                                        onClick={() => copyToClipboard(promptData.negativeprompt)}
                                        className="text-primary hover:text-primary/80"
                                    >
                                        <ClipboardCopyIcon className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar">{promptData.negativeprompt}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-accent/30 rounded-lg p-3">
                        <p className="text-sm text-muted-foreground">
                            Prompt will be sent to your email. Check your inbox!
                        </p>
                    </div>
                )}

                {/* Email Confirmation */}
                {email && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2">
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Prompt details sent to{" "}
                            <span className="font-semibold">{decodeURIComponent(email)}</span>
                        </p>
                    </div>
                )}

                {/* Signup CTA */}
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-2 space-y-1">
                    <p className="font-medium text-sm text-secondary-foreground">
                        🎉 Get 25 Free Credits!
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Sign up to save your purchases and explore more AI apps.
                    </p>
                    <Link
                        href="/sign-up"
                        className="inline-block mt-1 px-4 py-1 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition"
                    >
                        Create Account
                    </Link>
                </div>

                {/* Navigation Links */}
                <div className="flex flex-row gap-2 justify-center pt-1">
                    <Link
                        href="/marketplace"
                        className="px-3 py-1 text-sm border border-border rounded-lg text-secondary-foreground hover:bg-accent transition"
                    >
                        Browse AI Apps
                    </Link>
                    <Link
                        href="/"
                        className="px-3 py-1 text-sm border border-border rounded-lg text-secondary-foreground hover:bg-accent transition"
                    >
                        Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RappSuccessPage;
