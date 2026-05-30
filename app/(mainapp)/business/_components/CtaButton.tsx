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
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-cta-btn {
          position: relative !important;
          isolate: isolate !important;
          overflow: hidden !important;
        }
        .custom-cta-btn::before {
          content: '' !important;
          position: absolute !important;
          inset: 0 !important;
          z-index: -10 !important;
          border-radius: 9999px !important;
          background-color: var(--bg-fill) !important;
          transform: scale(1.35) skewX(-20deg) translateX(-150%) translateY(0) !important;
          opacity: 0 !important;
          /* Exit transition: 0ms delay, fast 600ms reset */
          transition: transform 600ms cubic-bezier(0.25, 1, 0.33, 1) 0ms, opacity 600ms cubic-bezier(0.25, 1, 0.33, 1) 0ms !important;
        }
        .custom-cta-btn:hover::before {
          transform: scale(1.35) skewX(-20deg) translateX(0) translateY(0) !important;
          opacity: 1 !important;
          /* Hover entrance transition: smooth 850ms glide starting instantly */
          transition: transform 850ms cubic-bezier(0.25, 1, 0.33, 1) 0ms, opacity 850ms cubic-bezier(0.25, 1, 0.33, 1) 0ms !important;
        }
      `}} />
      {children}
    </button>
  );
}
