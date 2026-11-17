"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Tag, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/validators/zod";
import { attributionPayload } from "@/lib/attribution";

// Zod validator for course enrollment
const CourseEnrollValidator = z.object({
  name: z.string().min(2, { error: "Name must be at least 2 characters" }),
  email: z.string().email({ error: "Invalid email address" }),
  phone: z
    .string()
    .regex(/^\d{10}$/, { error: "Phone number must be exactly 10 digits" }),
});

type TCourseEnrollValidator = z.infer<typeof CourseEnrollValidator>;

interface CourseEnrollmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: {
    id: string;
    title: string;
    cost: number;
    isFree: boolean;
    status?: string;
  };
  onSuccess?: (orderId: string) => void;
  actionType?: "apply" | "download";
  hasMaterials?: boolean;
}

const CourseEnrollmentModal: React.FC<CourseEnrollmentModalProps> = ({
  isOpen,
  onClose,
  course,
  onSuccess,
  actionType = "apply",
  hasMaterials = true,
}) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isSubmitting = useRef(false); // Prevent duplicate submissions
  
  // Coupon state
  const [hasCoupons, setHasCoupons] = useState(false);
  const [checkingCoupons, setCheckingCoupons] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TCourseEnrollValidator>({
    resolver: zodResolver(CourseEnrollValidator),
  });

  useEffect(() => {
    if (isOpen) {
      reset();
      isSubmitting.current = false; // Reset submission state when modal opens
      setCouponCode("");
      setAppliedCoupon(null);
      setDiscountedPrice(null);
      
      // Check if coupons are available for this course
      checkCouponAvailability();
    }
  }, [isOpen, reset, hasMaterials, course]);
  
  const checkCouponAvailability = async () => {
    if (!course.id || course.isFree) {
      setHasCoupons(false);
      return;
    }
    
    setCheckingCoupons(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/check-coupons?courseId=${course.id}`,
        {
          credentials: "include",
        }
      );
      const data = await response.json();
      setHasCoupons(data.hasCoupons || false);
    } catch (error) {
      console.error("Error checking coupons:", error);
      setHasCoupons(false);
    } finally {
      setCheckingCoupons(false);
    }
  };
  
  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    
    setValidatingCoupon(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/validate-coupon`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: couponCode,
            courseId: course.id,
            originalPrice: course.cost,
          }),
        }
      );
      
      const data = await response.json();
      
      if (data.valid) {
        setAppliedCoupon(data.coupon);
        setDiscountedPrice(data.finalPrice);
        toast.success(`Coupon applied! You save ₹${data.discountAmount}`);
      } else {
        toast.error(data.message || "Invalid coupon code");
        setAppliedCoupon(null);
        setDiscountedPrice(null);
      }
    } catch (error) {
      console.error("Error validating coupon:", error);
      toast.error("Failed to validate coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };
  
  const removeCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setDiscountedPrice(null);
    toast.info("Coupon removed");
  };

  const onSubmit = async (formData: TCourseEnrollValidator) => {
    // Prevent duplicate submissions
    if (isSubmitting.current) {
      return;
    }

    isSubmitting.current = true;
    setLoading(true);

    const cleanPhone = formData.phone.replace(/\D/g, "");

    const isPaidCourse = !course.isFree && (course.cost ?? 0) > 0;
    const canProceedToPayment =
      isPaidCourse && actionType !== "download";

    // For paid courses with materials, we still need to check for duplicates first
    // So we'll call the API and handle the redirect based on the response

    try {
      // Create course order for free course
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/create-course-order/${course.id}`,
        {
          method: "POST",
          credentials: "include", // Send authentication cookies
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: cleanPhone,
            source: actionType,
            couponCode: appliedCoupon ? couponCode : undefined,
            ...attributionPayload(),
          }),
        }
      );

      const data = await response.json();

      // Handle duplicate enrollment - user already enrolled
      if (data.alreadyEnrolled) {
        // If user clicked "Download Brochure", fetch PDF and open directly (even if already enrolled)
        if (actionType === "download") {
          try {
            // Fetch brochure URL from backend using the order ID
            const backendUrl =
              process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ||
              "http://localhost:3001";
            const brochureResponse = await fetch(
              `${backendUrl}/api/courses/brochure-by-order/${data.order?.id}`
            );
            const brochureData = await brochureResponse.json();

            if (brochureData.success && brochureData.viewUrl) {
              // Close modal before redirecting
              onClose();

              // Open PDF directly in the current window
              window.location.href = brochureData.viewUrl;
              return;
            }
          } catch (error) {
            console.error("Error fetching brochure:", error);
            // Fall through to normal redirect if brochure fetch fails
          }
        }

        // Check if course requires payment (for existing pending orders)
        // requiresPayment is false when coupon makes finalPrice = 0
        if (data.paymentDetails?.requiresPayment && (data.paymentDetails?.amount ?? 0) > 0 && actionType !== "download") {
          toast.success("Order already exists. Redirecting to payment...");
          
          // Use discounted price if available from response
          const finalAmount = data.paymentDetails?.amount || course.cost || 0;
          
          const params = new URLSearchParams({
            packageId: course.id,
            packageName: course.title ?? "Course",
            packageAmount: String(finalAmount),
            userName: formData.name,
            userEmail: formData.email,
            userPhone: cleanPhone,
            source: actionType,
            orderId: data.order?.id,
          });
          
          // Add coupon info if applied
          if (data.paymentDetails?.couponApplied) {
            params.append('couponCode', data.paymentDetails.couponApplied.code);
            params.append('originalAmount', String(data.paymentDetails.originalAmount || course.cost));
            params.append('discountAmount', String(data.paymentDetails.discountAmount || 0));
          }

          onClose();
          router.push(`/checkout/course?${params.toString()}`);
          return;
        }

        // Otherwise (already paid or free), redirect to success page.
        // Thread the signed download token (guest orders have no session) so the
        // success page can fetch the on-page PDF download; registered users don't
        // need it (session cookie), but it's harmless to include when present.
        const titleParam = encodeURIComponent(course.title || "Course");
        const dtParam = data.downloadToken
          ? `&dt=${encodeURIComponent(data.downloadToken)}`
          : "";
        const nextUrl = `/thank-you/course-success?orderId=${data.order?.id
          }&title=${titleParam}&email=${encodeURIComponent(
            formData.email
          )}&alreadySent=${data.pdfAlreadySent ? "true" : "false"}${dtParam}`;

        onClose();
        router.push(nextUrl);
        return;
      }

      if (!data.success) {
        const errorMsg =
          typeof data.error === "string"
            ? data.error
            : data.message || "Failed to create order";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      // If user clicked "Download Brochure", fetch PDF and open directly
      if (actionType === "download") {
        try {
          // Fetch brochure URL from backend using the order ID
          const backendUrl =
            process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ||
            "http://localhost:3001";
          const brochureResponse = await fetch(
            `${backendUrl}/api/courses/brochure-by-order/${data.order?.id}`
          );
          const brochureData = await brochureResponse.json();

          if (brochureData.success && brochureData.viewUrl) {
            // Opening brochure...

            // Close modal before redirecting
            onClose();

            // Open PDF directly in the current window
            window.location.href = brochureData.viewUrl;
          } else {
            // Fallback to thank you page if brochure URL not found
            // Details submitted successfully!
            const titleParam = encodeURIComponent(course.title || "Course");
            const nextUrl = `/thank-you/brochure-download?orderId=${data.order?.id}&title=${titleParam}`;
            onClose();
            router.push(nextUrl);
          }
        } catch (error) {
          console.error("Error fetching brochure:", error);
          // Fallback to thank you page on error
          toast.success("Details submitted successfully!");
          const titleParam = encodeURIComponent(course.title || "Course");
          const nextUrl = `/thank-you/brochure-download?orderId=${data.order?.id}&title=${titleParam}`;
          onClose();
          router.push(nextUrl);
        }
        return;
      }

      // Check if payment is required (backend marks requiresPayment: false for free/fully-discounted courses)
      const requiresPayment = data.paymentDetails?.requiresPayment !== false;

      if (course.isFree || (course.cost ?? 0) === 0 || !requiresPayment) {
        // Free course OR fully discounted (e.g. 100% coupon) - redirect to success page
        toast.success(
          "Enrollment successful! Check your email for more details."
        );
        const coverUrl = encodeURIComponent(
          `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`
        ); // Default image
        const titleParam = encodeURIComponent(course.title || "Course");
        // Guest (no-session) buyers need the signed token to fetch the on-page
        // download; the backend returns it for free/100%-discount fulfilment.
        const dtParam = data.downloadToken
          ? `&dt=${encodeURIComponent(data.downloadToken)}`
          : "";
        const nextUrl = `/thank-you/course-success?orderId=${data.order?.id
          }&title=${titleParam}&cover=${coverUrl}${formData.email ? `&email=${encodeURIComponent(formData.email)}` : ""
          }&alreadySent=false${dtParam}`; // Mark as first-time enrollment

        // Close modal before redirect
        onClose();

        // Redirect to success page
        router.push(nextUrl);
        return;
      } else if (canProceedToPayment) {
        // Paid course with materials - redirect to checkout for payment
        toast.success("Redirecting to checkout...");
        
        // Use discounted price if available from response
        const finalAmount = data.paymentDetails?.amount || course.cost || 0;
        
        const params = new URLSearchParams({
          packageId: course.id,
          packageName: course.title ?? "Course",
          packageAmount: String(finalAmount),
          userName: formData.name,
          userEmail: formData.email,
          userPhone: cleanPhone,
          source: actionType,
        });
        
        // Add coupon info if applied
        if (data.paymentDetails?.couponApplied) {
          params.append('couponCode', data.paymentDetails.couponApplied.code);
          params.append('originalAmount', String(data.paymentDetails.originalAmount || course.cost));
          params.append('discountAmount', String(data.paymentDetails.discountAmount || 0));
        }

        onClose();
        router.push(`/checkout/course?${params.toString()}`);
        return;
      }
    } catch (error) {
      // console.error("Enrollment error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to process enrollment";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      isSubmitting.current = false; // Reset to allow future submissions
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>
            {course.isFree ? "Get Free Course" : `Enroll in Course`}
          </DialogTitle>
          <DialogDescription>
            <div className="space-y-2 mt-2">
              <p className="font-semibold">{course.title}</p>
              {/* Hide price for brochure downloads */}
              {!course.isFree && actionType !== "download" && (
                <div className="space-y-1">
                  {appliedCoupon && discountedPrice !== null ? (
                    <div>
                      <p className="text-sm text-muted-foreground line-through">₹{course.cost}</p>
                      <p className="text-lg font-bold text-green-600">₹{discountedPrice}</p>
                      <p className="text-xs text-green-600">Coupon applied: {appliedCoupon.code}</p>
                    </div>
                  ) : (
                    <p className="text-lg font-bold text-primary">₹{course.cost}</p>
                  )}
                </div>
              )}
              <p className="text-sm">
                {actionType === "download"
                  ? "Enter your details to download the course brochure."
                  : course.isFree
                  ? (hasMaterials
                    ? "Enter your details to receive the course materials via email."
                    : "Course materials are being prepared. Submit your details to confirm enrollment.")
                  : "Enter your details to proceed with payment."}
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>

        <form id="enrollment-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 overflow-y-auto flex-1 px-1 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              {...register("name")}
              disabled={loading}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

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
          
          {/* Coupon Section - Only show for paid courses if coupons are available and NOT downloading brochure */}
          {!course.isFree && hasCoupons && actionType !== "download" && (
            <div className="space-y-2 pt-2 border-t">
              <Label htmlFor="coupon" className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Have a Coupon Code?
              </Label>
              
              {appliedCoupon ? (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
                  <Tag className="h-4 w-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-700">
                      {appliedCoupon.code}
                    </p>
                    <p className="text-xs text-green-600">
                      {discountedPrice !== null
                        ? `₹${course.cost - discountedPrice} off`
                        : appliedCoupon.discountType === 'percentage'
                          ? `${appliedCoupon.discountValue}% off`
                          : `₹${appliedCoupon.discountValue} off`}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeCoupon}
                    disabled={loading}
                    className="h-8 w-8 p-0 text-green-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    id="coupon"
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    maxLength={20}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                    disabled={loading || validatingCoupon}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={validateCoupon}
                    disabled={loading || validatingCoupon || !couponCode.trim()}
                  >
                    {validatingCoupon ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Apply"
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}

        </form>
        
        <div className="flex-shrink-0 flex flex-row justify-between items-center pt-4 border-t gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="enrollment-form"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : actionType === "download" ? (
              "Download Now"
            ) : course.isFree ? (
              "Apply Now"
            ) : (
              "Proceed to Payment"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CourseEnrollmentModal;
