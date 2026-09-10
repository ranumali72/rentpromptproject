"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { cn } from "@/lib/utils";

interface BackButtonProps {
  label?: string;
  className?: string;
  fallbackUrl?: string; // optional fallback (default: home)
  forceUrl?: string; // optional forced URL (ignores history)
  file?: string;
  showBorder?: boolean;
}

export const BackButton: React.FC<BackButtonProps> = ({
  label = "Back",
  className = "",
  fallbackUrl = "/", // 👈 fallback if no history
  forceUrl,
  file,
  showBorder = false,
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
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "group inline-flex items-center w-fit gap-1.5 py-0.5 sm:py-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer select-none bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent border-0 outline-none p-0 shadow-none",
        showBorder && "border border-border/60 hover:border-border px-2.5 py-1 rounded-full",
        className
      )}
      aria-label={label || "Back"}
    >
      <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5 shrink-0" />
      {label && <span className="text-sm font-medium leading-none">{label}</span>}
    </button>
  );
};
