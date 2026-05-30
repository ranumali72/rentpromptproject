"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS, SERVICES, type Product } from "../_data";
import { ReferenceGeometricFooter } from "./CatalogueRevamp";
import { motion } from "motion/react";

/**
 * ReferenceShowcase
 * 
 * New showcase system built to match the actual editorial grid language
 * from the reference (light multi-device mockup blocks + dark info cards
 * arranged in a curated, balanced, non-mechanical way).
 * 
 * This replaces the old rigid alternating-row approach.
 */

type Kind = "products" | "services";

interface ReferenceShowcaseProps {
  kind: Kind;
  variant?: "teaser" | "full";
  limit?: number;
}

export default function ReferenceShowcase({ kind, variant = "full", limit }: ReferenceShowcaseProps) {
  const allItems = kind === "products" ? PRODUCTS : SERVICES;
  const items = typeof limit === "number" ? allItems.slice(0, limit) : allItems;

  // For teaser variant on the main business page, we use a curated mixed layout
  // that closely follows the spirit of the reference grid.
  if (variant === "teaser") {
    return <CuratedMixedGrid items={items} kind={kind} />;
  }

  // Full catalogue view — still premium, with occasional light mockup highlights
  return <FullCatalogueGrid items={items} kind={kind} />;
}

/* ============================================================================
   CURATED MIXED GRID — Matches the reference editorial showcase structure
   Light device galleries + dark cards in balanced, varied placements.
   ============================================================================ */
function CuratedMixedGrid({ items, kind }: { items: Product[]; kind: Kind }) {
  // For the teaser we deliberately curate a small, high-impact selection
  // that mirrors the reference's mix of light mockups and dark cards.
  const showcaseItems = items.slice(0, 6);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
      {showcaseItems.map((item, index) => {
        const accent = item.pill ? "#f59e0b" : "#a78bfa";
        const isEvenRow = index % 2 === 0;

        if (isEvenRow) {
          return (
            <React.Fragment key={item.slug}>
              {/* Showcase Card - 2 Columns (66.6%) */}
              <LightDeviceGallery
                item={item}
                kind={kind}
                className="lg:col-span-2"
              />
              {/* Info Card - 1 Column (33.3%) */}
              <DarkAppCard
                item={item}
                kind={kind}
                accent={accent}
                className="lg:col-span-1"
              />
            </React.Fragment>
          );
        } else {
          return (
            <React.Fragment key={item.slug}>
              {/* Info Card - 1 Column (33.3%) */}
              <DarkAppCard
                item={item}
                kind={kind}
                accent={accent}
                className="lg:col-span-1"
              />
              {/* Showcase Card - 2 Columns (66.6%) */}
              <LightDeviceGallery
                item={item}
                kind={kind}
                className="lg:col-span-2"
              />
            </React.Fragment>
          );
        }
      })}
    </div>
  );
}

/* ============================================================================
   FULL CATALOGUE GRID — Premium grid for /business/products and /services
   Still mixes light mockups occasionally for visual interest.
   ============================================================================ */
function FullCatalogueGrid({ items, kind }: { items: Product[]; kind: Kind }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
      {items.map((item, index) => {
        const accent = item.pill ? "#f59e0b" : "#a78bfa";
        const isEvenRow = index % 2 === 0;

        if (isEvenRow) {
          return (
            <React.Fragment key={item.slug}>
              {/* Showcase Card - 2 Columns (66.6%) */}
              <LightDeviceGallery
                item={item}
                kind={kind}
                className="lg:col-span-2"
              />
              {/* Info Card - 1 Column (33.3%) */}
              <DarkAppCard
                item={item}
                kind={kind}
                accent={accent}
                className="lg:col-span-1"
              />
            </React.Fragment>
          );
        } else {
          return (
            <React.Fragment key={item.slug}>
              {/* Info Card - 1 Column (33.3%) */}
              <DarkAppCard
                item={item}
                kind={kind}
                accent={accent}
                className="lg:col-span-1"
              />
              {/* Showcase Card - 2 Columns (66.6%) */}
              <LightDeviceGallery
                item={item}
                kind={kind}
                className="lg:col-span-2"
              />
            </React.Fragment>
          );
        }
      })}
    </div>
  );
}

/* ============================================================================
   DARK APP CARD — Refined to match the reference card exactly
   (logo circle, Explore, title, description, Technology + icons, geometric footer)
   ============================================================================ */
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

function DarkAppCard({
  item,
  kind,
  accent,
  className = "",
}: {
  item: Product;
  kind: Kind;
  accent: string;
  className?: string;
}) {
  const href = `/business/${kind}/${item.slug}`;
  const customLogo = getCustomLogo(item.slug);
  const stats = getProductStats(item.slug, item.hero?.metas);

  return (
    <Link
      href={href}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-zinc-800/80 bg-black text-white transition-all duration-500 hover:border-zinc-700/90 hover:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.5)] ${className}`}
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

/* ============================================================================
   LIGHT DEVICE GALLERY — The cream multi-device mockup blocks from the reference
   ============================================================================ */
function LightDeviceGallery({
  item,
  kind,
  className = "",
}: {
  item: Product;
  kind: Kind;
  className?: string;
}) {
  const href = `/business/${kind}/${item.slug}`;

  return (
    <Link
      href={href}
      className={`group relative flex aspect-[16/10] sm:aspect-[21/9] lg:aspect-auto lg:h-full w-full items-center justify-center overflow-hidden rounded-3xl bg-white border border-zinc-200/50 ${className}`}
    >
      <img
        src={`/images/${item.slug}.png`}
        alt={`${item.name} showcase`}
        className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.025]"
      />
    </Link>
  );
}

/* ---------------- Device Frame Components (reference-grade) ---------------- */

function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`group/phone relative w-[106px] overflow-hidden rounded-[2.4rem] border-[6px] border-[#111] bg-[#111] shadow-[0_20px_50px_-12px_rgb(0,0,0,0.4)] transition-transform duration-500 lg:w-[116px] ${className}`}>
      {/* Inner bezel */}
      <div className="absolute inset-[4px] rounded-[1.9rem] border border-white/8" />
      {/* Camera dot */}
      <div className="absolute left-1/2 top-[10px] z-10 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-black ring-1 ring-white/30" />
      {/* Screen */}
      <div className="relative aspect-[9/19.2] overflow-hidden bg-[#050505]">
        {children}
      </div>
      {/* Home indicator */}
      <div className="absolute bottom-[7px] left-1/2 z-10 h-[3.5px] w-10 -translate-x-1/2 rounded-full bg-white/25" />
    </div>
  );
}

function TabletFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`group/tablet relative w-[152px] overflow-hidden rounded-[1.65rem] border-[7px] border-[#111] bg-[#111] shadow-[0_25px_60px_-15px_rgb(0,0,0,0.45)] transition-transform duration-500 lg:w-[172px] ${className}`}>
      <div className="absolute inset-[5px] rounded-[0.95rem] border border-white/8" />
      {/* Camera */}
      <div className="absolute right-[14px] top-[11px] z-10 h-1 w-1 rounded-full bg-black ring-1 ring-white/30" />
      <div className="relative aspect-[4/3] overflow-hidden bg-[#050505]">
        {children}
      </div>
      {/* Bottom speaker bar */}
      <div className="absolute bottom-[6px] left-1/2 z-10 h-0.5 w-7 -translate-x-1/2 rounded-full bg-white/20" />
    </div>
  );
}

/* ---------------- Platform Icons (kept from previous good work) ---------------- */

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
      { icon: <span className="text-[10px] font-bold" style={{ color: accent }}>●</span>, label: "Air-gap" },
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
      { icon: <span className="text-[10px] font-bold" style={{ color: accent }}>■</span>, label: "Private" },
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
