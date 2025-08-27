"use client";
import React, { useState } from "react";
import Image from "next/image";

function EarningCard({ title, value, tooltipMessage }) {
  return (
    <div className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative transform transition duration-500 hover:scale-105 hover:shadow-[var(--shadow-xl)] border border-[hsl(var(--border))]">
      <div className="flex items-center space-x-1">
        <span className="text-[hsl(var(--muted-foreground))] font-medium">{title}</span>
        <div className="relative group">
          <button className="flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="h-5 w-5 border-2 border-[hsl(var(--border))] rounded-full"
              fill="none"
            >
              <circle cx="12" cy="12" r="10" fill={title === "Balance" ? "hsl(var(--primary-foreground))" : "hsl(var(--card))"} />
              <text
                x="12"
                y="16"
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill={title === "Balance" ? "hsl(var(--card))" : "hsl(var(--foreground))"}
              >
                i
              </text>
            </svg>
          </button>
          {/* Tooltip */}
          <div className="absolute left-0 -top-8 w-max bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-xs rounded-md px-2 py-1 opacity-0 group-hover:opacity-100 transition duration-300 z-50">
            {tooltipMessage}
          </div>
        </div>
      </div>
      <div className="flex items-center mt-2 text-2xl font-bold text-[hsl(var(--foreground))] gap-1">
        {title !== "Balance" ? (
          <button className="bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--primary))] bg-clip-text text-transparent text-xs">
            Coming Soon
          </button>
        ) : (
          <>
            <div className="flex -rotate-45">
              <div className="motion-preset-stretch motion-duration-2000">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  width={36}
                  height={36}
                  alt="Coin"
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