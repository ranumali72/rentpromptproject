"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type PortraitBaseProps = {
  initials?: string;
  src?: string;
  alt?: string;
  className?: string;
  /** Accent for the portrait frame gradient */
  accent?: "violet" | "amber";
  onlyImage?: boolean;
};

const ACCENT = {
  violet: "from-[#a78bfa]/40 via-[#818cf8]/15 to-transparent ring-[#a78bfa]/20",
  amber: "from-[#f59e0b]/35 via-[#f59e0b]/10 to-transparent ring-[#f59e0b]/20",
} as const;

/** Portrait-base holder — 3:4 frame for team photos. Renders img if src is provided, otherwise falls back to a premium initials card. */
export default function PortraitBase({ initials, src, alt = "Team member", className, accent = "violet", onlyImage }: PortraitBaseProps) {
  const [imageError, setImageError] = useState(false);

  if (onlyImage && src && !imageError) {
    return (
      <div className={cn("relative aspect-[3/4] w-full overflow-hidden rounded-sm", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
          onError={() => setImageError(true)}
          className="object-cover object-center transition-all duration-700 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#120822] transition-all duration-500 ease-out",
        "ring-1 ring-inset ring-white/[0.08]",
        className
      )}
      aria-hidden={!initials && !src}
    >
      {/* Background gradients */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80 transition-opacity duration-500",
          ACCENT[accent]
        )}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />
      
      {/* Soft color glow behind the avatar/initials */}
      <div
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[40px] opacity-25",
          accent === "violet" ? "bg-[#a78bfa]" : "bg-[#f59e0b]"
        )}
      />

      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0414] to-transparent z-10 pointer-events-none" />

      {/* Render actual image if provided and didn't fail loading */}
      {src && !imageError ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
          onError={() => setImageError(true)}
          className="object-cover object-center transition-all duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        /* Fallback placeholder */
        <div className="relative flex h-full flex-col items-center justify-center gap-3 px-4 select-none">
          {/* Stylized abstract graphic element matching the accent */}
          <div className="relative flex items-center justify-center">
            {/* Glowing ring */}
            <div className={cn(
              "absolute inset-0 rounded-full border border-dashed opacity-25 animate-[spin_40s_linear_infinite]",
              accent === "violet" ? "border-[#a78bfa]" : "border-[#f59e0b]"
            )} />
            
            {/* Department representation */}
            <div className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full bg-white/[0.02] ring-1 ring-white/10 backdrop-blur-[2px] transition-all duration-500 group-hover:bg-white/[0.04]",
              accent === "violet" ? "group-hover:ring-[#a78bfa]/30" : "group-hover:ring-[#f59e0b]/30"
            )}>
              {initials === "RT" ? (
                // CMO - Target/Marketing Symbol
                <svg className={cn("h-8 w-8 opacity-40 group-hover:opacity-80 transition-opacity duration-300", accent === "violet" ? "text-[#a78bfa]" : "text-[#f59e0b]")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l6-6m0 0l6 6m-6-6v12m0 0H9m6 0h6m-12 6h12" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              ) : (
                // CTO - Code/Tech Symbol
                <svg className={cn("h-8 w-8 opacity-40 group-hover:opacity-80 transition-opacity duration-300", accent === "violet" ? "text-[#a78bfa]" : "text-[#f59e0b]")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
                </svg>
              )}
            </div>
          </div>
          
          {initials ? (
            <span className={cn(
              "font-mono text-[13px] font-bold tracking-[0.25em] transition-all duration-300 mt-2",
              accent === "violet" ? "text-[#cdc8e0] group-hover:text-[#a78bfa] [text-shadow:0_0_10px_rgba(167,139,250,0.1)]" : "text-[#cdc8e0] group-hover:text-[#f59e0b] [text-shadow:0_0_10px_rgba(245,158,11,0.1)]"
            )}>
              {initials}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
