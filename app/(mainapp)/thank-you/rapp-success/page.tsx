"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { jsPDF } from "jspdf";
import { CheckCircleIcon, ClipboardCopyIcon, DownloadIcon } from "@heroicons/react/outline";
import Link from "next/link";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { track } from "@/lib/analytics";

const RappSuccessPage = () => {
    const searchParams = useSearchParams();
    const { openModal } = useAuthModal();
    const orderId = searchParams.get("orderId");
    const title = searchParams.get("title");
    const email = searchParams.get("email");
    const rappId = searchParams.get("rappId");
    const amount = searchParams.get("amount");

    const [promptData, setPromptData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Client-side Purchase conversion → Meta Pixel + GA4, deduped against the
    // server CAPI via eventId=orderId. Fire the generic PAYMENT_SUCCESS (not the
    // server's PRODUCT_PURCHASED) to avoid double-counting in PostHog/GA.
    const trackedRef = useRef(false);
    useEffect(() => {
        if (trackedRef.current || !orderId) return;
        trackedRef.current = true;
        const value = amount ? Number(amount) : undefined;
        track(
            "PAYMENT_SUCCESS",
            {
                currency: "INR",
                value,
                revenue: value,
                purchase_type: "rapp",
                item_name: title ? decodeURIComponent(title) : undefined,
                rapp_id: rappId || undefined,
                order_id: orderId,
            },
            { eventId: orderId },
        );
    }, [orderId, title, rappId, amount]);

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

    const downloadAsPDF = () => {
        if (!promptData) return;

        const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

        // jsPDF built-in fonts only support Latin-1.
        // Map unicode symbols to safe equivalents; keep bullets as '- '
        const toSafeText = (text: string): string => {
            if (!text) return "";
            return text
                .normalize("NFD")                         // decompose accented chars
                .replace(/[\u0300-\u036f]/g, "")          // strip combining diacritics
                .replace(/[\u2018\u2019]/g, "'")          // smart single quotes
                .replace(/[\u201C\u201D]/g, '"')          // smart double quotes
                .replace(/\u2013/g, "-")                  // en-dash
                .replace(/\u2014/g, "--")                 // em-dash
                .replace(/\u2026/g, "...")                // ellipsis
                // Common bullet/list unicode chars -> '- '
                .replace(/[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25BA]/g, "- ")
                // remaining non-Latin-1: replace whole words with '-' so lines still read as bullets
                .replace(/[^\x00-\xFF]+/g, "-");
        };

        const PAGE_W = 210;
        const PAGE_H = 297;
        const MARGIN = 20;
        const CONTENT_W = PAGE_W - MARGIN * 2;
        let y = MARGIN;

        const LINE_H = 6;

        // ── helpers ──────────────────────────────────────────────────
        const ensureSpace = (needed: number) => {
            if (y + needed > PAGE_H - MARGIN) {
                doc.addPage();
                y = MARGIN;
            }
        };

        const drawWrappedText = (
            text: string,
            x: number,
            fontSize: number,
            fontStyle: "normal" | "bold" = "normal",
            color: [number, number, number] = [30, 30, 30],
            lineH = LINE_H,
            maxWidth = CONTENT_W,
        ) => {
            doc.setFont("helvetica", fontStyle);
            doc.setFontSize(fontSize);
            doc.setTextColor(...color);
            const lines: string[] = doc.splitTextToSize(text, maxWidth);
            for (const line of lines) {
                ensureSpace(lineH + 2);
                doc.text(line, x, y);
                y += lineH;
            }
        };

        const drawHRule = (grayVal = 210) => {
            ensureSpace(7);
            doc.setDrawColor(grayVal, grayVal, grayVal);
            doc.setLineWidth(0.3);
            doc.line(MARGIN, y, PAGE_W - MARGIN, y);
            y += 6;
        };

        const drawSection = (label: string, content: string) => {
            if (!content?.trim()) return;
            ensureSpace(16);

            // Tinted section header pill
            doc.setFillColor(237, 237, 255);
            doc.roundedRect(MARGIN, y - 4, CONTENT_W, 10, 2, 2, "F");
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8.5);
            doc.setTextColor(80, 80, 180);
            doc.text(label, MARGIN + 4, y + 3);
            y += 10;

            // Body: strip markdown, convert list markers, sanitize for Latin-1
            const clean = toSafeText(
                content
                    .replace(/[#*_`>]/g, "")
                    // Convert any line starting with unicode bullets or '-'/'*'/'•' to '- '
                    .replace(/^[\u2022\u2023\u25E6\u2043*\-]\s*/gm, "- ")
                    .replace(/^\d+\.\s+/gm, (m) => m)   // keep numbered lists as-is
                    .replace(/\n{3,}/g, "\n\n")
                    .trim()
            );

            drawWrappedText(clean, MARGIN, 10, "normal", [30, 30, 30]);
            y += 6;
        };

        // ── HEADER ────────────────────────────────────────────────────
        doc.setFillColor(99, 102, 241); // indigo
        doc.rect(0, 0, PAGE_W, 18, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor(255, 255, 255);
        doc.text("RentPrompts", MARGIN, 12);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(220, 220, 255);
        doc.text("AI Prompt Purchase Receipt", PAGE_W - MARGIN, 12, { align: "right" });

        y = 26;

        // App name
        drawWrappedText(
            toSafeText(decodeURIComponent(title || "Purchased AI App")),
            MARGIN, 18, "bold", [20, 20, 20], 9
        );
        y += 3;

        // Order meta row
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(110, 110, 110);
        doc.text(`Order ID: ${toSafeText(orderId || "N/A")}`, MARGIN, y);
        doc.text(
            `Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`,
            PAGE_W - MARGIN, y, { align: "right" }
        );
        y += 8;

        drawHRule();

        // ── PROMPT SECTIONS ───────────────────────────────────────────
        const sections = [
            { label: "SYSTEM PROMPT", content: promptData.systemprompt },
            { label: "USER PROMPT", content: promptData.prompt },
            { label: "NEGATIVE PROMPT", content: promptData.negativeprompt },
        ];

        const hasSections = sections.some(s => s.content?.trim());
        if (hasSections) {
            sections.forEach(s => drawSection(s.label, s.content));
        } else {
            drawWrappedText(
                "No prompt content available for this AI App.",
                MARGIN, 11, "normal", [150, 150, 150]
            );
        }

        // ── PER-PAGE FOOTER ───────────────────────────────────────────
        const totalPages: number = (doc as any).internal.getNumberOfPages();
        for (let p = 1; p <= totalPages; p++) {
            doc.setPage(p);
            doc.setFillColor(245, 245, 255);
            doc.rect(0, PAGE_H - 12, PAGE_W, 12, "F");
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(
                "This document contains your purchased prompt from RentPrompts.com",
                MARGIN, PAGE_H - 5
            );
            doc.text(`Page ${p} / ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 5, { align: "right" });
        }

        doc.save(`Prompt_${orderId || "Order"}.pdf`);
        toast.success("PDF Downloaded!");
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
                    <div className="bg-accent/30 rounded-lg p-3 text-left space-y-4">
                        <div className="flex justify-between items-center bg-primary/10 p-2 rounded-md">
                            <span className="text-xs font-semibold text-primary">Full Prompt Access</span>
                            <button
                                onClick={downloadAsPDF}
                                className="flex items-center gap-1 text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90 transition"
                            >
                                <DownloadIcon className="w-3 h-3" />
                                Download PDF
                            </button>
                        </div>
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
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar bg-card/50 p-2 rounded mt-1 border border-border/50">{promptData.systemprompt}</p>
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
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar bg-card/50 p-2 rounded mt-1 border border-border/50">{promptData.prompt}</p>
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
                                <p className="text-sm text-secondary-foreground whitespace-pre-wrap max-h-[5lh] overflow-y-auto no-scrollbar bg-card/50 p-2 rounded mt-1 border border-border/50">{promptData.negativeprompt}</p>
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
                        🎉 Get 10 Free Credits!
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Sign up to save your purchases and explore more AI apps.
                    </p>
                    <button
                        onClick={() => openModal("signup")}
                        className="inline-block mt-1 px-4 py-1 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition border-0 cursor-pointer"
                    >
                        Create Account
                    </button>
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
