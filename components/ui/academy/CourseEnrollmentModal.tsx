"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Using simple alert for now - can be replaced with proper toast later
import { Loader2 } from "lucide-react";

interface CourseEnrollmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: {
    id: string;
    title: string;
    cost: number;
    isFree: boolean;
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
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "phonepe">("razorpay");
  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    alert(message); // Simple alert for now
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.name || !formData.email || !formData.phone) {
      showToast("Please fill in all required fields", 'error');
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showToast("Please enter a valid email address", 'error');
      return;
    }

    // Validate phone (Indian format)
    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (!phoneRegex.test(cleanPhone)) {
      showToast("Please enter a valid 10-digit phone number", 'error');
      return;
    }

    setLoading(true);

    try {
      // Create course order
      const response = await fetch(`/api/courses/create-order/${course.id}`, {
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
        throw new Error(data.error || "Failed to create order");
      }

      if (course.isFree) {
        // Free course - show success
        showToast("Enrollment successful! Check your email for course materials.", 'success');
        if (data.pdfUrl) {
          window.open(data.pdfUrl, "_blank");
        }
        onClose();
        if (onSuccess) onSuccess(data.order.id);
      } else {
        // Paid course - initialize payment
        const orderId = data.order.id;
        
        if (paymentMethod === "razorpay") {
          // Initialize Razorpay
          const razorpayResponse = await fetch(`/api/courses/init-razorpay/${orderId}`, {
            method: "POST",
          });
          
          const razorpayData = await razorpayResponse.json();
          
          if (!razorpayData.success) {
            throw new Error(razorpayData.error || "Failed to initialize payment");
          }

          // Open Razorpay checkout
          const options = {
            key: razorpayData.keyId,
            amount: razorpayData.amount,
            currency: razorpayData.currency,
            name: "RentPrompts Academy",
            description: `Course: ${course.title}`,
            order_id: razorpayData.razorpayOrderId,
            prefill: {
              name: formData.name,
              email: formData.email,
              contact: formData.phone,
            },
            handler: async function (response: any) {
              // Verify payment
              const verifyResponse = await fetch("/api/courses/verify-razorpay", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  orderId: orderId,
                }),
              });

              const verifyData = await verifyResponse.json();
              
              if (verifyData.success) {
                showToast("Payment successful! Check your email for course materials.", 'success');
                if (verifyData.pdfUrl) {
                  window.open(verifyData.pdfUrl, "_blank");
                }
                onClose();
                if (onSuccess) onSuccess(orderId);
              } else {
                showToast("Payment verification failed", 'error');
              }
            },
            theme: {
              color: "#3399cc",
            },
          };

          const rzp = new (window as any).Razorpay(options);
          rzp.open();
        } else {
          // Initialize PhonePe
          const phonepeResponse = await fetch(`/api/courses/init-phonepe/${orderId}`, {
            method: "POST",
          });
          
          const phonepeData = await phonepeResponse.json();
          
          if (!phonepeData.success) {
            throw new Error(phonepeData.error || "Failed to initialize PhonePe payment");
          }

          // Redirect to PhonePe payment page
          window.location.href = phonepeData.paymentUrl;
        }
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
      <DialogContent className="sm:max-w-[425px]">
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

          {!course.isFree && (
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={paymentMethod === "razorpay" ? "default" : "outline"}
                  onClick={() => setPaymentMethod("razorpay")}
                  disabled={loading}
                  className="flex-1"
                >
                  Razorpay
                </Button>
                <Button
                  type="button"
                  variant={paymentMethod === "phonepe" ? "default" : "outline"}
                  onClick={() => setPaymentMethod("phonepe")}
                  disabled={loading}
                  className="flex-1"
                >
                  PhonePe
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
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
