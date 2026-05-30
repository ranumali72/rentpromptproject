import Link from "next/link";
import React from "react";

export function Eyebrow({ children, accent = "indigo" }: { children: React.ReactNode; accent?: "indigo" | "amber" }) {
  const color = accent === "amber" ? "text-[#f59e0b]" : "text-[#a78bfa]";
  const bar = accent === "amber" ? "bg-[#f59e0b]" : "bg-[#a78bfa]";
  return (
    <span className={`font-mono text-[11px] tracking-[0.18em] uppercase ${color} mb-6 inline-flex items-center gap-2.5`}>
      <span className={`w-6 h-px ${bar}`} />
      {children}
    </span>
  );
}

export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}

export function LongArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg className={`transition-transform duration-300 ${className}`} width="26" height="12" viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M2 7h24M19 1l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowLeft({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} className="text-[#a78bfa] shrink-0 mt-px">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

type BtnProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  external?: boolean;
};

// Shared button styling — reused by <Btn> (links) and <CtaButton> (modal triggers).
// The fill is an animated pseudo-element that wipes up from the bottom on hover
// (a real fill animation, not an instant background-color swap).
export const BTN_BASE =
  "group relative isolate overflow-hidden inline-flex items-center gap-3.5 px-8 py-3.5 rounded-full text-[14px] font-semibold border transition-[color,transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 cursor-pointer select-none custom-cta-btn";

export const btnVariant = (variant: "primary" | "ghost") =>
  variant === "primary"
    ? "bg-transparent text-white border-[#ea580c] [--bg-fill:#ea580c]"
    : "bg-transparent text-[#f5f1ea] border-[#a78bfa]/40 [--bg-fill:#6d28d9] hover:border-[#7c3aed]";

export function Btn({ href, children, variant = "primary", external }: BtnProps) {
  const cls = btnVariant(variant);
  const base = BTN_BASE;
  const styleTag = (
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
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener" className={`${base} ${cls}`}>
        {styleTag}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`${base} ${cls}`}>
      {styleTag}
      {children}
    </Link>
  );
}

// Renders text with em markers: "::italic emphasis::" → indigo italic span
export function FmtEm({ text }: { text: string }) {
  const parts = text.split(/::(.*?)::/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className="not-italic text-[#a78bfa] italic">
            {part}
          </em>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

// MediaSlot was replaced by the animated <ShowcasePanel /> client component.
