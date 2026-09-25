"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/validators/zod";

const FreebieClaimValidator = z.object({
  fullName: z.string().min(2, { error: "Name must be at least 2 characters" }),
  email: z.string().email({ error: "Please enter a valid email address" }),
  phone: z.string().regex(/^\d{10}$/, { error: "Phone number must be exactly 10 digits" }),
});

type TFreebieClaimValidator = z.infer<typeof FreebieClaimValidator>;

interface WorkshopFreebieModalProps {
  isOpen: boolean;
  onClose: () => void;
  workshop: {
    id: string;
    title: string;
  };
}

const WorkshopFreebieModal: React.FC<WorkshopFreebieModalProps> = ({
  isOpen,
  onClose,
  workshop,
}) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TFreebieClaimValidator>({
    resolver: zodResolver(FreebieClaimValidator),
  });

  useEffect(() => {
    if (isOpen) {
      reset();
      setSuccess(false);
    }
  }, [isOpen, reset]);

  const onSubmit = async (formData: TFreebieClaimValidator) => {
    setLoading(true);
    try {
      const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
      const response = await fetch(`${payloadUrl}/api/workshopFreebieClaims`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          sourceWorkshop: workshop.id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        toast.success("Gift claimed! Check your email & WhatsApp.");
      } else {
        const errorMsg = data.errors?.[0]?.message || data.message || "Failed to claim gift";
        toast.error(errorMsg);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="text-left">
          <DialogTitle className="flex text-left gap-2 items-center">
            <span>🎁</span> Claim Your Free Gift
          </DialogTitle>
          <DialogDescription className="text-left">
            <span className="font-semibold text-foreground block">{workshop.title}</span>
            Enter your details and we&apos;ll send your free gift right away.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-8 flex flex-col items-start gap-4 text-left">
            <div className="text-5xl">🎉</div>
            <p className="text-lg font-bold text-foreground">Gift Sent!</p>
            <p className="text-sm text-muted-foreground">
              Check your email &amp; WhatsApp for the gift link.
            </p>
            <Button onClick={onClose} className="mt-2">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name <span className="text-red-500">*</span></Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                {...register("fullName")}
                disabled={loading}
              />
              {errors.fullName && (
                <p className="text-sm text-red-500">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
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
              <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
              <Input
                id="phone"
                type="tel"
                placeholder="10-digit phone number"
                {...register("phone")}
                disabled={loading}
                maxLength={10}
              />
              {errors.phone && (
                <p className="text-sm text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Gift...
                  </>
                ) : (
                  "Send My Gift"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WorkshopFreebieModal;
