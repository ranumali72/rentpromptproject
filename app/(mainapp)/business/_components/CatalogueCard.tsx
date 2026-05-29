import Link from "next/link";
import { Product } from "../_data";
import { ArrowRight } from "./ui";
import FeaturedVisual from "./FeaturedVisual";

export default function CatalogueCard({
  item,
  hrefBase,
  index,
  featured = false,
}: {
  item: Product;
  hrefBase: string;
  index?: number;
  featured?: boolean;
}) {
  const accent = item.pill ? "#f59e0b" : "#a78bfa";
  const seq = index != null ? index.toString().padStart(2, "0") : null;

  return (
    <Link
      href={`${hrefBase}/${item.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#110720] text-[#f5f1ea] transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_40px_80px_-32px_rgba(124,92,222,0.5)] ${
        featured ? "p-8" : "min-h-[260px] p-7"
      }`}
    >
      {/* animated gradient border sheen on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          padding: 1,
          background:
            "linear-gradient(130deg, rgba(167,139,250,0.65), transparent 38%, transparent 62%, rgba(245,158,11,0.5))",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {/* corner glow */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${accent}73, transparent 70%)` }}
      />
      {/* ghost sequence numeral — editorial catalogue watermark */}
      {seq && (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-5 right-1 select-none font-display text-[110px] leading-none tracking-[-0.04em] text-white/[0.035] transition-colors duration-500 group-hover:text-white/[0.06]"
        >
          {seq}
        </span>
      )}
      {/* hover registration tick, top-left */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-4 top-4 h-2.5 w-2.5 border-l border-t border-[#a78bfa]/0 transition-colors duration-500 group-hover:border-[#a78bfa]/60"
      />

      <div className="relative flex items-center justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-[#a78bfa] ring-1 ring-white/10 transition-all duration-500 group-hover:scale-105 group-hover:bg-[#a78bfa]/15 group-hover:text-[#c4b5fd]">
          <svg viewBox="0 0 24 24" width={featured ? 26 : 24} height={featured ? 26 : 24} fill="none" stroke="currentColor" strokeWidth={1.7}>
            <path d={item.iconPath} />
          </svg>
        </span>
        {item.pill ? (
          <span className="rounded-full border border-[#f59e0b]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#f59e0b]">
            {item.pill}
          </span>
        ) : (
          <span className="font-mono text-[11px] tracking-[0.18em] text-[#9892b0]">{item.num}</span>
        )}
      </div>

      <h3
        className={`relative mt-6 font-display font-medium leading-[1.05] tracking-[-0.02em] ${
          featured ? "text-[34px]" : "text-[26px]"
        }`}
      >
        {item.name}
        <em className="not-italic italic text-[#a78bfa]">{item.nameEm}</em>
      </h3>

      <p
        className={`relative mt-3 text-[#b8b2cc] ${
          featured ? "max-w-[460px] text-[15px] leading-relaxed" : "text-[14px] leading-[1.55]"
        }`}
      >
        {item.short}
      </p>

      {/* featured cards fill the tall 2×2 cell with an animated preview */}
      {featured && <FeaturedVisual accent={accent} />}

      {/* push footer to the baseline on non-featured cards */}
      {!featured && <span className="flex-1" />}

      {/* hairline footer: tags + cta */}
      <div className="relative mt-6 border-t border-white/[0.07] pt-5">
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#9892b0] transition-colors group-hover:text-[#cdc8e0]"
            >
              <span className="h-1 w-1 rounded-full" style={{ background: accent }} />
              {t}
            </span>
          ))}
        </div>
        <span className="mt-4 inline-flex items-center gap-2 font-mono text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#a78bfa]">
          <span className="relative">
            {item.cta}
            <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#a78bfa] transition-all duration-500 group-hover:w-full" />
          </span>
          <ArrowRight className="h-[14px] w-[14px] transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
