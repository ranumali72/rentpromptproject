"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import Image from "next/image";
import {
  fetchCommunityGenerations,
  fetchTrendingGenerations,
  CommunityGeneration,
} from "@/services/community/communityServices";
import { join } from "path";

type Filter = "newest" | "trending";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "newest", label: "✨ Newest" },
  { id: "trending", label: "🔥 Trending" },
];

interface GenerateMasonryGalleryProps {
  initialTrending?: CommunityGeneration[];
  onRemix?: (prompt: string, modelName: string, id: string) => void;
}

export default function GenerateMasonryGallery({ initialTrending = [], onRemix }: GenerateMasonryGalleryProps) {
  const [items, setItems] = useState<CommunityGeneration[]>(initialTrending.filter(d => !!d.imageUrl));
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>("trending");
  const mountFetchedRef = useRef(false);

  console.log("masonary initial trending:", initialTrending)
  console.log("items:", items)

  const load = useCallback(
    async (filterKey: Filter) => {
      setLoading(true);
      setLoadFailed(false);

      try {
        const data =
          filterKey === "trending"
            ? await fetchTrendingGenerations(15, 1)
            : await fetchCommunityGenerations(1, 15);

        const docs: CommunityGeneration[] = data.docs || [];
        const withImages = docs.filter((d) => !!d.imageUrl);

        setItems(withImages);
        if (withImages.length === 0) setLoadFailed(true);
      } catch {
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Always fetch fresh data on mount so the gallery reflects current published items,
  // even when SSR served a cached empty response. SSR data is shown immediately as
  // the initial state and gets replaced once the live fetch completes.
  useEffect(() => {
    if (mountFetchedRef.current) return;
    mountFetchedRef.current = true;
    load("trending");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  return (
    <section className="w-full pt-2 pb-8 md:px-4">
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-1 h-5 rounded-full bg-primary" />
          <h2 className="text-base font-bold text-foreground">Discover</h2>
          <span className="text-xs text-muted-foreground hidden sm:inline">
            · Community creations
          </span>
        </div>

        {/* Filter pills */}
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                if (filter === f.id) return;
                setFilter(f.id);
                setLoadFailed(false);
                load(f.id);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                filter === f.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-secondary/50 text-muted-foreground border border-border/40 hover:text-foreground hover:border-border"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skeleton — Tailwind columns-N is immune to globals.css .grid override */}
      {loading && (
        <div className="columns-2 sm:columns-3 lg:columns-5 gap-[6px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="break-inside-avoid mb-[6px] rounded-2xl overflow-hidden bg-secondary/40 animate-pulse"
              style={{
                height:
                  i % 4 === 0
                    ? "220px"
                    : i % 4 === 1
                      ? "160px"
                      : i % 4 === 2
                        ? "260px"
                        : "180px",
              }}
            />
          ))}
        </div>
      )}

      {/* Empty / error state */}
      {!loading && items.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-muted-foreground">
          <Sparkles className="w-10 h-10 opacity-20" />
          <div className="text-center space-y-1">
            <p className="text-sm font-medium text-foreground/60">
              {loadFailed ? "Couldn't load creations" : "Nothing here yet"}
            </p>
            <p className="text-xs text-muted-foreground/70">
              {loadFailed
                ? "Check your connection and try again."
                : "Generate something and publish it — creations appear here after winning battles."}
            </p>
          </div>
          <button
            onClick={() => load(filter)}
            className="flex items-center gap-1.5 text-xs text-primary hover:underline mt-1"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </button>
        </div>
      )}

      {/* Masonry — Tailwind columns-N (not .grid), safe from globals.css override */}
      {!loading && items.length > 0 && (
        <div className="columns-2 sm:columns-3 lg:columns-5 gap-[6px]">
          {items.map((item, i) => (
            <MasonryCard
              key={`${item.id}-${i}`}
              item={item}
              index={i}
              onRemix={onRemix}
            />
          ))}
        </div>
      )}


    </section>
  );
}

// ─── Individual card ────────────────────────────────────────────────────────

interface CardProps {
  item: CommunityGeneration;
  index: number;
  onRemix?: (prompt: string, modelName: string, id: string) => void;
}

function MasonryCard({ item, index, onRemix }: CardProps) {
  if (!item.imageUrl) return null;

  const displayName = item.user?.user_name || item.creatorName || "Creator";
  const initials = displayName.slice(0, 2).toUpperCase();
  const avatarUrl =
    item.user?.profileImage && typeof item.user.profileImage === "object"
      ? item.user.profileImage.url
      : typeof item.user?.profileImage === "string"
      ? item.user.profileImage
      : null;

  return (
    <div
      onClick={() => {
        // Dispatch global event so existing MultiGenChatbot listener still works
        window.dispatchEvent(new CustomEvent("generate-remix", {
          detail: { prompt: item.prompt, modelName: item.modelName, id: item.id },
        }));
        // Also call callback prop if provided
        onRemix?.(item.prompt, item.modelName, item.id);
      }}
      className="break-inside-avoid mb-[6px] relative overflow-hidden rounded-[10px] group cursor-pointer border border-white/[0.04] hover:border-white/10 transition-all duration-300 animate-in fade-in zoom-in-95"
      style={{ animationFillMode: 'both', animationDelay: `${Math.min(index * 50, 400)}ms` }}
    >
      {/* Image */}
      <Image
        src={item.imageUrl}
        alt={displayName}
        width={400}
        height={600}
        className="w-full h-auto object-cover block"
        priority={index < 6}
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 20vw, 20vw"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />

      {/* Hover overlay — creator info + model badge */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Creator */}
          <div className="flex items-center gap-1.5 min-w-0">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                width={20}
                height={20}
                unoptimized
                className="w-5 h-5 rounded-full object-cover shrink-0 border border-white/20"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-primary/70 flex items-center justify-center shrink-0 border border-white/20">
                <span className="text-[8px] font-bold text-white">{initials}</span>
              </div>
            )}
            <span className="text-[11px] font-medium text-white/90 truncate leading-none">
              {displayName}
            </span>
          </div>

          {/* Model name badge */}
          {item.modelName && (
            <span className="text-[9px] font-medium text-white/60 bg-white/10 px-1.5 py-0.5 rounded-full border border-white/10 shrink-0 truncate max-w-[80px]">
              {item.modelName}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
