  import Link from "next/link";
import { SITE_STATS } from "@/lib/siteStats";
import { Eyebrow, LongArrowRight } from "../../business/_components/ui";

/** Fresh hero — editorial split, minimal copy, no card grid or typing animation. */
export default function AboutHero() {
  return (
    <section className="relative overflow-hidden -mt-[68px]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20%] top-0 h-[520px] w-[65%] opacity-50"
        style={{
          background: "radial-gradient(ellipse at 70% 30%, rgba(167,139,250,0.22), transparent 62%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative mx-auto max-w-[1180px] px-8 pt-[148px] pb-20 max-[720px]:px-5 max-[720px]:pt-[124px] max-[720px]:pb-14">
        <div className="grid items-end gap-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-20">
          <div className="biz-rise" style={{ ["--biz-y" as string]: "18px" }}>
            <Eyebrow accent="amber">About us</Eyebrow>
            <h1 className="mt-2 font-display text-[clamp(44px,6.2vw,76px)] font-normal leading-[0.98] tracking-[-0.035em] text-[#f5f1ea]">
              Community-built AI.{" "}
              <em className="not-italic italic text-[#a78bfa]">Owned by you.</em>
            </h1>
            <p className="mt-6 max-w-[480px] text-[18px] leading-[1.55] text-[#cdc8e0]">
              RentPrompts is a creator marketplace and a product company for teams that deploy AI in production —
              self-hostable, community-maintained, without the subscription stack.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="#team"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a78bfa] transition-colors hover:text-[#f5f1ea]"
              >
                Meet the team
                <LongArrowRight />
              </Link>
              <Link
                href="/business"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8a85a0] transition-colors hover:text-[#f5f1ea]"
              >
                Business catalogue
                <LongArrowRight />
              </Link>
            </div>
          </div>

          <div
            className="biz-rise hidden border-l border-white/[0.08] pl-10 lg:block"
            style={{ ["--biz-y" as string]: "28px", animationDelay: "0.08s" }}
          >
            <p className="mb-8 max-w-[280px] font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-[#8a85a0]">
              One platform · creators earn · teams deploy · builders maintain
            </p>
            <ul className="space-y-7">
              {[
                { n: SITE_STATS.members, label: "Community members" },
                { n: SITE_STATS.listings, label: "Prompts & apps listed" },
                { n: "100+", label: "Models, one layer" },
              ].map((s) => (
                <li key={s.label} className="flex items-baseline gap-5 border-t border-white/[0.06] pt-7 first:border-t-0 first:pt-0">
                  <span className="font-display text-[clamp(36px,4vw,52px)] font-normal leading-none tracking-[-0.04em] text-[#f5f1ea]">
                    {s.n}
                  </span>
                  <span className="text-[14px] leading-snug text-[#8a85a0]">{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="biz-rise mt-12 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/[0.08] pt-8 lg:hidden">
          {[
            { n: SITE_STATS.members, label: "Members" },
            { n: SITE_STATS.listings, label: "Listings" },
            { n: "100+", label: "Models" },
          ].map((s) => (
            <div key={s.label} className="flex items-baseline gap-3">
              <span className="font-display text-[28px] tracking-[-0.03em] text-[#f5f1ea]">{s.n}</span>
              <span className="text-[13px] text-[#8a85a0]">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
