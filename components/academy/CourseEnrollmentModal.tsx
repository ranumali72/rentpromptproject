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
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Zod validator for course enrollment
const CourseEnrollValidator = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  phone: z
    .string()
    .regex(/^\d{10}$/, { message: "Phone number must be exactly 10 digits" }),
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
    }
  }, [isOpen, reset, hasMaterials, course]);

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
      isPaidCourse && hasMaterials && actionType !== "download";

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

        toast.success(data.message || "You already enrolled in this course!");

        // Check if course has materials - redirect to appropriate page
        if (data.comingSoon || !data.hasMaterials) {
          // Course without materials - redirect to coming soon page
          const titleParam = encodeURIComponent(course.title || "Course");
          const nextUrl = `/thank-you/course-coming-soon?title=${titleParam}${
            formData.email ? `&email=${encodeURIComponent(formData.email)}` : ""
          }`;
          onClose();
          router.push(nextUrl);
        } else {
          // Course with materials - redirect to success page
          const titleParam = encodeURIComponent(course.title || "Course");
          const nextUrl = `/thank-you/course-success?orderId=${
            data.order?.id
          }&title=${titleParam}&email=${encodeURIComponent(
            formData.email
          )}&alreadySent=${data.pdfAlreadySent ? "true" : "false"}`;
          onClose();
          router.push(nextUrl);
        }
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

      // Determine redirect based on course type and materials availability
      const isPaidWithoutMaterials =
        !course.isFree && (course.cost ?? 0) > 0 && !hasMaterials;
      const isFreeWithoutMaterials =
        (course.isFree || (course.cost ?? 0) === 0) && !hasMaterials;

      if (isPaidWithoutMaterials || isFreeWithoutMaterials) {
        // Course without materials (paid or free) - redirect to coming soon page
        toast.success(
          "Application submitted! We'll notify you when the course is available."
        );
        const titleParam = encodeURIComponent(course.title || "Course");
        const nextUrl = `/thank-you/course-coming-soon?title=${titleParam}${
          formData.email ? `&email=${encodeURIComponent(formData.email)}` : ""
        }`;

        // Close modal before redirect
        onClose();

        // Redirect to coming soon page
        router.push(nextUrl);
        return;
      }

      if (course.isFree || (course.cost ?? 0) === 0) {
        // Free course - PDF sent via email, redirect to success page
        toast.success(
          "Enrollment successful! Course materials sent to your email."
        );
        const coverUrl = encodeURIComponent(
          `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`
        ); // Default image
        const titleParam = encodeURIComponent(course.title || "Course");
        const nextUrl = `/thank-you/course-success?orderId=${
          data.order?.id
        }&title=${titleParam}&cover=${coverUrl}${
          formData.email ? `&email=${encodeURIComponent(formData.email)}` : ""
        }&alreadySent=false`; // Mark as first-time enrollment

        // Close modal before redirect
        onClose();

        // Redirect to success page
        router.push(nextUrl);
        return;
      } else if (canProceedToPayment) {
        // Paid course with materials - redirect to checkout for payment
        toast.success("Redirecting to checkout...");
        const params = new URLSearchParams({
          packageId: course.id,
          packageName: course.title ?? "Course",
          packageAmount: String(course.cost ?? 0),
          userName: formData.name,
          userEmail: formData.email,
          userPhone: cleanPhone,
          source: actionType,
        });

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
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {course.isFree ? "Get Free Course" : `Enroll in Course`}
          </DialogTitle>
          <DialogDescription>
            <div className="space-y-2 mt-2">
              <p className="font-semibold">{course.title}</p>
              {!course.isFree && (
                <p className="text-lg font-bold text-primary">₹{course.cost}</p>
              )}
              <p className="text-sm">
                {course.isFree
                  ? "Enter your details to receive the course materials via email."
                  : hasMaterials
                  ? "Enter your details to proceed with payment."
                  : "Course materials are being prepared. Submit your details to be notified when available."}
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              disabled={loading}
              maxLength={10}
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto"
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
              ) : hasMaterials ? (
                "Proceed to Payment"
              ) : (
                "Apply Now"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CourseEnrollmentModal;
