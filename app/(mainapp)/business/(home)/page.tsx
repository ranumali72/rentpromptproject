import { SITE_STATS } from "@/lib/siteStats";
import type { Metadata } from "next";
import ReferenceShowcase from "../_components/ReferenceShowcase";
import Testimonials from "../_components/Testimonials";
import DeliveryModels from "../_components/DeliveryModels";
import HeroShowcase from "../_components/HeroShowcase";
import BuilderStat from "../_components/BuilderStat";
import { Reveal, Marquee, CountUp } from "../_components/motion";
import { Btn, Eyebrow, LongArrowRight } from "../_components/ui";
import CtaButton from "../_components/CtaButton";

import { getPageMetadata } from "@/app/utils/getPageMetadata";
import { jsonLdHtml } from "@/app/utils/jsonLd";

export async function generateMetadata(): Promise<Metadata> {
  // NOTE: no "| RentPrompts" suffix here — getPageMetadata returns a plain title
  // that the root layout's "%s | RentPrompts" template appends the brand to.
  // Including the brand here would double it ("… | RentPrompts | RentPrompts").
  return await getPageMetadata(
    "business",
    "Enterprise AI Solutions",
    "Build and deploy secure, self-hostable AI solutions on-prem or in your cloud. Explore RentPrompts' finished products and custom services for infrastructure, agentic AI, and automations.",
    "/business"
  );
}

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";

// Invisible structured data: the enterprise offering as a Service. Server-rendered,
// produces no UI.
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Enterprise AI Solutions",
  serviceType:
    "Enterprise AI products, infrastructure, agentic AI and automation",
  url: `${SITE_URL}/business`,
  description:
    "Buy finished, self-hostable AI products or hire RentPrompts as an execution partner across AI infrastructure, agentic AI, core ML, content and automations — deployed in your cloud or on-prem.",
  provider: {
    "@type": "Organization",
    name: "RentPrompts",
    url: "https://rentprompts.com/",
  },
  areaServed: "Worldwide",
};

const STATS = [
  { to: 40, prefix: "", suffix: "K+", label: "Individuals & businesses trust RentPrompts" },
  { to: 6, prefix: "", suffix: "+", label: "Self-hostable products, ready to deploy" },
  { to: 100, prefix: "", suffix: "+", label: "AI models orchestrated under one layer" },
  { to: 233, prefix: "$", suffix: "K", label: "Paid to the builder community for shipped work" },
];

const LOGOS = [
  { name: "Mercedes-Benz",              cls: "font-display text-[20px] font-medium" },
  { name: "Punjab University",          cls: "font-display text-[20px] font-medium italic" },
  { name: "Medanta",                    cls: "font-display text-[20px] font-medium italic" },
  { name: "APTECH",                     cls: "font-mono text-[14px] tracking-[0.2em]" },
  { name: "Fairfax Group",              cls: "font-display text-[20px] font-medium" },
  { name: "Odyssey Group",              cls: "font-display text-[20px] font-medium italic" },
  { name: "Quantic Cloud Technologies", cls: "font-display text-[18px] font-medium" },
  { name: "Alphanexis LLC",             cls: "font-display text-[20px] font-medium" },
  { name: "Popm Consulting",            cls: "font-display text-[20px] font-medium italic" },
  { name: "Truly Digitally",            cls: "font-display text-[20px] font-medium" },
  { name: "Adwallz",                    cls: "font-display text-[20px] font-medium italic" },
  { name: "Learning Curve Technologies",cls: "font-display text-[18px] font-medium" },
  { name: `${SITE_STATS.members} Individuals & businesses`, cls: "font-mono text-[13px] tracking-[0.2em]" },
];

const SECTION_HEAD = "font-display font-normal text-[clamp(34px,4.6vw,56px)] leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]";

export default function BusinessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(businessJsonLd) }}
      />
      {/* ============================== HERO ============================== */}
      <section className="relative pb-16 pt-16 max-[720px]:pt-8 max-[720px]:pb-10">
        {/* Faint dotted grid background for developer aesthetic */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] max-[960px]:gap-10">
            <div>
              <Reveal immediate>
                <h1 className="mb-7 font-display text-[clamp(42px,6vw,82px)] font-normal leading-[0.98] tracking-[-0.035em] text-[#f5f1ea]">
                  Every AI <em className="bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] bg-clip-text text-transparent font-light not-italic italic">product</em> and{" "}
                  <em className="bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] bg-clip-text text-transparent font-light not-italic italic">service</em> your business needs in one place.
                </h1>
              </Reveal>
              <Reveal immediate delay={0.06}>
                <p className="mb-9 max-w-[540px] text-[19px] leading-[1.55] text-[#cdc8e0]">
                  Buy a finished product and self-host it in a day. Or hire us as your execution partner across
                  infrastructure, agentic AI, core ML, content, and automations. One ecosystem. Your cloud or ours. You
                  own the outcome.
                </p>
              </Reveal>
              <Reveal immediate delay={0.12}>
                <div className="flex flex-wrap gap-3.5">
                  <CtaButton variant="primary" interest="Strategy call (hero)">
                    Book a strategy call <LongArrowRight />
                  </CtaButton>
                  <Btn href="#products" variant="ghost">
                    Browse the catalogue <LongArrowRight />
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
            <div className="mt-10 sm:mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 max-[480px]:grid-cols-1 lg:grid-cols-4">
              {STATS.slice(0, 3).map((s) => (
                <div key={s.label} className="group relative overflow-hidden bg-[#0c0518] p-5 sm:p-7 transition-colors hover:bg-[#120822]">
                  {/* Subtle sheen sweep on hover */}
                  <span className="pointer-events-none absolute -inset-x-20 top-0 h-[200%] w-[250%] -translate-x-full rotate-[35deg] bg-gradient-to-r from-transparent via-white/[0.03] to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />
                  <span className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#a78bfa] to-[#f59e0b] transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="mb-2 font-display text-[clamp(26px,7vw,48px)] font-normal leading-none tracking-[-0.03em] text-[#a78bfa]">
                    <CountUp to={s.to} prefix={s.prefix} suffix={s.suffix} />
                  </div>
                  <div className="text-[13px] leading-snug text-[#cdc8e0]">{s.label}</div>
                </div>
              ))}
              {/* 4th card — animated builder cost story */}
              <BuilderStat />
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
          <Reveal className="mb-14">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[760px]">
                <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">01 / Products</span>
                <h2 className={SECTION_HEAD}>
                  Finished products you can <em className="not-italic italic text-[#a78bfa]">own and self-host.</em>
                </h2>
                <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#cdc8e0]">
                  Boring, reliable tools your business runs on — built by operators, maintained by the community. Buy one,
                  plug it in, self-host on day one. Each has its own page so you can evaluate it on its own terms.
                </p>
              </div>
              <div className="flex-shrink-0">
                <Btn href="/business/products" variant="ghost">
                  View more products <LongArrowRight />
                </Btn>
              </div>
            </div>
          </Reveal>
          {/* Teaser grid following the reference editorial showcase layout */}
          <ReferenceShowcase kind="products" variant="teaser" limit={6} />
        </div>
      </section>

      {/* ============================ SERVICES =========================== */}
      <section id="services" className="bg-[#0a0414] py-28 max-[720px]:py-[72px]">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[760px]">
                <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">02 / Services</span>
                <h2 className={SECTION_HEAD}>
                  An execution partner, <em className="not-italic italic text-[#a78bfa]">catalogued</em> the way you buy.
                </h2>
                <p className="mt-5 max-w-[620px] text-lg leading-[1.55] text-[#cdc8e0]">
                  When you don&apos;t want a product off the shelf, we build it. Six service tracks across the full AI stack —
                  each with its own page, each sellable on its own. Your cloud or on-prem. Full control. Full security.
                </p>
              </div>
              <div className="flex-shrink-0">
                <Btn href="/business/services" variant="ghost">
                  View more services <LongArrowRight />
                </Btn>
              </div>
            </div>
          </Reveal>
          {/* Teaser grid following the reference editorial showcase layout */}
          <ReferenceShowcase kind="services" variant="teaser" limit={6} />
        </div>
      </section>

      {/* ========================== WHERE IT RUNS ======================== */}
      <section className="relative overflow-hidden bg-[#0a0414] py-28 max-[720px]:py-[72px]">
        <div className="relative z-[2] mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-4 max-w-[960px]">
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

          <div className="mt-10 hidden sm:flex flex-wrap gap-3">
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
          <Reveal className="mb-10 max-w-[760px]">
            <span className="mb-4 block font-mono text-xs tracking-widest text-[#a78bfa]">04 / Voices</span>
            <h2 className={SECTION_HEAD}>
              Words of praise that <em className="not-italic italic text-[#a78bfa]">keep us going.</em>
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
              <CtaButton variant="primary" interest="30-min walkthrough (final CTA)">
                Book a 30-min walkthrough <LongArrowRight />
              </CtaButton>
              <Btn href="#products" variant="ghost">
                See the catalogue <LongArrowRight />
              </Btn>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
