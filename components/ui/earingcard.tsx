"use client";
import React, { useState } from "react";
import Image from "next/image";

function EarningCard({ title, value, tooltipMessage }) {
  return (
    <div className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative transform transition duration-500 hover:scale-105 hover:shadow-[var(--shadow-xl)] border border-[hsl(var(--border))]">
      <div className="flex items-center space-x-1">
        <span className="text-[hsl(var(--muted-foreground))] font-medium">{title}</span>
      </div>
      <div className="flex items-center mt-2 text-2xl font-bold text-[hsl(var(--foreground))] gap-1">
        {title !== "Balance" ? (
          <span className="z-20 inline-flex items-center rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs md:text-sm font-semibold px-2.5 py-0.5 shadow-md shadow-black/20 ring-1 ring-white/20">
            Coming Soon
          </span>
        ) : (
          <>
            <div className="flex -rotate-45">
              <div className="motion-preset-stretch motion-duration-2000">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  width={36}
                  height={36}
                  alt="Coin"
                  priority
                />
              </div>
            </div>
            {value}
          </>
        )}
      </div>
    </div>
  );
}

export default EarningCard;