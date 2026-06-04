"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface FormData {
  email: string;
  username: string;
  category: string;
  query: string;
}

const CATEGORY_OPTIONS = [
  { label: "General Inquiry", value: "general" },
  { label: "Technical Support", value: "technical" },
  { label: "Billing & Payments", value: "billing" },
  { label: "Partnership / Business", value: "partnership" },
  { label: "Course / Academy", value: "academy" },
  { label: "Feedback & Suggestions", value: "feedback" },
  { label: "Other", value: "other" },
];

export function QuerieForm() {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    username: "",
    category: "general",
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

  const handleCategoryChange = (value: string) => {
    setFormData((prevData) => ({ ...prevData, category: value }));
    setErrors((prevErrors) => ({ ...prevErrors, category: "" }));
  };

  const validateForm = () => {
    const fieldErrors: Partial<FormData> = {};
    if (!formData.username) {
      fieldErrors.username = "User Name is required.";
    }
    if (!formData.email) {
      fieldErrors.email = "Email Address is required.";
    }
    if (!formData.category) {
      fieldErrors.category = "Please pick an inquiry type.";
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
      category: formData.category,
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
        toast.success("Form submitted successfully");
        setFormSubmitted(true);
        setFormData({
          username: "",
          email: "",
          category: "general",
          query: "",
        });
      }
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full md:w-1/2 mx-auto rounded-2xl p-6 md:p-8 bg-card border border-border/80 hover:border-border transition-colors md:min-h-[468px] lg:min-h-[472px] shadow-sm">
      <h2 className="text-foreground text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight">
        Write to us
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        Fill in a few details and we&apos;ll get back to you over email.
      </p>

      {formSubmitted ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-primary/30 bg-primary/5 px-6 py-12 text-center">
          <CheckCircle2 className="text-primary h-12 w-12" />
          <h3 className="text-foreground mt-4 text-lg font-semibold">
            Thanks for reaching out!
          </h3>
          <p className="text-muted-foreground mt-1 max-w-sm text-sm">
            Your message is on its way. Our team will get back to you over email
            soon.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => setFormSubmitted(false)}
          >
            Send another message
          </Button>
        </div>
      ) : (
        <form
          className="text-foreground w-full mt-6"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="flex flex-col md:flex-row md:gap-4 gap-4">
            <div className="w-full md:w-1/2">
              <label
                htmlFor="username"
                className="text-foreground mb-2 block text-left text-sm font-medium"
              >
                User Name
              </label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Enter name"
                value={formData.username}
                onChange={handleChange}
                aria-invalid={!!errors.username}
                className="focus:border-input text-muted-foreground"
              />
              {errors.username && (
                <p className="text-destructive mt-1 text-xs text-left">
                  {errors.username}
                </p>
              )}
            </div>

            <div className="w-full md:w-1/2">
              <label
                htmlFor="email"
                className="text-foreground mb-2 block text-left text-sm font-medium"
              >
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                className="focus:border-input text-muted-foreground"
              />
              {errors.email && (
                <p className="text-destructive mt-1 text-xs text-left">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="category"
              className="text-foreground mb-2 block text-left text-sm font-medium"
            >
              How can we help?
            </label>
            <Select
              value={formData.category}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger
                id="category"
                aria-invalid={!!errors.category}
                className="w-full text-foreground"
              >
                <SelectValue placeholder="Select an inquiry type" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-destructive mt-1 text-xs text-left">
                {errors.category}
              </p>
            )}
          </div>

          <div className="mt-4">
            <label
              htmlFor="query"
              className="text-foreground mb-2 block text-left text-sm font-medium"
            >
              Your Query
            </label>
            <Textarea
              id="query"
              name="query"
              placeholder="Tell us a bit more about what you need…"
              value={formData.query}
              onChange={handleChange}
              aria-invalid={!!errors.query}
              className="focus:border-input text-muted-foreground"
              rows={6}
            ></Textarea>
            {errors.query && (
              <p className="text-destructive mt-1 text-xs text-left">
                {errors.query}
              </p>
            )}
          </div>

          <Button className="w-full mt-6" type="submit" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Send →"}
          </Button>
        </form>
      )}
    </div>
  );
}
