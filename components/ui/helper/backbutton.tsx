"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

interface BackButtonProps {
  label?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  label,
  className = "",
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from"); // optional: track source page via URL

  const handleClick = () => {
    if (from) router.push(from); // go to the page user came from
    else router.back(); // fallback to browser back
  };

  return (
    <div className={` ${className}`}>
      <button
        onClick={handleClick}
        className="flex items-center gap-2 bg-card text-card-foreground rounded-lg shadow-md 
               hover:bg-secondary transition-all duration-200 card-border-enhanced card-title px-3 py-2"
        style={{ boxShadow: "0 2px 8px 0 rgba(0,0,0,0.10)" }}
        aria-label="Back"
      >
        <ArrowLeft className="w-5 h-5" />
        {label && <span className="font-medium text-sm">{label}</span>}
      </button>
    </div>
  );
};
