"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PRODUCTS, SERVICES, type Product } from "../_data";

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
  const showcaseItems = items.slice(0, 6);

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      {showcaseItems.map((item, index) => {
        const accent = item.pill ? "#f59e0b" : "#a78bfa";
        // Even index: image left (col-span-2), card right (col-span-1)
        // Odd index: card left (col-span-1), image right (col-span-2)
        const imageFirst = index % 2 === 0;

        return (
          // Each row is its own 3-col grid — image always renders first in DOM
          // so on mobile (single col) it's always: image → card, image → card
          <div key={item.slug} className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
            {/* Image — always first in DOM = always on top on mobile */}
            <LightDeviceGallery
              item={item}
              kind={kind}
              className={imageFirst ? "lg:col-span-2 lg:order-1" : "lg:col-span-2 lg:order-2"}
              priority={index < 2}
            />
            {/* Info card — always second in DOM = always below image on mobile */}
            <DarkAppCard
              item={item}
              kind={kind}
              accent={accent}
              className={imageFirst ? "lg:col-span-1 lg:order-2" : "lg:col-span-1 lg:order-1"}
            />
          </div>
        );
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
    <div className="flex flex-col gap-6 lg:gap-7">
      {items.map((item, index) => {
        const accent = item.pill ? "#f59e0b" : "#a78bfa";
        const imageFirst = index % 2 === 0;

        return (
          <div key={item.slug} className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
            <LightDeviceGallery
              item={item}
              kind={kind}
              className={imageFirst ? "lg:col-span-2 lg:order-1" : "lg:col-span-2 lg:order-2"}
              priority={index < 2}
            />
            <DarkAppCard
              item={item}
              kind={kind}
              accent={accent}
              className={imageFirst ? "lg:col-span-1 lg:order-2" : "lg:col-span-1 lg:order-1"}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
   DARK APP CARD — Refined to match the reference card exactly
   (logo circle, Explore, title, description, Technology + icons, geometric footer)
   ============================================================================ */
// Custom brand logos for items that have one. Heights are intentional per logo;
// next/image needs intrinsic dimensions, so we pass generous source dims and let
// the h-*/w-auto classes control the rendered size.
const R2_BASE = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || "https://assets.rentprompts.com";

const CARD_IMAGES: Record<string, string> = {
  "model-apis": "https://assets.rentprompts.com/model-apis-af241b45fab0.webp",
  infrastructure: "https://assets.rentprompts.com/infrastructure-6448cdf538a7.webp",
  hiringant: "https://assets.rentprompts.com/hiringant-195aa573a5fc.webp",
  "edge-ai-box": "https://assets.rentprompts.com/edge-ai-box-457f38cdc9e2.webp",
  "core-ml": "https://assets.rentprompts.com/core-ml-eeec30e8a085.webp",
  content: "https://assets.rentprompts.com/content-ad97dcd9c133.webp",
  "channel-agents": "https://assets.rentprompts.com/channel-agents-cf52f56d901b.webp",
  automations: "https://assets.rentprompts.com/automations-83e6f930da02.webp",
  "ai-studio": "https://assets.rentprompts.com/ai-studio-3399b6e0d534.webp",
  "agentic-ai": "https://assets.rentprompts.com/agentic-ai-4d196a33d928.webp",
  prepowl: "https://assets.rentprompts.com/prepowl-image-fe1e3a70aff0.webp",
  talent: "https://assets.rentprompts.com/talent-186fe0278166.webp",
};

const CUSTOM_LOGOS: Record<string, { src: string; alt: string; cls: string }> = {
  "edge-ai-box": { src: "https://assets.rentprompts.com/zone-e53ec91e4643.webp", alt: "Zone logo", cls: "h-12" },
  hiringant: { src: "https://assets.rentprompts.com/hiringant-logo-2acde801e9ab.webp", alt: "HiringAnt logo", cls: "h-10" },
  prepowl: { src: "https://assets.rentprompts.com/prepowl-1b07d706f5d5.webp", alt: "PrepOwl logo", cls: "h-10" },
  "ai-studio": { src: "https://assets.rentprompts.com/ai-studio-a52a5de2bef4.webp", alt: "AI Studio logo", cls: "h-[52px]" },
  "channel-agents": { src: "https://assets.rentprompts.com/channel-agents-9221a2f7e8b6.webp", alt: "Channel Agents logo", cls: "h-[52px]" },
  "model-apis": { src: "https://assets.rentprompts.com/model-apis-aedc3fac74fb.webp", alt: "Model APIs logo", cls: "h-[56px]" },
};

const getCustomLogo = (slug: string) => {
  const logo = CUSTOM_LOGOS[slug];
  if (!logo) return null;
  return (
    <Image
      src={logo.src}
      alt={logo.alt}
      width={200}
      height={56}
      className={`${logo.cls} w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]`}
    />
  );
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

// Stats come straight from each item's authored hero.metas in _data.ts — no
// fabricated numbers. Items without metas simply render no stats row.
const getProductStats = (originalMetas?: { num: string; numEm?: string; numTail?: string; label: string }[]) =>
  originalMetas && originalMetas.length > 0 ? originalMetas : [];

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
  const stats = getProductStats(item.hero?.metas);

  return (
    <Link
      href={href}
      className={`group relative flex flex-col overflow-hidden rounded-[20px] border border-zinc-800/80 bg-black text-white transition-all duration-500 hover:border-zinc-700/90 hover:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.5)] lg:h-full ${className}`}
    >
      {/* Cinematic Top Hover Sweep Line */}
      <span className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#818cf8] via-[#a78bfa] to-[#c8763a] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" />

      {/* Content area */}
      <div className="flex flex-col p-7 lg:p-9 lg:flex-1 lg:justify-between">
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
          <h3 className="mt-4 lg:mt-6 font-display text-[22px] lg:text-[29px] font-bold leading-[1.1] tracking-[-0.02em] text-white">
            {item.name}
            <em className="not-italic italic text-[#818cf8] group-hover:text-[#a78bfa] transition-colors duration-300 ml-1">
              {item.nameEm}
            </em>
          </h3>

          {/* Description */}
          <p className="mt-3 text-[14px] lg:text-[15.2px] leading-[1.6] text-white/80 lg:text-white font-medium">
            {item.short}
          </p>

          {/* Stats — desktop only, hidden on mobile to keep card compact */}
          {stats.length > 0 && (
            <div className="hidden lg:grid grid-cols-3 gap-3 pt-4 pb-2 mt-5">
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
          )}
        </div>

        {/* Bottom block */}
        <div className="mt-4">
          {/* Tags — deployment tags (On-prem, White-label etc) get a purple tint */}
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => {
              const isDeployment = ["On-prem", "Self-hosted", "White-label", "Air-gapped", "On-cloud", "Cloud", "On demand"].includes(tag);
              return (
                <span
                  key={tag}
                  className={`font-mono text-[11px] font-medium rounded-full px-3 py-1 transition-all duration-300 ${
                    isDeployment
                      ? "text-[#a78bfa] border border-[#a78bfa]/30 bg-[#a78bfa]/[0.07] group-hover:border-[#a78bfa]/50 group-hover:bg-[#a78bfa]/[0.12]"
                      : "text-zinc-300 border border-zinc-800/80 bg-zinc-900/40 group-hover:border-zinc-700/80 group-hover:bg-zinc-900 group-hover:text-zinc-100"
                  }`}
                >
                  {tag}
                </span>
              );
            })}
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
  priority = false,
}: {
  item: Product;
  kind: Kind;
  className?: string;
  priority?: boolean;
}) {
  const href = `/business/${kind}/${item.slug}`;
  const itemTitle = `${item.name}${item.nameEm}`.trim();
  const [imgFailed, setImgFailed] = useState(false);
  const imageSrc = CARD_IMAGES[item.slug] ?? `${R2_BASE}/images/${item.slug}.png`;

  return (
    <Link
      href={href}
      aria-label={`View ${itemTitle}`}
      className={`group relative w-full overflow-hidden rounded-3xl bg-white border border-zinc-200/50 ${className}`}
      // All product images are 1672×941 (exactly 16:9) — match container to avoid any dead space
      style={{ aspectRatio: "16 / 9" }}
    >
      {imgFailed ? (
        <DeviceGalleryFallback item={item} />
      ) : (
        // Inner padding wrapper keeps image from touching the rounded corners
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-3xl">
          <Image
            src={imageSrc}
            alt={`${itemTitle} product showcase`}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            priority={priority}
            // object-cover: all images are 16:9, container is 16:9 → perfect fill, no gaps, no distortion
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            onError={() => setImgFailed(true)}
          />
        </div>
      )}
    </Link>
  );
}

function DeviceGalleryFallback({ item }: { item: Product }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-zinc-50 to-zinc-100 p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-300 bg-white text-zinc-700">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d={item.iconPath} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className="font-display text-[22px] font-semibold tracking-tight text-zinc-800">
        {item.name}
        <em className="not-italic italic text-[#7c5cde]">{item.nameEm}</em>
      </span>
    </div>
  );
}
