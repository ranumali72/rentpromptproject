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
  const numeral =
    index != null
      ? index.toString().padStart(2, "0")
      : (item.num.match(/\d+/)?.[0] ?? "01").padStart(2, "0");
  const kindCode = hrefBase.includes("service") ? "S" : "P";

  // Shared footer — tag row + the sliding-arrow CTA.
  const footer = (
    <div className="mt-6 border-t border-white/[0.07] pt-5 transition-colors duration-500 group-hover:border-[var(--accent-30)]">
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {item.tags.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8e88a6] transition-colors duration-300 group-hover:text-[#cdc8e0]"
          >
            <span className="h-1 w-1 rounded-full" style={{ background: accent }} />
            {t}
          </span>
        ))}
      </div>

      <span
        className="mt-5 inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.12em]"
        style={{ color: accent }}
      >
        <span className="relative">
          {item.cta}
          <span
            className="absolute -bottom-0.5 left-0 h-px w-0 transition-[width] duration-500 ease-out group-hover:w-full"
            style={{ backgroundColor: accent }}
          />
        </span>
        <span className="relative flex h-3.5 w-4 items-center overflow-hidden">
          <ArrowRight className="absolute h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-5" />
          <ArrowRight className="absolute h-3.5 w-3.5 -translate-x-5 transition-transform duration-300 group-hover:translate-x-0" />
        </span>
      </span>
    </div>
  );

  return (
    <Link
      href={`${hrefBase}/${item.slug}`}
      style={
        {
          "--accent": accent,
          "--accent-12": `${accent}1f`, // ~12%
          "--accent-30": `${accent}4d`, // ~30%
          "--accent-glow": `${accent}26`, // ~15%
        } as React.CSSProperties
      }
      className={`group relative flex h-full overflow-hidden rounded-[22px] border border-white/[0.07] bg-gradient-to-br from-[#0e0722] via-[#0a0418] to-[#070112] text-[#f5f1ea] transition-[transform,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:border-[var(--accent-30)] hover:shadow-[0_28px_70px_-30px_var(--accent-glow)] ${
        featured ? "min-h-[440px]" : "min-h-[300px]"
      }`}
    >
      {/* Signature: accent hairline that draws across the top edge on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 right-0 top-0 z-20 h-px origin-left scale-x-0 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:scale-x-100 group-hover:opacity-90"
      />

      {/* Hero art: giant outlined serif numeral bleeding off the top-right */}
      <span
        aria-hidden
        className={`pointer-events-none absolute select-none font-display italic leading-none text-transparent opacity-[0.08] transition-[transform,opacity] duration-700 ease-out group-hover:-translate-y-1.5 group-hover:opacity-[0.16] ${
          featured ? "-top-12 right-4 text-[210px]" : "-top-8 right-2 text-[132px]"
        }`}
        style={{ WebkitTextStroke: `1px ${accent}` }}
      >
        {numeral}
      </span>

      {/* LEFT RAIL — icon, ledger line, rotated reference code */}
      <div className="relative z-10 flex w-[52px] shrink-0 flex-col items-center border-r border-white/[0.06] py-7 transition-colors duration-500 group-hover:border-[var(--accent-30)] max-[720px]:w-11 max-[720px]:py-6">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] transition-[background-color,border-color] duration-500 group-hover:border-[var(--accent-30)] group-hover:bg-[var(--accent-12)]"
          style={{ color: accent }}
        >
          <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d={item.iconPath} />
          </svg>
        </span>
        <span className="my-4 w-px flex-1 bg-gradient-to-b from-[var(--accent-30)] via-white/10 to-transparent transition-colors duration-500" />
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-[#8e88a6] transition-colors duration-500 [writing-mode:vertical-rl] group-hover:text-[var(--accent)]">
          {kindCode} · {numeral}
        </span>
      </div>

      {/* CONTENT */}
      <div className={`relative z-10 flex flex-1 flex-col ${featured ? "p-8 max-[720px]:p-6" : "p-7 max-[720px]:p-6"}`}>
        {/* status pill, pinned top-right */}
        <div className="flex min-h-[22px] items-start justify-end">
          {item.pill && (
            <span
              className="rounded-full border border-[var(--accent-30)] bg-[var(--accent-12)] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              {item.pill}
            </span>
          )}
        </div>

        {featured ? (
          <>
            <h3 className="mt-5 font-display text-[36px] font-medium leading-[1.02] tracking-[-0.025em] text-[#faf9f6] max-[720px]:text-[28px]">
              {item.name}
              <em className="not-italic italic" style={{ color: accent }}>
                {item.nameEm}
              </em>
            </h3>
            <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[#a9a3bf]">{item.short}</p>
            <FeaturedVisual accent={accent} />
            {footer}
          </>
        ) : (
          // Smaller cards: copy anchored low, poster-style, under the numeral.
          <div className="mt-auto">
            <h3 className="font-display text-[26px] font-medium leading-[1.04] tracking-[-0.025em] text-[#faf9f6]">
              {item.name}
              <em className="not-italic italic" style={{ color: accent }}>
                {item.nameEm}
              </em>
            </h3>
            <p className="mt-3 text-[14px] leading-[1.55] text-[#a9a3bf]">{item.short}</p>
            {footer}
          </div>
        )}
      </div>
    </Link>
  );
}
