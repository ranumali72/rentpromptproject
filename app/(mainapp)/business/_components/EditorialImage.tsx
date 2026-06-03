"use client";

import React, { useState } from "react";

interface EditorialImageProps {
  slug: string;
  title: string;
  iconPath: string;
  isProducts: boolean;
  num: string;
}

export default function EditorialImage({ slug, title, iconPath, isProducts, num }: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative h-full w-full">
      {!failed && (
        <img
          src={`/images/${slug}.png`}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.015]"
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
