"use client";

import React from "react";
import { useBusinessContact } from "./ContactProvider";
import { BTN_BASE, btnVariant } from "./ui";

export default function CtaButton({
  children,
  variant = "primary",
  interest,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  interest?: string;
  className?: string;
}) {
  const { open } = useBusinessContact();
  return (
    <button
      type="button"
      onClick={() => open(interest ? { interest } : undefined)}
      className={`${BTN_BASE} ${btnVariant(variant)} ${className}`}
    >
      {/* .custom-cta-btn styles live once in the business layout's <style> block. */}
      {children}
    </button>
  );
}
