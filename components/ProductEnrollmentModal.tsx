"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/validators/zod";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import {
    formatGuestPrice,
    guestCurrencyForCountry,
} from "@/lib/utils/guestCurrency";
import { attributionPayload } from "@/lib/attribution";
import { setMetaAdvancedMatching } from "@/lib/analytics";

// List of common disposable/temporary email domains to block
const DISPOSABLE_EMAIL_DOMAINS = [
    'tempmail.com', 'temp-mail.org', 'guerrillamail.com', 'guerrillamail.org',
    'mailinator.com', 'maildrop.cc', 'throwaway.email', 'throwawaymail.com',
    '10minutemail.com', '10minmail.com', 'fakeinbox.com', 'trashmail.com',
    'yopmail.com', 'getnada.com', 'mohmal.com', 'discard.email', 'mailnesia.com',
    'tempail.com', 'tempr.email', 'dispostable.com', 'mintemail.com',
    'sharklasers.com', 'spam4.me', 'grr.la', 'guerrillamailblock.com',
    'pokemail.net', 'spamgourmet.com', 'mytrashmail.com', 'mailcatch.com',
    'fake-email.pp.ua', 'temp-mail.io', 'emailondeck.com', 'getairmail.com',
    'mailsac.com', 'moakt.com', 'tempmailo.com', 'burner.kiwi', 'mailnull.com',
    'spambox.us', 'tempsky.com', 'trashmailbox.net', 'jetable.org', 'incognitomail.com',
    // Additional domains
    'cameltok.com', 'tmail.ws', 'tmpmail.org', 'tmpmail.net', 'disposablemail.com',
    'mailnator.com', 'tempinbox.com', 'fakemail.net', 'fakemailgenerator.com',
    'guerrillamail.info', 'guerrillamail.biz', 'guerrillamail.de', 'spam.la',
    'boun.cr', 'mt2015.com', 'nwldx.com', 'mailforspam.com', 'spamfree24.org',
    'spamfree24.de', 'spamfree24.eu', 'spamfree24.info', 'spamfree24.net',
    'dropmail.me', 'harakirimail.com', 'mailexpire.com', 'anonbox.net',
    'anonymousemail.me', 'anonymbox.com', 'thankyou2010.com', 'dodgeit.com',
    'dodgemail.de', 'e4ward.com', 'proxymail.eu', 'rmqkr.net', 'drdrb.com',
    'disbox.org', 'disbox.net', 'mailnull.com', 'spamevader.com', 'spamherelots.com',
];

// Custom email validation that checks for disposable domains
const isValidEmail = (email: string): boolean => {
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) return false;
    return !DISPOSABLE_EMAIL_DOMAINS.some(blockedDomain =>
        domain === blockedDomain || domain.endsWith('.' + blockedDomain)
    );
};

// Zod validator for product enrollment
const ProductEnrollValidator = z.object({
    email: z.string()
        .email({ error: 'Invalid email address' })
        .refine(isValidEmail, { error: 'Please use a valid personal or work email. Temporary emails are not allowed.' }),
    phone: z.string().regex(/^\d{10}$/, { error: 'Phone number must be exactly 10 digits' }),
});

type TProductEnrollValidator = z.infer<typeof ProductEnrollValidator>;

interface ProductEnrollmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: {
        id: string;
        name: string;
        price: number;
        slug?: string;
        image?: string;
    };
    onSuccess?: (orderId: string) => void;
}

const ProductEnrollmentModal: React.FC<ProductEnrollmentModalProps> = ({
    isOpen,
    onClose,
    product,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    // Guests only reach this modal (logged-in users use the credits flow), so
    // localize the displayed price by location: India → INR, elsewhere → USD.
    // Display-only — the underlying order/payment amount is unchanged.
    const visitorCountry = useGuestCountry(true);
    const guestCurrency = guestCurrencyForCountry(visitorCountry);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<TProductEnrollValidator>({
        resolver: zodResolver(ProductEnrollValidator),
    });

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    const onSubmit = async (formData: TProductEnrollValidator) => {
        setLoading(true);

        const cleanPhone = formData.phone.replace(/\D/g, "");

        // Most buyers are guests — give Meta match keys for the rest of the session.
        setMetaAdvancedMatching(formData.email, cleanPhone ? `91${cleanPhone}` : undefined);
        const isFree = (product.price ?? 0) === 0;

        try {
            if (!isFree) {
                // For paid products: Call the enrollment API to just capture the lead
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-product-enrollment/${product.id}`, {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: "",
                        email: formData.email,
                        phone: cleanPhone,
                    }),
                });

                const data = await response.json();
                if (!data.success) {
                    const errorMsg = typeof data.error === 'string' ? data.error : data.message || "Failed to create enrollment";
                    toast.error(errorMsg);
                    throw new Error(errorMsg);
                }

                // Redirect to checkout page with generated enrollmentId
                const params = new URLSearchParams({
                    enrollmentId: data.enrollmentId,
                    productId: product.id,
                    productName: product.name ?? "Product",
                    productPrice: String(product.price ?? 0),
                    productImage: product.image || "",
                    productSlug: product.slug || "",
                    userName: "",
                    userEmail: formData.email,
                    userPhone: cleanPhone,
                });

                onClose();
                router.push(`/checkout/product?${params.toString()}`);
                setLoading(false);
                return;
            }

            // For free products: Bypass checkout, immediately create order
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-product-order/${product.id}`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: "",
                    email: formData.email,
                    phone: cleanPhone,
                    ...attributionPayload(),
                }),
            });

            const data = await response.json();

            if (!data.success) {
                const errorMsg = typeof data.error === 'string'
                    ? data.error
                    : data.message || "Failed to create order";
                toast.error(errorMsg);
                throw new Error(errorMsg);
            }

            // Free product - redirect to success page
            toast.success('Purchase successful! You will receive access via email.');
            const titleParam = encodeURIComponent(product.name || 'Product');
            const dtParam = data.dt ? `&dt=${encodeURIComponent(data.dt)}` : '';
            const nextUrl = `/thank-you/product-success?orderId=${data.order?.id}&productId=${product.id}&title=${titleParam}${formData.email ? `&email=${encodeURIComponent(formData.email)}` : ''}${dtParam}`;

            // Close modal before redirect
            onClose();

            // Small delay to show toast before redirect
            setTimeout(() => {
                window.location.href = nextUrl;
            }, 500);
            return;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Failed to process purchase";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {product.price === 0 ? "Get Free Product" : `Purchase Product`}
                    </DialogTitle>
                    <DialogDescription>
                        <div className="space-y-2 mt-2">
                            <p className="font-semibold">{product.name}</p>
                            {product.price > 0 && (
                                <p className="text-lg font-bold text-white">
                                    {formatGuestPrice(product.price, guestCurrency)}
                                </p>
                            )}
                            <p className="text-sm">
                                {product.price === 0
                                    ? "Enter your details to receive the product via email."
                                    : "Enter your details to proceed with payment."}
                            </p>
                        </div>
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            {...register("email")}
                            disabled={loading}
                        />
                        {errors.email && (
                            <p className="text-sm text-red-500">{errors.email.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="Enter 10-digit phone number"
                            {...register("phone")}
                            onInput={(e) => {
                                e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "");
                            }}
                            disabled={loading}
                            maxLength={10}
                        />
                        {errors.phone && (
                            <p className="text-sm text-red-500">{errors.phone.message}</p>
                        )}
                    </div>

                    <DialogFooter className="flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}
                            className="w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-auto"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : product.price === 0 ? (
                                "Get Product"
                            ) : (
                                "Proceed to Payment"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ProductEnrollmentModal;
