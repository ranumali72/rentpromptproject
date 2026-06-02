import { getPageMetadata } from "@/app/utils/getPageMetadata";
import AboutHero from "./_components/AboutHero";
import AboutTestimonials from "./_components/AboutTestimonials";
import { Reveal, Stagger, StaggerItem } from "../business/_components/motion";
import { Eyebrow, LongArrowRight } from "../business/_components/ui";
import CtaButton from "../business/_components/CtaButton";
import { PRODUCTS, SERVICES } from "../business/_data";

export async function generateMetadata() {
  return await getPageMetadata("aboutus");
}

const SECTION_HEAD =
  "font-display font-normal text-[clamp(32px,4.2vw,52px)] leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]";

// Customer-voice pain points — each one links to the product that solves it
const PAINS = [
  {
    tag: "HiringAnt",
    said: '"My recruiters read 500 resumes a week. Most candidates never get a reply."',
    fix: "HiringAnt reads, ranks, and shortlists in batches of thousands. Every applicant gets a reply — including the ones you reject.",
    href: "/business/products/hiringant",
  },
  {
    tag: "PrepOwl",
    said: '"We have 800 students and one curriculum. They keep dropping off in week three."',
    fix: "PrepOwl gives every learner a personalised study plan from their own starting point — built from your material, not the open internet.",
    href: "/business/products/prepowl",
  },
  {
    tag: "AI Studio",
    said: '"My sales team pays for eight tools that don\'t talk to each other. The CFO asks me what each one does."',
    fix: "AI Studio puts every model, every team, and every dollar on one dashboard. One bill, one key.",
    href: "/business/products/ai-studio",
  },
  {
    tag: "Channel Agents",
    said: '"Customers message us on WhatsApp at 9pm. Someone replies on Tuesday."',
    fix: "Channel Agents reply in under 30 seconds — sales, support, payments, and call booking handled in-thread.",
    href: "/business/products/channel-agents",
  },
];

// Three reasons, not five — tight and scannable
const WHY = [
  {
    n: "— 01",
    t: "Built by operators",
    d: "Every product was first a tool we needed for our own business — recruiting, coaching, sales. We shipped what worked, then made it available to everyone else.",
  },
  {
    n: "— 02",
    t: "Community-maintained",
    d: "31,000+ contributors across thirty countries maintain the platform and ship work. The maintenance bill is shared. The savings go to you.",
  },
  {
    n: "— 03",
    t: "You own everything",
    d: "Source, prompts, models, weights, customer data. Self-host on day one. White-label by week two. Fork the repo whenever you want.",
  },
];

const BUILT_FOR = [
  "Recruitment firms",
  "Coaching institutes",
  "Sales agencies",
  "D2C brands",
  "Edtech platforms",
  "Series A–C startups",
  "Enterprise L&D",
  "B2B SaaS",
  "Creator brands",
  "RevOps teams",
  "Marketing agencies",
  "Healthtech & Fintech",
  "Community businesses",
];

const CLIENTS = [
  { initials: "PU", name: "Punjab University", role: "Higher Education" },
  { initials: "MD", name: "Medanta", role: "Healthcare" },
  { initials: "FF", name: "Fairfax Group", role: "Insurance" },
  { initials: "OG", name: "Odyssey Group", role: "Conglomerate" },
  { initials: "AP", name: "Aptech", role: "Skilling & EdTech" },
];

const STEPS = [
  { n: "01", t: "Discovery", d: "30 minutes — your stack, your pain points, your security policy. We map the right fit before anything is proposed." },
  { n: "02", t: "Architecture", d: "We scope the setup: cloud hosted, self-hosted, on-prem, or white-label. You see the plan and cost before a single line is provisioned." },
  { n: "03", t: "Deploy & Integrate", d: "Products go live in hours. We wire everything into your existing tools — CRMs, channels, data sources — and you own the config." },
  { n: "04", t: "You Own It", d: "Runbooks, docs, and keys handed to your team. The stack is yours — no vendor lock-in, no subscription hostages." },
];

function SectionMark({ num, label }: { num: string; label: string }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="font-mono text-[12px] tracking-[0.1em] text-[#f59e0b]">{num}</span>
      <span className="h-px w-8 bg-white/15" />
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9892b0]">{label}</span>
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <AboutHero />

      {/* ===================== 01 / WHAT WE HEARD ===================== */}
      <section id="what-we-heard" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <div className="grid grid-cols-1 gap-20 lg:grid-cols-[0.82fr_1.55fr] max-[960px]:gap-12">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Reveal>
                <SectionMark num="01" label="What We Heard" />
                <h2 className={SECTION_HEAD}>
                  From <em className="not-italic italic text-[#a78bfa]">200+ teams</em> running the day-to-day.
                </h2>
                <p className="mt-5 max-w-[420px] text-[17px] leading-[1.55] text-[#9892b0]">
                  The same four conversations, in different languages, in different industries. Each one has a product below.
                </p>
              </Reveal>
            </div>

            <Stagger className="border-t border-white/10">
              {PAINS.map((p, i) => (
                <StaggerItem key={i} className="group border-b border-white/10 py-7">
                  <a href={p.href} className="block">
                    <div className="flex items-start gap-5">
                      <span className="mt-1 min-w-[28px] font-mono text-[12px] tracking-[0.1em] text-[#a78bfa]/50 transition-colors group-hover:text-[#a78bfa]">
                        {(i + 1).toString().padStart(2, "0")}
                      </span>
                      <div className="flex-1">
                        <span className="mb-3 inline-block rounded-full border border-[#a78bfa]/25 bg-[#a78bfa]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[#a78bfa]">
                          → {p.tag}
                        </span>
                        <p className="mb-2.5 font-display text-[17px] italic leading-[1.5] text-[#f5f1ea]">
                          {p.said}
                        </p>
                        <p className="text-[13.5px] leading-[1.6] text-[#9892b0] transition-colors group-hover:text-[#cdc8e0]">
                          {p.fix}
                        </p>
                      </div>
                    </div>
                  </a>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* ===================== 02 / WHAT WE BUILD ===================== */}
      <section id="what-we-build" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <SectionMark num="02" label="What We Build" />
            <h2 className={SECTION_HEAD}>
              Six products. Six services.{" "}
              <em className="not-italic italic text-[#a78bfa]">One platform.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-[#9892b0]">
              Buy a finished product and self-host it in a day. Or hire us as your execution partner. Use one, use all — same ecosystem, your cloud or ours.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            {/* Products column */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a78bfa]">
                  Products
                </span>
                <span className="h-px flex-1 bg-white/10" />
                <a
                  href="/business/products"
                  className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9892b0] underline-offset-4 transition-colors hover:text-[#a78bfa] hover:underline"
                >
                  View all →
                </a>
              </div>
              <div className="space-y-2">
                {PRODUCTS.map((p, i) => (
                  <Reveal key={p.slug} delay={i * 0.04}>
                    <a
                      href={`/business/products/${p.slug}`}
                      className="group flex items-start gap-4 rounded-[12px] border border-white/[0.07] bg-[#0c0518] p-4 transition-all hover:border-[#a78bfa]/30 hover:bg-[#120822]"
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-white/[0.04] text-[#a78bfa] transition-colors group-hover:border-[#a78bfa]/40 group-hover:bg-[#a78bfa]/10"
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path d={p.iconPath} />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-[14px] font-medium text-[#f5f1ea]">
                            {p.name}
                            <em className="not-italic text-[#a78bfa]">{p.nameEm}</em>
                          </span>
                          {p.pill && (
                            <span className="rounded-full bg-[#f59e0b]/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#f59e0b]">
                              {p.pill}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-[1.55] text-[#9892b0]">
                          {p.short}
                        </p>
                      </div>
                      <svg
                        viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2}
                        className="mt-1 shrink-0 text-[#a78bfa]/0 transition-colors group-hover:text-[#a78bfa]/60"
                      >
                        <path d="M5 12h14M13 5l7 7-7 7" />
                      </svg>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Services column */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f59e0b]">
                  Services
                </span>
                <span className="h-px flex-1 bg-white/10" />
                <a
                  href="/business/services"
                  className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9892b0] underline-offset-4 transition-colors hover:text-[#f59e0b] hover:underline"
                >
                  View all →
                </a>
              </div>
              <div className="space-y-2">
                {SERVICES.map((s, i) => (
                  <Reveal key={s.slug} delay={i * 0.04}>
                    <a
                      href={`/business/services/${s.slug}`}
                      className="group flex items-start gap-4 rounded-[12px] border border-white/[0.07] bg-[#0c0518] p-4 transition-all hover:border-[#f59e0b]/30 hover:bg-[#120822]"
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-white/[0.04] text-[#f59e0b] transition-colors group-hover:border-[#f59e0b]/40 group-hover:bg-[#f59e0b]/10"
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path d={s.iconPath} />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-display text-[14px] font-medium text-[#f5f1ea]">
                          {s.name}
                          <em className="not-italic text-[#f59e0b]">{s.nameEm}</em>
                        </span>
                        <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-[1.55] text-[#9892b0]">
                          {s.short}
                        </p>
                      </div>
                      <svg
                        viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2}
                        className="mt-1 shrink-0 text-[#f59e0b]/0 transition-colors group-hover:text-[#f59e0b]/60"
                      >
                        <path d="M5 12h14M13 5l7 7-7 7" />
                      </svg>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 03 / WHY US ===================== */}
      <section id="why" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <SectionMark num="03" label="Why Us" />
            <h2 className={SECTION_HEAD}>
              Three reasons the{" "}
              <em className="not-italic italic text-[#a78bfa]">price tag is smaller.</em>
            </h2>
          </Reveal>

          <div className="grid grid-cols-3 gap-5 max-[860px]:grid-cols-1">
            {WHY.map((w, i) => (
              <Reveal key={w.t} delay={i * 0.08}>
                <div className="group relative h-full overflow-hidden rounded-[14px] border border-white/10 bg-[#120822] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-white/20">
                  <span
                    className="pointer-events-none absolute right-0 top-0 h-28 w-28 rounded-full opacity-0 blur-[50px] transition-opacity duration-500 group-hover:opacity-100"
                    style={{ background: "radial-gradient(circle, rgba(167,139,250,0.3), transparent 70%)" }}
                  />
                  <div className="mb-6 font-mono text-[13px] tracking-[0.08em] text-[#a78bfa]/50">
                    {w.n}
                  </div>
                  <h3 className="mb-3 font-display text-[22px] font-medium tracking-[-0.015em] text-[#f5f1ea]">
                    {w.t}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#b8b2cc]">{w.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 04 / TRUSTED BY ===================== */}
      <section id="clients" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <SectionMark num="04" label="Voices" />
            <h2 className={SECTION_HEAD}>
              Words of Praise That{" "}
              <em className="not-italic italic text-[#a78bfa]">Keep Us Going.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-[#9892b0]">
              Real teams. Real numbers. From universities and hospitals to D2C brands, SaaS startups, and coaching institutes.
            </p>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-5 gap-px overflow-hidden rounded-[14px] border border-white/10 bg-white/10 max-[720px]:grid-cols-3 max-[460px]:grid-cols-2">
              {CLIENTS.map((c) => (
                <div
                  key={c.name}
                  className="flex flex-col items-center gap-3 bg-[#0c0518] p-7 text-center transition-colors hover:bg-[#120822]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#a78bfa]/30 to-[#818cf8]/20 font-display text-[16px] text-[#c4b5fd]">
                    {c.initials}
                  </span>
                  <span className="font-display text-[14px] font-medium text-[#f5f1ea]">{c.name}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9892b0]">{c.role}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <AboutTestimonials />
          </Reveal>
        </div>
      </section>

      {/* ===================== 05 / BUILT FOR ===================== */}
      <section className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-10 max-w-[760px]">
            <SectionMark num="05" label="Built For" />
            <h2 className={SECTION_HEAD}>
              If your team has a workflow,{" "}
              <em className="not-italic italic text-[#a78bfa]">we have an agent for it.</em>
            </h2>
          </Reveal>
          <Reveal>
            <div className="flex flex-wrap gap-2.5">
              {BUILT_FOR.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-[14px] text-[#cdc8e0] transition-colors hover:border-[#a78bfa]/40 hover:bg-[#a78bfa]/10 hover:text-[#f5f1ea]"
                >
                  {label}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== 06 / OUR STORY ===================== */}
      <section id="story" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <SectionMark num="06" label="Our Story" />
            <h2 className={SECTION_HEAD}>
              Built by people who{" "}
              <em className="not-italic italic text-[#a78bfa]">lived the problem.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-[#9892b0]">
              We&apos;d all hit these walls ourselves — fragmented tools, no on-prem option, great AI engineers taking 90 days
              to hire. We stopped waiting for someone else to solve them. Today 40,000+ businesses run on what we built.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-[#0c0518] p-12 max-[720px]:p-7">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-5 left-5 select-none font-display text-[160px] leading-none text-[#f59e0b]/[0.08]"
              >
                &ldquo;
              </span>
              <div className="relative mb-5 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f59e0b]">
                <span className="h-px w-6 bg-[#f59e0b]" /> Our Shared Vision
              </div>
              <p className="relative max-w-[820px] font-display text-[clamp(20px,2.6vw,30px)] font-normal leading-[1.35] tracking-[-0.01em] text-[#f5f1ea]">
                We believe the future of work is humans and AI as genuine partners — AI handling scale and speed, humans
                providing judgment and creativity.{" "}
                <em className="not-italic italic text-[#a78bfa]">
                  That only works when AI is affordable, accessible, and runs where you need it.
                </em>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== 07 / HOW WE WORK ===================== */}
      <section id="how" className="border-t border-white/10 py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mb-14 max-w-[760px]">
            <SectionMark num="07" label="How We Work" />
            <h2 className={SECTION_HEAD}>
              From first conversation{" "}
              <em className="not-italic italic text-[#a78bfa]">to live in production.</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-[#9892b0]">
              No black boxes. You see exactly what we&apos;re doing at each step — and you own everything at the end.
            </p>
          </Reveal>

          <div className="relative grid grid-cols-4 gap-5 max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
            <div
              aria-hidden
              className="absolute left-[12.5%] right-[12.5%] top-[26px] h-px max-[860px]:hidden"
              style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)" }}
            />
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08} className="flex flex-col">
                <div className="group flex flex-col">
                  <div className="mb-5 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/15 bg-[#0c0518] font-mono text-[13px] text-[#a78bfa] transition-colors group-hover:border-[#a78bfa]/50 group-hover:bg-[#a78bfa]/10">
                    {s.n}
                  </div>
                  <div className="flex-1 rounded-[12px] border border-white/10 bg-[#0c0518] p-5 transition-colors group-hover:border-white/20 group-hover:bg-[#120822]">
                    <h3 className="mb-2 font-display text-[18px] font-medium tracking-[-0.01em] text-[#f5f1ea]">
                      {s.t}
                    </h3>
                    <p className="text-[13.5px] leading-[1.6] text-[#9892b0]">{s.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FINAL CTA ===================== */}
      <section className="relative overflow-hidden border-t border-white/10 py-28 max-[720px]:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(79,46,229,0.3), transparent 65%)" }}
        />
        <div className="relative z-[2] mx-auto max-w-[820px] px-8 text-center max-[720px]:px-5">
          <Reveal>
            <div className="flex justify-center">
              <Eyebrow accent="amber">Ready when you are</Eyebrow>
            </div>
            <h2 className="mb-6 font-display text-[clamp(40px,5.6vw,72px)] font-normal leading-none tracking-[-0.03em] text-[#f5f1ea]">
              Bring a workflow.{" "}
              <em className="not-italic italic text-[#f59e0b]">We&apos;ll bring the tool.</em>
            </h2>
            <p className="mx-auto mb-10 max-w-[560px] text-[19px] leading-[1.55] text-[#f5f1ea]/75">
              Thirty minutes with our team. We&apos;ll map your stack, show you where you&apos;re overpaying, and point you at
              the product or service that fits.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <CtaButton variant="primary" interest="30-min walkthrough (Who We Are CTA)">
                Book a 30-min walkthrough <LongArrowRight />
              </CtaButton>
              <CtaButton variant="ghost" interest="Who We Are — catalogue">
                Talk to the team <LongArrowRight />
              </CtaButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
