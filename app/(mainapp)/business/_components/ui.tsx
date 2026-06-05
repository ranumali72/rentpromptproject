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
  className?: string;
};

// Shared button styling — reused by <Btn> (links) and <CtaButton> (modal triggers).
// The fill is an animated pseudo-element that wipes up from the bottom on hover
// (a real fill animation, not an instant background-color swap).
export const BTN_BASE =
  "group relative isolate overflow-hidden inline-flex items-center gap-3 px-7 py-3.5 rounded-full text-[14px] font-semibold transition-[transform,box-shadow,opacity] duration-300 hover:-translate-y-0.5 cursor-pointer select-none";

export const btnVariant = (variant: "primary" | "ghost") =>
  variant === "primary"
    // Solid purple gradient — matches the site-wide Login button
    ? "bg-gradient-to-tr from-violet-500 to-purple-600 text-white shadow-[0_0_0_1px_rgba(139,92,246,0.4)] hover:opacity-90 hover:shadow-[0_4px_20px_-4px_rgba(139,92,246,0.6)]"
    // Transparent with subtle border — matches the For Business outline button
    : "bg-transparent text-[#f5f1ea] border border-white/20 hover:border-white/40 hover:bg-white/[0.04] biz-ghost-btn";

export function Btn({ href, children, variant = "primary", external, className = "" }: BtnProps) {
  const cls = btnVariant(variant);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener" className={`${BTN_BASE} ${cls} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`${BTN_BASE} ${cls} ${className}`}>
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
