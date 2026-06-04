import Link from "next/link";
import { Product } from "../_data";
import { ArrowRight, ArrowLeft, Btn, Eyebrow, FmtEm } from "./ui";
import CtaButton from "./CtaButton";
import HeroVisual from "./HeroVisuals";
import TechStack from "./TechStack";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function LandingPage({
  item,
  kind,
}: {
  item: Product;
  kind: "products" | "services";
}) {
  const breadcrumbHref = kind === "products" ? "/business/products" : "/business/services";
  const breadcrumbLabel = kind === "products" ? "Products" : "Services";
  const itemTitle = `${item.name}${item.nameEm}`.trim();
  const bodyMark = item.body.kind === "checks" ? "What it does" : "Capabilities";

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden pb-24 pt-12 max-[720px]:pb-12 max-[720px]:pt-7">
        {/* Faint dotted grid background for developer aesthetic */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto max-w-[1280px] px-8 max-[720px]:px-4">
          {/* breadcrumb */}
          <Link
            href={breadcrumbHref}
            className="group mb-7 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9892b0] transition-colors hover:text-[#a78bfa] max-[720px]:mb-5"
          >
            <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
            {breadcrumbLabel} <span className="text-white/20">/</span>{" "}
            <span className="text-[#cdc8e0]">{itemTitle}</span>
          </Link>

          <div className="grid grid-cols-1 items-center gap-[72px] max-[960px]:gap-9 lg:grid-cols-[1.15fr_1fr]">
            <Reveal immediate>
              <Eyebrow>{item.hero.eyebrow}</Eyebrow>
              <h1 className="mb-4 font-display text-[clamp(26px,5.2vw,68px)] font-normal leading-[1.05] tracking-[-0.03em] text-[#f5f1ea] max-[720px]:leading-[1.1]">
                {item.hero.title}
                <em className="bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] bg-clip-text text-transparent not-italic italic">{item.hero.titleEm}</em>
                {item.hero.titleTail}
              </h1>
              <p className="mb-6 max-w-[560px] text-[19px] leading-[1.6] text-[#cdc8e0] max-[720px]:text-[15px] max-[720px]:leading-[1.55] max-[720px]:mb-5">{item.hero.lede}</p>

              {item.hero.metas.length > 0 && (
                <div className="mb-6 overflow-hidden rounded-xl border border-white/10 max-[720px]:mb-5">
                  <div className="flex items-stretch divide-x divide-white/10 bg-white/[0.06] sm:gap-px sm:divide-x-0">
                    {item.hero.metas.map((m, i) => (
                      <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-center gap-0 bg-[#0c0518] px-2 py-3 text-center sm:items-start sm:px-5 sm:py-4 sm:text-left">
                        <div className="w-full whitespace-nowrap font-display text-[17px] leading-none tracking-[-0.02em] text-[#a78bfa] sm:text-[28px]">
                          {m.num}
                          <em className="not-italic italic text-[#f59e0b]">{m.numEm}</em>
                          {m.numTail}
                        </div>
                        {/* Mobile: numbers-only, clean single row. Label shown from sm up. */}
                        <div className="hidden leading-snug text-[#9892b0] sm:mt-2 sm:block sm:text-[11.5px]">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mobile: full-width stacked buttons. Desktop: inline auto-width. */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <CtaButton
                  variant="primary"
                  interest={itemTitle}
                  className="w-full justify-center gap-2 px-4 py-3.5 text-[14px] sm:w-auto sm:justify-start sm:gap-3 sm:px-7"
                >
                  {item.hero.primary.label} <ArrowRight />
                </CtaButton>
                {/* Secondary is optional — only a genuine action (an external
                    resource or a contact trigger), never a redirect that pulls
                    the visitor off the page they just landed on. */}
                {item.hero.secondary &&
                  (item.hero.secondary.href ? (
                    <Btn
                      href={item.hero.secondary.href}
                      variant="ghost"
                      external={item.hero.secondary.external}
                      className="w-full justify-center gap-2 px-4 py-3.5 text-[14px] sm:w-auto sm:justify-start sm:gap-3 sm:px-7"
                    >
                      {item.hero.secondary.label}
                    </Btn>
                  ) : (
                    <CtaButton
                      variant="ghost"
                      interest={itemTitle}
                      className="w-full justify-center gap-2 px-4 py-3.5 text-[14px] sm:w-auto sm:justify-start sm:gap-3 sm:px-7"
                    >
                      {item.hero.secondary.label}
                    </CtaButton>
                  ))}
              </div>
            </Reveal>

            <Reveal immediate delay={0.12} y={36}>
              <HeroVisual item={item} kind={kind} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== BODY (editorial spread) ============================== */}
      <section className={`border-t border-white/10 py-24 max-[720px]:py-16 ${item.body.alt ? "bg-[#0a0414]" : ""}`}>
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[0.82fr_1.55fr]">
            {/* left — sticky section heading */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Reveal>
                <SectionMark num="01" label={bodyMark} />
                <h2 className="font-display text-[clamp(28px,3.4vw,42px)] font-normal leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]">
                  {item.body.h2}
                  <em className="not-italic italic text-[#a78bfa]">{item.body.h2Em}</em>
                </h2>
                <p className="mt-5 max-w-[420px] text-[16px] leading-[1.55] text-[#9892b0]">{item.body.sub}</p>
              </Reveal>
            </div>

            {/* right — checklist or features */}
            <div>
              {item.body.kind === "checks" && item.body.checks && (
                <Stagger className="border-t border-white/10">
                  {item.body.checks.map((c, i) => (
                    <StaggerItem
                      key={i}
                      className="group flex items-start gap-5 border-b border-white/10 py-5 transition-colors"
                    >
                      <span className="mt-0.5 font-mono text-[12px] tabular-nums tracking-[0.1em] text-[#a78bfa]/70 transition-colors group-hover:text-[#a78bfa]">
                        {(i + 1).toString().padStart(2, "0")}
                      </span>
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-1 ring-white/15 transition-colors group-hover:bg-[#a78bfa]/15 group-hover:ring-[#a78bfa]/50">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#a78bfa" strokeWidth={2.4}>
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </span>
                      <span className="text-[15.5px] leading-[1.5] text-[#cdc8e0] transition-colors group-hover:text-[#f5f1ea]">
                        {c}
                      </span>
                    </StaggerItem>
                  ))}
                </Stagger>
              )}

              {item.body.kind === "features" && item.body.features && (
                <Stagger className="border-t border-white/10">
                  {item.body.features.map((f, i) => (
                    <StaggerItem
                      key={i}
                      className="group grid items-start gap-5 border-b border-white/10 py-6 sm:grid-cols-[2.5rem_1fr] sm:gap-6"
                    >
                      <div className="flex h-[44px] w-[44px] items-center justify-center rounded-[10px] border border-white/10 bg-white/5 text-[#a78bfa] transition-colors group-hover:border-[#a78bfa]/40 group-hover:bg-[#a78bfa]/10">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path d={f.iconPath} />
                        </svg>
                      </div>
                      <div>
                        <div className="mb-2 flex items-center gap-3">
                          <span className="font-mono text-[12px] tabular-nums tracking-[0.1em] text-[#a78bfa]/70 transition-colors group-hover:text-[#a78bfa]">
                            {(i + 1).toString().padStart(2, "0")}
                          </span>
                          <h4 className="font-display text-xl font-medium tracking-tight text-[#f5f1ea] transition-colors group-hover:text-[#a78bfa]">
                            {f.title}
                          </h4>
                        </div>
                        <p className="text-[15px] leading-[1.6] text-[#8a85a0]">{f.desc}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              )}
            </div>
          </div>

          {/* proof — editorial pull-quote, borderless (About-page style) */}
          <Reveal>
            <figure className="mt-20 border-t border-white/[0.08] pt-12 max-[620px]:pt-9">
              <span className="mb-5 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f59e0b]">
                <span className="h-px w-6 bg-[#f59e0b]" />
                {item.body.proofLabel}
              </span>
              <blockquote className="max-w-[820px] border-l-2 border-[#a78bfa]/50 pl-6 font-display text-[clamp(20px,2.4vw,29px)] font-normal leading-[1.35] tracking-[-0.01em] text-[#f5f1ea] max-[620px]:pl-5">
                <FmtEm text={item.body.proofText} />
              </blockquote>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ============================== SPEC SHEET ============================== */}
      {item.body.extra && (
        <section className="border-t border-white/10 bg-[#0a0414] py-24 max-[720px]:py-16">
          <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
            <Reveal>
              <SectionMark num="02" label="Spec sheet" />
              <h2 className="font-display text-[clamp(28px,3.4vw,42px)] font-normal leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]">
                {item.body.extra.h2}
                <em className="not-italic italic text-[#a78bfa]">{item.body.extra.h2Em}</em>
                {item.body.extra.h2Tail}
              </h2>
              <p className="mb-12 mt-5 max-w-[640px] text-[16px] leading-[1.55] text-[#9892b0]">
                {item.body.extra.sub}
              </p>
            </Reveal>
            <ul className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
              {item.body.extra.specs.map((s, i) => (
                <li key={i} className="group grid items-baseline gap-3 py-7 sm:grid-cols-[7rem_14rem_1fr] sm:gap-10 sm:py-8">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a78bfa]/70">
                    {(i + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9892b0]">{s.label}</span>
                  <span className="font-display text-[26px] tracking-[-0.02em] text-[#f5f1ea] transition-colors group-hover:text-[#a78bfa]">
                    {s.val}
                    <em className="not-italic italic text-[#a78bfa]"> {s.valEm}</em>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ============================== TECH STACK ("Built on") ============================== */}
      {item.tech && (
        <TechStack
          note={item.tech.note}
          stack={item.tech.stack}
          eyebrow={item.tech.eyebrow}
          heading={item.tech.heading}
          headingEm={item.tech.headingEm}
          footer={item.tech.footer}
        />
      )}

      {/* ============================== DELIVERY MODELS (borderless editorial — About-page style) ============================== */}
      <section className="py-16 max-[720px]:py-12">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal>
            <div className="mx-auto max-w-[760px]">
              <Eyebrow>{kind === "products" ? "Run it your way" : "Engage your way"}</Eyebrow>
              <div className="font-display text-[clamp(22px,2.8vw,30px)] tracking-[-0.015em] text-[#f5f1ea]">
                {item.delivery.title}
                <em className="not-italic italic text-[#a78bfa]">{item.delivery.titleEm}</em>
              </div>
              <div
                className={`mt-8 grid grid-cols-2 gap-px overflow-hidden border-y border-white/[0.08] bg-white/[0.06] text-sm text-[#cdc8e0] ${
                  item.delivery.models.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"
                }`}
              >
                {item.delivery.models.map((d, i) => (
                  <div key={i} className="flex items-center gap-3 bg-[#0a0414] px-1 py-4 sm:px-2">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d.icon} /></svg>
                    <span>{d.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#9892b0]">{item.delivery.note}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="py-24 max-[720px]:py-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0414] px-14 py-16 text-center max-[620px]:px-7 max-[620px]:py-11">
            <div className="relative z-[2]">
              <span className="mb-6 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f59e0b]">
                <span className="h-px w-6 bg-[#f59e0b]" />
                {kind === "products" ? "Own it" : "Build it"}
              </span>
              <h3 className="mb-5 font-display text-[clamp(28px,4vw,46px)] font-normal leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]">
                {item.cta2.title}
                <em className="not-italic italic text-[#f59e0b]">{item.cta2.titleEm}</em>
              </h3>
              <p className="mx-auto mb-9 max-w-[520px] text-[17px] leading-[1.55] text-[#f5f1ea]/75">{item.cta2.lede}</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3.5">
                <CtaButton
                  variant="primary"
                  interest={itemTitle}
                  className="w-full justify-center sm:w-auto"
                >
                  {item.cta2.primary} <ArrowRight />
                </CtaButton>
                {/* Only show a secondary CTA when it's a genuine, specific action —
                    not a generic "back to all" exit ramp at the conversion moment. */}
                {item.cta2.secondary && item.cta2.secondaryHref && (
                  <Btn
                    href={item.cta2.secondaryHref}
                    variant="ghost"
                    className="w-full justify-center sm:w-auto"
                  >
                    {item.cta2.secondary}
                  </Btn>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* Editorial section marker — index numeral + hairline + mono label. */
function SectionMark({ num, label }: { num: string; label: string }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="font-mono text-[12px] tabular-nums tracking-[0.1em] text-[#f59e0b]">{num}</span>
      <span className="h-px w-8 bg-white/15" />
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9892b0]">{label}</span>
    </div>
  );
}
