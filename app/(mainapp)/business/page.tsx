import type { Metadata } from "next";
import { PRODUCTS, SERVICES } from "./_data";
import CatalogueCard from "./_components/CatalogueCard";
import Testimonials from "./_components/Testimonials";
import DeliveryModels from "./_components/DeliveryModels";
import HeroShowcase from "./_components/HeroShowcase";
import { Reveal, Stagger, StaggerItem, Marquee, Aurora, CountUp } from "./_components/motion";
import { Btn, Eyebrow, ArrowRight } from "./_components/ui";
import CtaButton from "./_components/CtaButton";

export const metadata: Metadata = {
  title: "Business — RentPrompts",
  description:
    "One home for every RentPrompts product and service. Self-hostable AI products and an execution partner for infrastructure, agentic AI, core ML, content, automations, and on-demand talent. Trusted by 40,000+ individuals and businesses.",
};

const STATS = [
  { to: 40, prefix: "", suffix: "K+", label: "Individuals & businesses trust RentPrompts" },
  { to: 6, prefix: "", suffix: "", label: "Self-hostable products, ready to deploy" },
  { to: 63, prefix: "", suffix: "", label: "AI models orchestrated under one layer" },
  { to: 233, prefix: "$", suffix: "K", label: "Paid to the builder community for shipped work" },
];

const LOGOS = [
  { name: "Punjab University", cls: "font-display text-[20px] font-medium" },
  { name: "APTECH", cls: "font-mono text-[14px] tracking-[0.2em]" },
  { name: "Medanta", cls: "font-display text-[20px] font-medium italic" },
  { name: "Fairfax", cls: "font-display text-[20px] font-medium" },
  { name: "Odyssey Group", cls: "font-display text-[20px] font-medium italic" },
  { name: "Quantic", cls: "font-display text-[20px] font-medium" },
  { name: "+ 40K MORE", cls: "font-mono text-[13px] tracking-[0.2em]" },
];

const SECTION_HEAD = "font-display font-normal text-[clamp(34px,4.6vw,56px)] leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]";

export default function BusinessPage() {
  const [featuredP, ...restP] = PRODUCTS;
  const [featuredS, ...restS] = SERVICES;

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden pb-16 pt-16 max-[720px]:pt-8">
        <Aurora className="opacity-50" />
        <div className="relative mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] max-[960px]:gap-10">
            <div>
              <Reveal immediate>
                <Eyebrow>RentPrompts for Business</Eyebrow>
              </Reveal>
              <Reveal immediate delay={0.06}>
                <h1 className="mb-7 font-display text-[clamp(42px,6vw,82px)] font-normal leading-[0.98] tracking-[-0.035em] text-[#f5f1ea]">
                  Every AI <em className="font-light not-italic italic text-[#a78bfa]">product</em> and{" "}
                  <em className="font-light not-italic italic text-[#a78bfa]">service</em> your business needs — in one place.
                </h1>
              </Reveal>
              <Reveal immediate delay={0.12}>
                <p className="mb-9 max-w-[540px] text-[19px] leading-[1.55] text-[#cdc8e0]">
                  Buy a finished product and self-host it in a day. Or hire us as your execution partner across
                  infrastructure, agentic AI, core ML, content, and automations. One ecosystem. Your cloud or ours. You
                  own the outcome.
                </p>
              </Reveal>
              <Reveal immediate delay={0.18}>
                <div className="flex flex-wrap gap-3.5">
                  <CtaButton variant="primary">
                    Book a strategy call <ArrowRight />
                  </CtaButton>
                  <Btn href="#products" variant="ghost">
                    Browse the catalogue
                  </Btn>
                </div>
              </Reveal>
            </div>

            <Reveal immediate delay={0.1} y={40}>
              <HeroShowcase />
            </Reveal>
          </div>

          {/* animated stat strip */}
          <Reveal delay={0.1}>
            <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="group relative bg-[#0c0518] p-7 transition-colors hover:bg-[#120822]">
                  <span className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#a78bfa] to-[#f59e0b] transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="mb-2 font-display text-[clamp(34px,3.4vw,48px)] font-normal leading-none tracking-[-0.03em] text-[#a78bfa]">
                    <CountUp to={s.to} prefix={s.prefix} suffix={s.suffix} />
                  </div>
                  <div className="text-[13px] leading-snug text-[#cdc8e0]">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* trusted-by marquee */}
          <div className="mt-14 border-y border-white/10 py-6">
            <div className="mb-4 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-[#9892b0]">
              Trusted in production by
            </div>
            <Marquee duration={34}>
              {LOGOS.map((l) => (
                <span key={l.name} className={`whitespace-nowrap text-[#cdc8e0] opacity-60 transition-opacity hover:opacity-100 ${l.cls}`}>
                  {l.name}
                </span>
              ))}
            </Marquee>
          </div>
        </div>
      </section>

      {/* ============================ PRODUCTS =========================== */}
      <section id="products" className="py-28 max-[720px]:py-[72px]">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">01 / Products</span>
            <h2 className={SECTION_HEAD}>
              Finished products you can <em className="not-italic italic text-[#a78bfa]">own and self-host.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#cdc8e0]">
              Boring, reliable tools your business runs on — built by operators, maintained by the community. Buy one,
              plug it in, self-host on day one. Each has its own page so you can evaluate it on its own terms.
            </p>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-3">
            <StaggerItem className="lg:col-span-2 lg:row-span-2">
              <CatalogueCard item={featuredP} hrefBase="/business/products" featured />
            </StaggerItem>
            {restP.map((p) => (
              <StaggerItem key={p.slug}>
                <CatalogueCard item={p} hrefBase="/business/products" />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ============================ SERVICES =========================== */}
      <section id="services" className="bg-[#0a0414] py-28 max-[720px]:py-[72px]">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">02 / Services</span>
            <h2 className={SECTION_HEAD}>
              An execution partner, <em className="not-italic italic text-[#a78bfa]">catalogued</em> the way you buy.
            </h2>
            <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#cdc8e0]">
              When you don&apos;t want a product off the shelf, we build it. Six service tracks across the full AI stack —
              each with its own page, each sellable on its own. Your cloud or on-prem. Full control. Full security.
            </p>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-3">
            <StaggerItem className="lg:col-span-2 lg:row-span-2">
              <CatalogueCard item={featuredS} hrefBase="/business/services" featured />
            </StaggerItem>
            {restS.map((s) => (
              <StaggerItem key={s.slug}>
                <CatalogueCard item={s} hrefBase="/business/services" />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ========================== WHERE IT RUNS ======================== */}
      <section className="relative overflow-hidden bg-[#0a0414] py-28 max-[720px]:py-[72px]">
        <Aurora className="opacity-40" />
        <div className="relative z-[2] mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-4 max-w-[760px]">
            <span className="mb-4 block font-mono text-xs tracking-widest text-[#f59e0b]">03 / Your terms</span>
            <h2 className={SECTION_HEAD}>
              Run it where your <em className="not-italic italic text-[#f59e0b]">data wants to live.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#f5f1ea]/70">
              Same products, same services — four delivery models. Pick the one that fits your security policy, not the
              other way around.
            </p>
          </Reveal>

          <DeliveryModels />

          <div className="mt-10 flex flex-wrap gap-3">
            {[
              { label: "Full security", d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
              { label: "Full control", d: "M12 1v22M5 8h14M5 16h14" },
              { label: "Your cloud or on-prem", d: "M20 6L9 17l-5-5" },
              { label: "Fine-tuned on your data", d: "M12 2v4M12 18v4M2 12h4M18 12h4" },
            ].map((a) => (
              <span
                key={a.label}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-[18px] py-3 text-sm text-[#f5f1ea]"
              >
                <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} className="text-[#f59e0b]">
                  <path d={a.d} />
                </svg>
                {a.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= VOICES ============================ */}
      <section id="voices" className="py-28 max-[720px]:py-[72px]">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-2 max-w-[760px]">
            <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">04 / Voices</span>
            <h2 className={SECTION_HEAD}>
              What clients actually <em className="not-italic italic text-[#a78bfa]">said about us.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#cdc8e0]">
              From universities and hospitals to insurers and global groups — measured against metrics they already
              cared about.
            </p>
          </Reveal>
          <Testimonials />
        </div>
      </section>

      {/* =========================== FINAL CTA =========================== */}
      <section className="relative overflow-hidden bg-[#0a0414] py-32 max-[720px]:py-20">
        <Aurora />
        <div className="relative z-[2] mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mx-auto max-w-[820px] text-center">
            <div className="flex justify-center">
              <Eyebrow accent="amber">Ready when you are</Eyebrow>
            </div>
            <h2 className="mb-6 font-display text-[clamp(40px,5.6vw,72px)] font-normal leading-none tracking-[-0.03em] text-[#f5f1ea]">
              Bring a workflow. <em className="not-italic italic text-[#f59e0b]">We&apos;ll bring the tool.</em>
            </h2>
            <p className="mx-auto mb-10 max-w-[580px] text-[19px] leading-[1.55] text-[#f5f1ea]/75">
              Thirty minutes with our team. We&apos;ll map your stack, show you where you&apos;re overpaying, and point you at
              the product or service that fits.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <CtaButton variant="primary">
                Book a 30-min walkthrough <ArrowRight />
              </CtaButton>
              <Btn href="#products" variant="ghost">
                See the catalogue
              </Btn>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
