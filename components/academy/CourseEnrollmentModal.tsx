"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { validateCustomerDetails } from "@/lib/academy-validation";
import { useRouter } from "next/navigation";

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
}

const CourseEnrollmentModal: React.FC<CourseEnrollmentModalProps> = ({
  isOpen,
  onClose,
  course,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    // Ensure message is always a string
    const safeMessage = typeof message === 'string' ? message : JSON.stringify(message);
    alert(`${type.toUpperCase()}: ${safeMessage}`);
  };

  // Using centralized validation from academy-validation.ts

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate customer details using the guidelines
    const validation = validateCustomerDetails({
      name: formData.name,
      email: formData.email,
      phone: formData.phone
    });
    
    if (!validation.isValid) {
      const errorMessage = Array.isArray(validation.errors) 
        ? validation.errors.join('\n') 
        : typeof validation.errors === 'string' 
        ? validation.errors 
        : 'Validation failed';
      showToast(errorMessage, 'error');
      return;
    }

    const cleanPhone = formData.phone.replace(/\D/g, "");

    const isPaidCourse = !course.isFree && (course.cost ?? 0) > 0;

    if (isPaidCourse) {
      const params = new URLSearchParams({
        packageId: course.id,
        packageName: course.title ?? "Course",
        packageAmount: String(course.cost ?? 0),
        userName: formData.name,
        userEmail: formData.email,
        userPhone: cleanPhone,
      });

      onClose();
      router.push(`/checkout/course?${params.toString()}`);
      return;
    }

    setLoading(true);

    try {
      // Create course order for free course
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${course.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: cleanPhone,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        const errorMsg = typeof data.error === 'string' 
          ? data.error 
          : data.message || "Failed to create order";
        throw new Error(errorMsg);
      }

      if (course.isFree || (course.cost ?? 0) === 0) {
        // Free course - PDF sent via email, redirect to success page
        const coverUrl = encodeURIComponent(`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`); // Default image
        const titleParam = encodeURIComponent(course.title || 'Course');
        const nextUrl = `/thank-you/course-success?orderId=${data.order?.id}&title=${titleParam}&cover=${coverUrl}${formData.email ? `&email=${encodeURIComponent(formData.email)}` : ''}`;
        window.location.href = nextUrl;
        return;
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      showToast(error instanceof Error ? error.message : "Failed to process enrollment", 'error');
    } finally {
      setLoading(false);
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
                  : "Enter your details to proceed with payment."}
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter 10-digit phone number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              disabled={loading}
              maxLength={10}
            />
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
              ) : course.isFree ? (
                "Get Course"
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

export default CourseEnrollmentModal;
