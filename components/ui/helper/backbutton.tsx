"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

interface BackButtonProps {
  label?: string;
  className?: string;
  fallbackUrl?: string; // optional fallback (default: home)
  forceUrl?: string; // optional forced URL (ignores history)
  file?: string;
  showBorder?: boolean;
}

export const BackButton: React.FC<BackButtonProps> = ({
  label,
  className = "",
  fallbackUrl = "/", // 👈 fallback if no history
  forceUrl,
  file,
  showBorder = true,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");

  const handleClick = () => {
    // Check if we can actually go back
    if (typeof window !== "undefined") {
      if (forceUrl) {
        router.push(forceUrl);
      } else if (window.history.length > 1) {
        router.back();
      } else if (from) {
        router.push(from);
      } else {
        router.push(fallbackUrl); // 👈 fallback for new tabs
      }
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`flex items-center w-fit gap-2 text-card-foreground cursor-pointer rounded-lg shadow-md
                 hover:bg-secondary transition-all duration-200 card-title ${showBorder ? "card-border-enhanced" : ""} ${file === "image-arena" ? "py-1 px-3" : "py-2 px-4"} ${className}`}
      style={showBorder ? { boxShadow: "0 2px 8px 0 rgba(0,0,0,0.10)" } : undefined}
      aria-label="Back"
    >
      <ArrowLeft
        className={`${file === "image-arena" || file === "ai-games" ? "w-4 h-4" : "w-5 h-5 sm:w-4 sm:h-4"}`}
      />
      {label && <span className="font-medium text-sm">{label}</span>}
    </div>
  );
};
