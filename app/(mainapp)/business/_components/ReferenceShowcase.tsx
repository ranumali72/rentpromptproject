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
// Custom brand logos for items that have one. Heights are intentional per logo;
// next/image needs intrinsic dimensions, so we pass generous source dims and let
// the h-*/w-auto classes control the rendered size.
const CUSTOM_LOGOS: Record<string, { src: string; alt: string; cls: string }> = {
  "edge-ai-box": { src: "/images/logos/zone.png", alt: "Zone logo", cls: "h-12" },
  hiringant: { src: "/images/logos/hiringant-logo.png", alt: "HiringAnt logo", cls: "h-10" },
  prepowl: { src: "/images/logos/prepowl.png", alt: "PrepOwl logo", cls: "h-10" },
  "ai-studio": { src: "/images/logos/ai-studio.png", alt: "AI Studio logo", cls: "h-[52px]" },
  "channel-agents": { src: "/images/logos/channel-agents.png", alt: "Channel Agents logo", cls: "h-[52px]" },
  "model-apis": { src: "/images/logos/model-apis.png", alt: "Model APIs logo", cls: "h-[56px]" },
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

          {/* 3 Stats (Column Grid) — only when the item has authored metas */}
          {stats.length > 0 && (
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
          )}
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
  const itemTitle = `${item.name}${item.nameEm}`.trim();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      href={href}
      aria-label={`View ${itemTitle}`}
      className={`group relative flex aspect-[16/10] sm:aspect-[21/9] lg:aspect-auto lg:h-full w-full items-center justify-center overflow-hidden rounded-3xl bg-[#f8f8fc] border border-zinc-200/50 ${className}`}
    >
      {imgFailed ? (
        <DeviceGalleryFallback item={item} />
      ) : (
        /* Padding wrapper so the screenshot never touches the card edges —
           the image scales down to fit fully inside the padded area, no cropping */
        <div className="absolute inset-0 flex items-center justify-center p-6 lg:p-8">
          <Image
            src={`/images/${item.slug}.png`}
            alt={`${itemTitle} product showcase`}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="!relative !h-auto !w-auto max-h-full max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.025] rounded-xl shadow-[0_8px_40px_-8px_rgba(0,0,0,0.18)]"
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
