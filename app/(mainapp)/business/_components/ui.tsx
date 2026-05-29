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
export const BTN_BASE =
  "inline-flex items-center gap-2.5 px-[26px] py-[15px] rounded-full text-[15px] font-medium border border-transparent transition-all hover:-translate-y-0.5 cursor-pointer";
export const btnVariant = (variant: "primary" | "ghost") =>
  variant === "primary"
    ? "bg-[#f5f1ea] text-[#0a0414] hover:bg-[#a78bfa] hover:text-[#f5f1ea]"
    : "bg-transparent text-[#f5f1ea] border border-[#f5f1ea]/40 hover:bg-[#f5f1ea] hover:text-[#0a0414]";

export function Btn({ href, children, variant = "primary", external }: BtnProps) {
  const cls = btnVariant(variant);
  const base = BTN_BASE;
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener" className={`${base} ${cls}`}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`${base} ${cls}`}>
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
