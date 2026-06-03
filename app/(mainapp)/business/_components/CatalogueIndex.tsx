import Link from "next/link";
import { PRODUCTS, SERVICES, type Product } from "../_data";
import { Reveal } from "./motion";
import { Btn, ArrowRight, ArrowLeft, Eyebrow, CheckIcon } from "./ui";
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

      {/* ============================== EDITORIAL CATALOGUE (landing/about style, not cards) ============================== */}
      <section className="pb-24 pt-8 max-[720px]:pb-16">
        <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
          <EditorialList kind={kind} items={items} />
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="relative overflow-hidden border-t border-white/[0.06] bg-[#0a0414] py-28 max-[720px]:py-16">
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
              <CtaButton variant="primary" interest={`${label} catalogue`}>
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

/* =====================================================================
   EDITORIAL LIST — Rich, landing/about-page style vertical entries.
   No "cards". Stacked prose + visuals + key points + direct deep link.
   Mirrors the depth and flow of a traditional product landing or about page.
   ===================================================================== */
function EditorialList({ kind, items }: { kind: "products" | "services"; items: Product[] }) {
  const baseHref = `/business/${kind}`;
  const isProducts = kind === "products";

  return (
    <div className="space-y-14">
      {items.map((item, idx) => {
        const href = `${baseHref}/${item.slug}`;
        const title = `${item.name}${item.nameEm}`.trim();
        const lede = item.hero?.lede || item.short;
        const stats = item.hero?.metas || [];
        const bodyPoints = item.body.kind === "checks" ? (item.body.checks || []) : (item.body.features || []).map((f) => f.title);
        const teaserPoints = bodyPoints.slice(0, 4);

        return (
          <div key={item.slug} className="group border-b border-white/10 pb-14 last:border-b-0 last:pb-0">
            <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
              {/* Left: visual / emblematic block (editorial, not card) */}
              <div className="lg:col-span-5">
                <Link href={href} className="block overflow-hidden rounded-2xl border border-white/10 bg-[#120822] transition hover:border-white/20" style={{ aspectRatio: "16 / 9" }}>
                  {/* Use the product image if present; graceful fallback to icon treatment */}
                  <div className="relative h-full w-full">
                    <img
                      src={`/images/${item.slug}.png`}
                      alt={title}
                      className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.015]"
                      onError={(e) => {
                        // graceful: hide img, show icon layer
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/30 to-black/60 p-8">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/5 text-[#a78bfa]">
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
                          <path d={item.iconPath} />
                        </svg>
                      </div>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
                      <span>{isProducts ? "Product" : "Service"} / {item.num}</span>
                      <span className="text-[#f59e0b]">Full details →</span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Right: rich editorial content block */}
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.2em] text-[#f59e0b]/80">
                  <span>{(idx + 1).toString().padStart(2, "0")}</span>
                  <span className="h-px w-8 bg-white/20" />
                  <span>{isProducts ? "Product" : "Service track"}</span>
                </div>

                <h3 className="mt-3 font-display text-[clamp(26px,3.2vw,36px)] font-normal tracking-[-0.025em] text-[#f5f1ea]">
                  {item.name}
                  <em className="not-italic italic text-[#a78bfa]">{item.nameEm}</em>
                </h3>

                <p className="mt-3 max-w-[52ch] text-[15.5px] leading-[1.65] text-[#cdc8e0]">{lede}</p>

                {/* Key stats row — pulled from authored hero data, like ref metas */}
                {stats.length > 0 && (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {stats.slice(0, 3).map((m, i) => (
                      <div key={i} className="rounded-lg border border-white/10 bg-white/[0.015] px-4 py-3">
                        <div className="font-display text-[21px] leading-none tracking-[-0.02em] text-[#f5f1ea]">
                          {m.num}
                          <em className="not-italic italic text-[#f59e0b]">{m.numEm}</em>
                          {m.numTail}
                        </div>
                        <div className="mt-1.5 text-[11px] text-[#9892b0]">{m.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Teaser points — editorial checklist style, not card features */}
                {teaserPoints.length > 0 && (
                  <div className="mt-6">
                    <div className="mb-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#a78bfa]/70">What it delivers</div>
                    <ul className="grid grid-cols-1 gap-y-1.5 text-[14.5px] leading-[1.55] text-[#cdc8e0] sm:grid-cols-2">
                      {teaserPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-1.5 inline-block h-1 w-1 flex-none rounded-full bg-[#a78bfa]" />
                          <span>{typeof pt === "string" ? pt : (pt as any).title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tags + primary deep link — clean, not pill heavy */}
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 5).map((t) => (
                      <span key={t} className="rounded-full border border-white/15 px-3 py-0.5 text-[11px] text-[#b8b2cc]">{t}</span>
                    ))}
                  </div>

                  <Link
                    href={href}
                    className="inline-flex items-center gap-2 font-mono text-[13px] font-semibold text-[#a78bfa] transition hover:text-[#c4b5fd]"
                  >
                    View full {isProducts ? "product" : "service"} page <ArrowRight />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
