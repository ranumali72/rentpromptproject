import Link from "next/link";
import { PRODUCTS, SERVICES } from "../_data";
import CatalogueCard from "./CatalogueCard";
import ReferenceShowcase from "./ReferenceShowcase";
import { Reveal, Stagger, StaggerItem, Aurora } from "./motion";
import { Btn, ArrowRight, ArrowLeft } from "./ui";
import CtaButton from "./CtaButton";

type Kind = "products" | "services";

const COPY: Record<
  Kind,
  {
    vol: string;
    kicker: string;
    title: React.ReactNode;
    sub: string;
    meta: { k: string; v: string }[];
    ctaTitle: React.ReactNode;
  }
> = {
  products: {
    vol: "Vol. 01",
    kicker: "The Product Catalogue",
    title: (
      <>
        Finished products you <br className="hidden sm:block" />
        can <em className="bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] bg-clip-text text-transparent not-italic italic">own &amp; self-host.</em>
      </>
    ),
    sub: "Boring, reliable tools your business runs on — built by operators, maintained by the community. Buy one, plug it in, self-host on day one. Each entry below has its own page, so you can evaluate it on its own terms.",
    meta: [
      { k: "Entries", v: `${PRODUCTS.length.toString().padStart(2, "0")}` },
      { k: "Delivery", v: "Self-host · Managed" },
      { k: "Ownership", v: "Yours, fully" },
      { k: "Updated", v: "2026.05" },
    ],
    ctaTitle: (
      <>
        Not sure which one <em className="not-italic italic text-[#f59e0b]">fits?</em>
      </>
    ),
  },
  services: {
    vol: "Vol. 02",
    kicker: "The Services Catalogue",
    title: (
      <>
        An execution partner, <br className="hidden sm:block" />
        <em className="bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] bg-clip-text text-transparent not-italic italic">catalogued</em> the way you buy.
      </>
    ),
    sub: "When you don't want a product off the shelf, we build it. Six service tracks across the full AI stack — each with its own page, each sellable on its own. Your cloud or on-prem. Full control. Full security.",
    meta: [
      { k: "Tracks", v: `${SERVICES.length.toString().padStart(2, "0")}` },
      { k: "Delivery", v: "Cloud · On-prem" },
      { k: "Engage", v: "Project · Retainer" },
      { k: "Updated", v: "2026.05" },
    ],
    ctaTitle: (
      <>
        Bring a workflow. <em className="not-italic italic text-[#f59e0b]">We&apos;ll bring the team.</em>
      </>
    ),
  },
};

export default function CatalogueIndex({ kind }: { kind: Kind }) {
  const items = kind === "products" ? PRODUCTS : SERVICES;
  const [featured, ...rest] = items;
  const copy = COPY[kind];
  const hrefBase = `/business/${kind}`;
  const otherKind: Kind = kind === "products" ? "services" : "products";
  const label = kind === "products" ? "Products" : "Services";

  return (
    <>
      {/* ============================== MASTHEAD ============================== */}
      <section className="relative overflow-hidden pt-10 max-[720px]:pt-7">
        {/* Faint dotted grid background for developer aesthetic */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        {/* fine engraving grid, masked to fade out */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.035) 1px,transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at 70% 0%, #000 10%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 70% 0%, #000 10%, transparent 70%)",
          }}
        />

        <div className="relative mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          {/* breadcrumb */}
          <Reveal immediate>
            <Link
              href="/business"
              className="group mb-12 flex w-max items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9892b0] transition-colors hover:text-[#a78bfa]"
            >
              <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
              Business <span className="text-white/20">/</span>{" "}
              <span className="text-[#cdc8e0]">{label}</span>
            </Link>
          </Reveal>

          {/* title + index card */}
          <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <Reveal immediate delay={0.05}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#f59e0b]">
                    {copy.vol}
                  </span>
                  <span className="h-px w-16 bg-gradient-to-r from-[#f59e0b]/60 to-transparent" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9892b0]">
                    {copy.kicker}
                  </span>
                </div>
              </Reveal>
              <Reveal immediate delay={0.1}>
                <h1 className="font-display text-[clamp(40px,6vw,80px)] font-normal leading-[0.98] tracking-[-0.035em] text-[#f5f1ea]">
                  {copy.title}
                </h1>
              </Reveal>
              <Reveal immediate delay={0.16}>
                <p className="mt-7 max-w-[600px] text-[17px] leading-[1.6] text-[#cdc8e0]">{copy.sub}</p>
              </Reveal>
            </div>

            {/* editorial index spec card */}
            <Reveal immediate delay={0.22} y={30}>
              <div className="relative w-full min-w-[260px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-6 lg:w-[300px]">
                <CornerTicks />
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9892b0]">
                    Index
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9892b0]">
                    {label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-[64px] leading-none tracking-[-0.04em] text-[#f5f1ea]">
                    {items.length.toString().padStart(2, "0")}
                  </span>
                  <span className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a78bfa]">
                    {kind === "products" ? "products" : "tracks"}
                  </span>
                </div>
                <div className="mt-5 space-y-0">
                  {copy.meta.slice(1).map((m) => (
                    <div
                      key={m.k}
                      className="flex items-center justify-between border-t border-white/[0.07] py-2.5"
                    >
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9892b0]">
                        {m.k}
                      </span>
                      <span className="text-[12.5px] font-medium text-[#cdc8e0]">{m.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== INDEX RULE ============================== */}
      <section className="relative pt-16 max-[720px]:pt-12">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#cdc8e0]">
                The Catalogue
              </span>
              <span className="h-px flex-1 bg-white/10" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9892b0]">
                {items.length.toString().padStart(2, "0")} {kind === "products" ? "entries" : "tracks"}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== GRID ============================== */}
      <section className="pb-24 pt-8 max-[720px]:pb-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <ReferenceShowcase kind={kind} variant="full" />
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="relative overflow-hidden border-t border-white/[0.06] bg-[#0a0414] py-28 max-[720px]:py-16">
        <Aurora />
        <div className="relative z-[2] mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <span className="mb-6 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f59e0b]">
              <span className="h-px w-6 bg-[#f59e0b]" />
              Still deciding
            </span>
            <h2 className="mb-5 font-display text-[clamp(32px,4.6vw,56px)] font-normal leading-[1.04] tracking-[-0.025em] text-[#f5f1ea]">
              {copy.ctaTitle}
            </h2>
            <p className="mx-auto mb-9 max-w-[520px] text-[17px] leading-[1.55] text-[#f5f1ea]/75">
              Thirty minutes with our team — we&apos;ll map your stack and point you at the right fit.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <CtaButton variant="primary">
                Book a strategy call <ArrowRight />
              </CtaButton>
              <Btn href={`/business/${otherKind}`} variant="ghost">
                Browse {otherKind}
              </Btn>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/* Registration ticks — the four corner crop marks of a printed plate. */
function CornerTicks() {
  const base = "pointer-events-none absolute h-3 w-3 border-[#a78bfa]/40";
  return (
    <>
      <span className={`${base} left-2 top-2 border-l border-t`} />
      <span className={`${base} right-2 top-2 border-r border-t`} />
      <span className={`${base} bottom-2 left-2 border-b border-l`} />
      <span className={`${base} bottom-2 right-2 border-b border-r`} />
    </>
  );
}
