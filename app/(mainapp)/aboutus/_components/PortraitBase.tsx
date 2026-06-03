import { cn } from "@/lib/utils";

type PortraitBaseProps = {
  initials?: string;
  className?: string;
  /** Accent for the portrait frame gradient */
  accent?: "violet" | "amber";
};

const ACCENT = {
  violet: "from-[#a78bfa]/40 via-[#818cf8]/15 to-transparent",
  amber: "from-[#f59e0b]/35 via-[#f59e0b]/10 to-transparent",
} as const;

/** Portrait-base holder — 3:4 frame for team photos until assets are added. */
export default function PortraitBase({ initials, className, accent = "violet" }: PortraitBaseProps) {
  return (
    <div
      className={cn(
        "relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#120822]",
        "ring-1 ring-inset ring-white/[0.08]",
        className
      )}
      aria-hidden={!initials}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80",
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
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0414] to-transparent" />
      <div className="relative flex h-full flex-col items-center justify-center gap-3 px-4">
        <svg
          className="h-[38%] max-h-[88px] w-auto text-[#f5f1ea]/[0.14]"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z"
            clipRule="evenodd"
          />
        </svg>
        {initials ? (
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8a85a0]">{initials}</span>
        ) : null}
      </div>
    </div>
  );
}
