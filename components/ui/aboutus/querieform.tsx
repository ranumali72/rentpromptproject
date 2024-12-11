"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import { Label } from "../label";
import { Input } from "@/components/services/servicesinput";

interface FormData {
  email: string;
  username: string;
  query: string;
}

export function QuerieForm() {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    username: "",
    query: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isPrivacyChecked, setIsPrivacyChecked] = useState(false);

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

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsPrivacyChecked(e.target.checked);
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
    if (!isPrivacyChecked) {
      toast.error("You must agree to the privacy policy.");
    }

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0 && isPrivacyChecked; 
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
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/contactInfo`,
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
          query: "",
        });
      }
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full mx-auto rounded-none md:rounded-md pt-10 px-4 md:p-8">
      <h2 className="text-3xl font-bold tracking-tight sm:text-3xl text-center">
        Write to us
      </h2>

      {/* <form className="my-8" onSubmit={handleSubmit}>
        <div className="flex flex-col md:flex-row md:space-x-4">
          <LabelInputContainer>
            <Label htmlFor="username">User Name</Label>
            <Input
              id="username"
              name="username"
              className="bg-transparent placeholder:text-slate-400 focus:text-slate-400 mb-2 md:mb-0"
              placeholder="Enter your name"
              type="text"
              value={formData.username}
              onChange={handleChange}
            />
            {errors.username && (
              <p className="text-yellow-300 text-sm">{errors.username}</p>
            )}
          </LabelInputContainer>
          <LabelInputContainer className="mb-4">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              className="bg-transparent placeholder:text-slate-400 focus:text-slate-400 mb-2 md:mb-0"
              placeholder="Enter your Email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="text-yellow-300 text-sm">{errors.email}</p>
            )}
          </LabelInputContainer>
        </div>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="queries">Your Queries</Label>
          <textarea
            id="query"
            name="query"
            placeholder="Enter your comment here"
            className="mb-2 md:mb-0 flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background text-slate-400 placeholder:text-slate-400 focus:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            value={formData.query}
            onChange={handleChange}
          ></textarea>
          {errors.query && (
            <p className="text-yellow-300 text-sm">{errors.query}</p>
          )}
        </LabelInputContainer>
        {formSubmitted && (
          <p className="items-center h-full pb-3">
            Thank you for contacting us, Our team will get back to you soon.
          </p>
        )}
        <button
          className="bg-background relative group/btn from-black dark:from-zinc-900 dark:to-zinc-900 to-neutral-600 block dark:bg-zinc-800 w-full text-white rounded-md h-10 font-medium"
          type="submit"
        >
          {isLoading ? "Submitting..." : "Send →"}
        </button>
      </form> */}

      <form
        className="rounded-lg text-white w-full mx-auto"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col md:flex-row md:space-x-4 mt-5">
          <div className="w-full md:w-1/2">
            <label htmlFor="username" className="text-white">
              User Name
            </label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your name"
              value={formData.username}
              onChange={handleChange}
              className="w-full mt-1 bg-transparent border border-white text-white placeholder-slate-400 py-2 px-3 rounded focus:outline-none"
            />
            {errors.username && (
              <p className="text-yellow-300 text-sm">{errors.username}</p>
            )}
          </div>

          <div className="w-full md:w-1/2 mt-4 md:mt-0">
            <label htmlFor="email" className="text-white">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              className="w-full mt-1 bg-transparent border border-white text-white placeholder-slate-400 py-2 px-3 rounded focus:outline-none"
            />
            {errors.email && (
              <p className="text-yellow-300 text-sm">{errors.email}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="query" className="text-white">
            Your Query
          </label>
          <textarea
            id="query"
            name="query"
            placeholder="Enter your comment here"
            value={formData.query}
            onChange={handleChange}
            className="w-full mt-1 bg-transparent border border-white text-white placeholder-slate-400 py-2 px-3 h-20 rounded resize-none focus:outline-none"
          ></textarea>
          {errors.query && (
            <p className="text-yellow-300 text-sm">{errors.query}</p>
          )}
        </div>

        <div className="mb-4 mb-md-0 mt-4 flex flex-col items-start space-y-2 md:flex-row md:items-center md:space-x-2 md:space-y-0">
          {/* Checkbox with equal width */}
          <div className="w-full md:w-1/3 flex items-center">
            <input
              id="privacyPolicy"
              name="privacyPolicy"
              type="checkbox"
              checked={isPrivacyChecked} 
              onChange={handleCheckboxChange}
              className="w-4 h-4 text-green-400 bg-transparent border border-white rounded focus:ring-0 focus:outline-none"
            />
            <label
              htmlFor="privacyPolicy"
              className="text-sm text-gray-300 ml-2"
            >
              I agree to the{" "}
              <a href="/privacypolicy" className="text-white-400 font-bold	">
                privacy policy
              </a>
            </label>
          </div>

          {/* Spacer div for alignment */}
          <div className="w-full md:w-1/3"></div>

          {/* Button with equal width */}
          <button
            className=" w-full md:w-1/3 bg-background relative from-black dark:from-zinc-900 dark:to-zinc-900 block dark:bg-zinc-800 text-white rounded-md h-10 font-medium"
            type="submit"
          >
            {isLoading ? "Submitting..." : "Send →"}
          </button>
        </div>

        {formSubmitted && (
          <p className="items-center h-full pb-3 " >
            Thank you for contacting us, Our team will get back to you soon.
          </p>
        )}
      </form>
    </div>
  );
}

const LabelInputContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <div className={`flex flex-col space-y-2 w-full ${className}`}>
      {children}
    </div>
  );
};
