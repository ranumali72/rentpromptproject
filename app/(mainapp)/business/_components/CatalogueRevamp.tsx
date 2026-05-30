"use client";

import Link from "next/link";
import { PRODUCTS, SERVICES, Product } from "../_data";

type Kind = "products" | "services";

export default function CatalogueRevamp({ kind, limit }: { kind: Kind; limit?: number }) {
  const allItems = kind === "products" ? PRODUCTS : SERVICES;
  const items = typeof limit === "number" ? allItems.slice(0, limit) : allItems;

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      {items.map((item, index) => (
        <AlternatingRow
          key={item.slug}
          item={item}
          hrefBase={kind}
          flip={index % 2 === 1}
        />
      ))}
    </div>
  );
}

/* =========================================================================
   ALTERNATING ROW — Exactly the layout from your reference
   One side: Large project image/mockup
   Other side: Info panel (dark + colorful geometric band at bottom)
   Then vice-versa on the next row
   ========================================================================= */
function AlternatingRow({
  item,
  hrefBase,
  flip,
}: {
  item: Product;
  hrefBase: string;
  flip: boolean;
}) {
  const accent = item.pill ? "#f59e0b" : "#a78bfa";
  const design = DESIGNS[item.slug] || { techs: [] };

  const visual = <ProjectVisual item={item} hrefBase={hrefBase} />;
  const info = <InfoPanel item={item} hrefBase={hrefBase} accent={accent} techs={design.techs} />;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6 lg:h-[440px] xl:h-[460px]">
      {flip ? (
        <>
          {/* Info (dark card) left / Visual right — both forced to identical height */}
          <div className="order-2 h-full lg:order-1">{info}</div>
          <div className="order-1 h-full lg:order-2">{visual}</div>
        </>
      ) : (
        <>
          {/* Visual left / Info (dark card) right — both forced to identical height */}
          <div className="order-1 h-full lg:order-1">{visual}</div>
          <div className="order-2 h-full lg:order-2">{info}</div>
        </>
      )}
    </div>
  );
}

/* ======================= VISUAL SIDE (project screenshot) =======================
   Enhanced to feel closer to the reference's dimensional device showcase treatment.
   Warm paper-like background, generous padding, subtle depth.
   ========================================================================== */
function ProjectVisual({ item, hrefBase }: { item: Product; hrefBase: string }) {
  return (
    <Link
      href={`/business/${hrefBase}/${item.slug}`}
      className="group relative block h-full overflow-hidden rounded-3xl bg-white border border-zinc-200/50"
    >
      <img
        src={`/images/${item.slug}.png`}
        alt={`${item.name} ${item.nameEm} interface`}
        className="h-full w-full object-contain shadow-[0_10px_40px_-15px_rgba(0,0,0,0.2)] transition-all duration-700 group-hover:scale-[1.025] group-hover:shadow-[0_18px_55px_-12px_rgba(0,0,0,0.28)]"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
    </Link>
  );
}

/* ======================= INFO SIDE (dark panel + geometric band) ======================= */
const getCustomLogo = (slug: string) => {
  if (slug === "edge-ai-box") {
    return (
      <img
        src="/images/logos/zone.png"
        alt="Zone logo"
        className="h-12 w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  if (slug === "hiringant") {
    return (
      <img
        src="/images/logos/hiringant-logo.png"
        alt="HiringAnt logo"
        className="h-10 w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  if (slug === "prepowl") {
    return (
      <img
        src="/images/logos/prepowl.png"
        alt="PrepOwl logo"
        className="h-10 w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  if (slug === "ai-studio") {
    return (
      <img
        src="/images/logos/ai-studio.png"
        alt="AI Studio logo"
        className="h-[52px] w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  if (slug === "channel-agents") {
    return (
      <img
        src="/images/logos/channel-agents.png"
        alt="Channel Agents logo"
        className="h-[52px] w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  if (slug === "model-apis") {
    return (
      <img
        src="/images/logos/model-apis.png"
        alt="Model APIs logo"
        className="h-[56px] w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  return null;
};

const renderBigNumber = (num: string) => {
  if (num.includes("/")) {
    const [_, number] = num.split("/").map((s) => s.trim());
    return (
      <div className="flex flex-col items-end text-right select-none leading-none">
        <span className="font-mono text-[56px] font-black tracking-tighter text-zinc-700/60 group-hover:text-[#818cf8]/70 transition-colors duration-500">
          {number}
        </span>
      </div>
    );
  }
  const label = num.includes("·") ? num.split("·")[1].trim().toUpperCase() : "PARTNER";
  return (
    <div className="flex flex-col items-end text-right select-none leading-none">
      <span className="font-mono text-[9px] tracking-widest text-[#818cf8] uppercase font-semibold">{label}</span>
      <span className="font-mono text-[11px] font-bold tracking-wider text-amber-500 border border-amber-500/30 rounded-full px-2.5 py-1 bg-amber-500/5 mt-1.5 uppercase">
        NEW
      </span>
    </div>
  );
};

const getProductStats = (slug: string, originalMetas?: { num: string; numEm?: string; numTail?: string; label: string }[]) => {
  if (originalMetas && originalMetas.length > 0) {
    return originalMetas;
  }
  const fallbacks: Record<string, { num: string; numEm?: string; numTail?: string; label: string }[]> = {
    infrastructure: [
      { num: "", numEm: "99.99%", label: "Uptime guarantee" },
      { num: "", numEm: "10x", label: "Lower latency" },
      { num: "", numEm: "100%", label: "VPC ownership" },
    ],
    "agentic-ai": [
      { num: "", numEm: "85%", label: "Inboxes automated" },
      { num: "", numEm: "24/7", label: "Active execution" },
      { num: "", numEm: "30s", label: "Response SLA" },
    ],
    "core-ml": [
      { num: "", numEm: "2-4w", label: "Applied delivery" },
      { num: "", numEm: "98%+", label: "Accuracy mark" },
      { num: "", numEm: "Zero", label: "Data leak risk" },
    ],
    content: [
      { num: "", numEm: "10x", label: "Faster creative cycle" },
      { num: "", numEm: "3.2x", label: "Conversion boost" },
      { num: "", numEm: "100%", label: "Brand safety check" },
    ],
    automations: [
      { num: "", numEm: "40h", label: "Saved per builder / mo" },
      { num: "", numEm: "Zero", label: "Manual entry errors" },
      { num: "", numEm: "14+", label: "Platforms sync" },
    ],
    talent: [
      { num: "", numEm: "31K+", label: "Vetted AI builders" },
      { num: "", numEm: "48h", label: "Matching window" },
      { num: "", numEm: "Smart", label: "Escrow guarantee" },
    ],
  };

  return fallbacks[slug] || [
    { num: "", numEm: "100%", label: "Private & secure" },
    { num: "", numEm: "Self", label: "Hostable on day one" },
    { num: "", numEm: "Zero", label: "Licensing overhead" },
  ];
};

function InfoPanel({
  item,
  hrefBase,
  accent,
  techs,
}: {
  item: Product;
  hrefBase: string;
  accent: string;
  techs: string[];
}) {
  const customLogo = getCustomLogo(item.slug);
  const stats = getProductStats(item.slug, item.hero?.metas);

  return (
    <Link
      href={`/business/${hrefBase}/${item.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-zinc-800/80 bg-black text-white transition-all duration-500 hover:border-zinc-700/90 hover:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.5)]"
    >
      {/* Cinematic Top Hover Sweep Line */}
      <span className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#818cf8] via-[#a78bfa] to-[#c8763a] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" />

      {/* Content area */}
      <div className="flex flex-1 flex-col p-8 lg:p-9 justify-between">
        {/* Top block */}
        <div>
          {/* Top Row: Custom Logo on Left, Dynamic Index Pill on Right */}
          <div className="flex items-center justify-between">
            {customLogo ? (
              customLogo
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/50 text-[#818cf8] transition-all duration-300 group-hover:bg-[#818cf8]/10 group-hover:text-[#a78bfa] group-hover:scale-[1.03]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <path d={item.iconPath} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}

            {renderBigNumber(item.num)}
          </div>

          {/* Title — Bespoke Highlight Weight */}
          <h3 className="mt-6 font-display text-[27px] font-bold leading-[1.1] tracking-[-0.02em] text-white lg:text-[29px]">
            {item.name}
            <em className="not-italic italic text-[#818cf8] group-hover:text-[#a78bfa] transition-colors duration-300 ml-1">
              {item.nameEm}
            </em>
          </h3>

          {/* Description */}
          <p className="mt-3.5 text-[15.2px] leading-[1.65] text-white font-medium">
            {item.short}
          </p>

          {/* 3 Stats (Column Grid) */}
          <div className="grid grid-cols-3 gap-3 pt-4.5 pb-2.5 mt-5">
            {stats.map((meta, idx) => (
              <div key={idx} className="flex flex-col">
                <span className="font-display text-lg font-black text-white leading-none">
                  {meta.num}
                  <span className="text-[#818cf8] font-bold">{meta.numEm}</span>
                  {meta.numTail && <span className="text-[10px] text-zinc-400 font-mono ml-0.5">{meta.numTail}</span>}
                </span>
                <span className="text-[10.5px] text-zinc-400 mt-1.5 leading-tight font-medium">
                  {meta.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom block */}
        <div className="mt-5">
          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] font-medium text-zinc-300 border border-zinc-800/80 bg-zinc-900/40 rounded-full px-3 py-1 transition-all duration-300 group-hover:border-zinc-700/80 group-hover:bg-zinc-900 group-hover:text-zinc-100"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* CTA Monospace Link */}
          <div className="mt-6 flex">
            <span className="inline-flex items-center gap-2 font-mono text-[13px] font-bold text-[#818cf8] transition-colors duration-300 group-hover:text-[#a78bfa]">
              {item.cta}
              <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ======================= PLATFORM ICONS (reference style — clean SVG) ======================= */
function getPlatformIcons(slug: string, accent: string) {
  const iconWeb = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
  );
  const iconCloud = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
  );
  const iconSelf = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 15h6"/></svg>
  );
  const iconEdge = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  );
  const iconApi = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>
  );

  const map: Record<string, any[]> = {
    "edge-ai-box": [
      { icon: iconEdge, label: "Edge" },
      { icon: iconSelf, label: "On-prem" },
      { icon: <span style={{ color: accent }}>●</span>, label: "Air-gap" },
    ],
    hiringant: [
      { icon: iconWeb, label: "Web" },
      { icon: iconCloud, label: "Cloud" },
      { icon: iconApi, label: "ATS" },
    ],
    prepowl: [
      { icon: iconWeb, label: "Web" },
      { icon: iconSelf, label: "Self-host" },
      { icon: iconApi, label: "LMS" },
    ],
    "ai-studio": [
      { icon: iconApi, label: "API" },
      { icon: iconCloud, label: "VPC" },
      { icon: <span className="font-mono text-[10px] font-semibold">63</span>, label: "Models" },
    ],
    "channel-agents": [
      { icon: iconApi, label: "WhatsApp" },
      { icon: iconApi, label: "API" },
      { icon: iconCloud, label: "Cloud" },
    ],
    "model-apis": [
      { icon: iconApi, label: "REST" },
      { icon: iconCloud, label: "Paygo" },
      { icon: <span className="font-mono text-[10px]">∞</span>, label: "No expiry" },
    ],
    infrastructure: [
      { icon: iconSelf, label: "K8s" },
      { icon: iconCloud, label: "Multi-region" },
      { icon: <span className="text-[10px] font-bold" style={{color: accent}}>■</span>, label: "Private" },
    ],
    "agentic-ai": [
      { icon: iconCloud, label: "Multi-agent" },
      { icon: iconSelf, label: "Fine-tune" },
      { icon: iconApi, label: "SDK" },
    ],
    "core-ml": [
      { icon: <span className="text-[10px] font-bold">🧠</span>, label: "PyTorch" },
      { icon: iconSelf, label: "Custom" },
      { icon: <span className="text-[10px]">🔬</span>, label: "R&D" },
    ],
    content: [
      { icon: <span className="text-[10px]">🎨</span>, label: "Flux" },
      { icon: iconWeb, label: "Human+" },
      { icon: iconApi, label: "API" },
    ],
    automations: [
      { icon: <span className="text-[11px]">⚙︎</span>, label: "n8n" },
      { icon: iconCloud, label: "HubSpot" },
      { icon: iconApi, label: "Stripe" },
    ],
    talent: [
      { icon: <span className="text-[10px]">👥</span>, label: "31K+" },
      { icon: iconWeb, label: "Escrow" },
      { icon: <span className="text-[10px] font-bold">✓</span>, label: "On delivery" },
    ],
  };

  return map[slug] || [
    { icon: iconWeb, label: "Web" },
    { icon: iconCloud, label: "Cloud" },
    { icon: iconSelf, label: "Self-host" },
  ];
}

/* ======================= REFERENCE GEOMETRIC FOOTER =======================
   Faithful recreation of the colorful geometric band from the reference image.
   Layered shapes, dots, triangles, overlapping forms in the exact vibrant palette.
   ========================================================================== */
export function ReferenceGeometricFooter({ accent }: { accent: string }) {
  const cream = "#f3ede2";
  const orange = "#f97316";
  const blue = "#3b82f6";
  const violet = "#a855f7";
  const gold = "#fbbf24";
  const teal = "#14b8a6";

  return (
    <div aria-hidden className="relative h-[62px] w-full overflow-hidden rounded-b-3xl">
      {/* Dark base matching the card */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #0a0810, #100d1a)" }} />

      {/* Subtle grid of tiny dots (reference texture) */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(circle, #f3ede2 0.8px, transparent 0.8px)",
          backgroundSize: "11px 11px",
          backgroundPosition: "2px 3px",
        }}
      />

      {/* Main artistic geometric composition — closely matching reference density and playfulness */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 520 62"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Large overlapping cream circle (left) */}
        <circle cx="38" cy="31" r="19" fill={cream} opacity="0.95" />
        {/* Smaller overlapping cream circle */}
        <circle cx="58" cy="42" r="9" fill={cream} opacity="0.7" />

        {/* Orange cluster */}
        <circle cx="96" cy="22" r="7" fill={orange} />
        <circle cx="108" cy="31" r="4.5" fill={orange} opacity="0.9" />

        {/* Blue rounded rectangle / pill */}
        <rect x="125" y="21" width="28" height="11" rx="5.5" fill={blue} />
        {/* Small blue accent dot */}
        <circle cx="162" cy="27" r="3.5" fill={blue} opacity="0.85" />

        {/* Gold triangle (classic reference element) */}
        <polygon points="178,38 190,38 184,22" fill={gold} />

        {/* Violet circle overlapping */}
        <circle cx="208" cy="29" r="11" fill={violet} opacity="0.92" />
        <circle cx="220" cy="38" r="6" fill={violet} opacity="0.6" />

        {/* Teal small shapes */}
        <circle cx="248" cy="19" r="5" fill={teal} />
        <rect x="260" y="25" width="9" height="9" rx="2" fill={teal} opacity="0.85" />

        {/* Accent pill using item accent color (purple or amber) */}
        <rect x="282" y="23" width="22" height="8" rx="4" fill={accent} />

        {/* Cream square rotated (diamond) */}
        <rect x="318" y="20" width="11" height="11" rx="1.5" fill={cream} transform="rotate(12 323.5 25.5)" />

        {/* More dots and micro shapes for density (reference feel) */}
        <circle cx="345" cy="33" r="2.8" fill={gold} />
        <circle cx="355" cy="18" r="2.2" fill={cream} opacity="0.8" />
        <circle cx="368" cy="36" r="3.2" fill={orange} />

        {/* Right side cluster — blue + cream + violet */}
        <circle cx="395" cy="27" r="8" fill={blue} opacity="0.9" />
        <circle cx="408" cy="38" r="5" fill={cream} />
        <polygon points="425,40 435,40 430,28" fill={violet} opacity="0.85" />

        {/* Final right orange + gold micro elements */}
        <circle cx="452" cy="21" r="4" fill={orange} />
        <circle cx="465" cy="33" r="3" fill={gold} />
        <circle cx="480" cy="25" r="2.5" fill={cream} opacity="0.75" />

        {/* Very subtle diagonal line texture (like reference) */}
        <line x1="70" y1="12" x2="140" y2="48" stroke={cream} strokeWidth="0.6" opacity="0.15" />
        <line x1="300" y1="10" x2="370" y2="52" stroke={cream} strokeWidth="0.5" opacity="0.12" />
      </svg>

      {/* Soft inner glow at top edge of the band for depth */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)" }}
      />
    </div>
  );
}

/* ======================= TECH LABELS ======================= */
const DESIGNS: Record<string, { techs: string[] }> = {
  "edge-ai-box": { techs: ["NVIDIA H100", "CUDA", "TensorRT", "Air-Gap Ready"] },
  "hiringant": { techs: ["GPT-4o", "Next.js", "Stripe", "Greenhouse ATS"] },
  "prepowl": { techs: ["Llama 3.1 70B", "Pinecone", "Adaptive RAG"] },
  "ai-studio": { techs: ["63 Models", "AWS Private VPC", "Audit Logs"] },
  "channel-agents": { techs: ["WhatsApp API", "Meta", "Stripe", "Memory"] },
  "model-apis": { techs: ["Pay-as-you-go", "SDKs", "No Expiry"] },
  "infrastructure": { techs: ["Kubernetes", "Multi-Region", "Terraform"] },
  "agentic-ai": { techs: ["ClawBot", "Multi-Agent", "Fine-tuning"] },
  "core-ml": { techs: ["PyTorch", "Custom Datasets", "Applied R&D"] },
  "content": { techs: ["SDXL + Flux", "ffmpeg", "GPT-4o", "Human Review"] },
  "automations": { techs: ["HubSpot", "Stripe", "n8n / Zapier"] },
  "talent": { techs: ["31K+ Builders", "Smart Escrow", "Pay on Delivery"] },
};
