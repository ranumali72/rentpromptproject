"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Dialog, DialogContent } from "./ui/dialog";
import { Mail, User, MessageSquare, Send, CheckCircle2, X } from "lucide-react";

interface FormData {
  email: string;
  username: string;
  query: string;
}

interface PricingContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PricingContactModal({ isOpen, onClose }: PricingContactModalProps) {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    username: "",
    query: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    // Clear error when the user starts typing
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const fieldErrors: Partial<FormData> = {};
    if (!formData.username) {
      fieldErrors.username = "User Name is required.";
    }
    if (!formData.email) {
      fieldErrors.email = "Email Address is required.";
    }
    if (!formData.query) {
      fieldErrors.query = "Query is required.";
    }

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    const formDataToSend = {
      email: formData.email,
      userName: formData.username,
      query: formData.query,
    };

    setIsLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/contactInfo`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formDataToSend),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        const errorText = data.errors?.[0]?.message || "Unknown error";
        toast.error(errorText);
      } else {
        track('CONTACT_FORM_SUBMITTED', { source: 'pricing' });
        toast.success("Form submitted successfully");
        setFormSubmitted(true);
        setFormData({
          username: "",
          email: "",
          query: "",
        });
      }
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormSubmitted(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 z-50 rounded-full p-2 bg-background/80 backdrop-blur-sm border border-border hover:bg-accent transition-all duration-200 group"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </button>

        {/* Content */}
        <div className="p-6 sm:p-8 md:p-10">
          <div className="w-full max-w-2xl mx-auto">
            {!formSubmitted ? (
              <div className="space-y-6">
                {/* Header Section */}
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-3">
                    <MessageSquare className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    Get in Touch
                  </h2>
                  <p className="text-sm md:text-base text-muted-foreground max-w-md mx-auto">
                    Have a question or need assistance? We're here to help!
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name and Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                    {/* Name Field */}
                    <div className="space-y-2">
                      <label
                        htmlFor="username"
                        className="text-sm font-medium text-foreground flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-primary" />
                        Your Name
                      </label>
                      <Input
                        id="username"
                        name="username"
                        type="text"
                        placeholder="John Doe"
                        value={formData.username}
                        onChange={handleChange}
                        className="h-11 bg-background/50 border-border focus:border-primary transition-colors"
                      />
                      {errors.username && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <span className="inline-block w-1 h-1 rounded-full bg-destructive"></span>
                          {errors.username}
                        </p>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="space-y-2">
                      <label
                        htmlFor="email"
                        className="text-sm font-medium text-foreground flex items-center gap-2"
                      >
                        <Mail className="w-4 h-4 text-primary" />
                        Email Address
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="h-11 bg-background/50 border-border focus:border-primary transition-colors"
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <span className="inline-block w-1 h-1 rounded-full bg-destructive"></span>
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Message Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="query"
                      className="text-sm font-medium text-foreground flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-primary" />
                      Your Message
                    </label>
                    <Textarea
                      id="query"
                      name="query"
                      placeholder="Tell us how we can help you..."
                      value={formData.query}
                      onChange={handleChange}
                      className="min-h-[140px] bg-background/50 border-border focus:border-primary transition-colors resize-none"
                      rows={6}
                    />
                    {errors.query && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <span className="inline-block w-1 h-1 rounded-full bg-destructive"></span>
                        {errors.query}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 bg-gradient-to-r from-primary to-violet-500 hover:from-primary/90 hover:to-violet-500/90 text-white font-semibold text-base transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Message
                        <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </Button>
                </form>
              </div>
            ) : (
              /* Success State */
              <div className="text-center py-8 space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 mb-2">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  Message Sent Successfully!
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Thank you for reaching out. Our team will get back to you within 24-48 hours.
                </p>
                <Button
                  onClick={() => setFormSubmitted(false)}
                  variant="outline"
                  className="mt-6"
                >
                  Send Another Message
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
