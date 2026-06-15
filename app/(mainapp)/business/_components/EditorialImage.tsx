"use client";

import React, { useState } from "react";
import Image from "next/image";

interface EditorialImageProps {
  slug: string;
  title: string;
  iconPath: string;
  isProducts: boolean;
  num: string;
  priority?: boolean;
} 

const R2_BASE = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || "https://assets.rentprompts.com";

// CDN-hosted card images per product/service slug. Slugs without an entry fall
// back to the bundled R2 `/images/<slug>.png`.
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
  "prepowl": "https://assets.rentprompts.com/prepowl-image-fe1e3a70aff0.webp",
  "talent": "https://assets.rentprompts.com/talent-186fe0278166.webp",
};

export default function EditorialImage({ slug, title, iconPath, isProducts, num, priority = false }: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const imageSrc = CARD_IMAGES[slug] ?? `${R2_BASE}/images/${slug}.png`;

  return (
    <div className="relative h-full w-full">
      {!failed && (
        <Image
          src={imageSrc}
          alt={title}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          priority={priority}
          className="object-cover opacity-90 transition duration-700 group-hover:scale-[1.015]"
          onError={() => setFailed(true)}
        />
      )}

      {/* Fallback icon layer (shown when image fails or initially hidden) */}
      <div
        className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/30 to-black/60 p-8"
        style={{ display: failed ? "flex" : "none" }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/5 text-[#a78bfa]">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
            <path d={iconPath} />
          </svg>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
        <span>{isProducts ? "Product" : "Service"} / {num}</span>
        <span className="text-[#f59e0b]">Full details →</span>
      </div>
    </div>
  );
}
