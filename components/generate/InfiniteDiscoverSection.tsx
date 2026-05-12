"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  fetchTrendingGenerations,
  CommunityGeneration,
} from "@/services/community/communityServices";

const LIMIT = 10;

interface InfiniteDiscoverSectionProps {
  className?: string;
  onRemix?: (prompt: string, modelName: string, id: string) => void;
}

export default function InfiniteDiscoverSection({
  className,
  onRemix,
}: InfiniteDiscoverSectionProps) {
  const [items, setItems] = useState<CommunityGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (pageNum: number, replace: boolean) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    try {
      const data = await fetchTrendingGenerations(LIMIT, pageNum);
      const docs: CommunityGeneration[] = data.docs || [];
      const withImages = docs.filter((d) => !!d.imageUrl);

      if (replace) setItems(withImages);
      else setItems((prev) => [...prev, ...withImages]);

      // Use the API's hasNextPage rather than guessing from doc count
      setHasMore(data.hasNextPage ?? false);
    } catch {
      // silent — service already logs
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    load(1, true);
  }, [load]);

  // Scroll-based infinite load — re-registers whenever gate conditions change
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !hasMore || loadingMore || loading) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight - scrollTop - clientHeight < 400) {
        const next = page + 1;
        setPage(next);
        load(next, false);
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [hasMore, loadingMore, loading, page, load]);

  return (
    <div
      ref={scrollRef}
      className={cn("overflow-y-auto no-scrollbar", className)}
    >
      {/* pb-56 reserves space so the last row isn't permanently hidden behind the input overlay */}
      <div className="px-3 sm:px-4 pt-14 sm:pt-16 pb-56">

        {/* ── Skeleton ─────────────────────────────────────────────── */}
        {loading && (
          <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-[6px]">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="break-inside-avoid mb-[6px] rounded-xl overflow-hidden bg-white/[0.04] animate-pulse"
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

        {/* ── Empty state ───────────────────────────────────────────── */}
        {!loading && items.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-24 text-muted-foreground">
            <Sparkles className="w-10 h-10 opacity-20" />
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-foreground/60">Nothing here yet</p>
              <p className="text-xs text-muted-foreground/70">
                Generate arts and publish it — community creations appear here after winning battles.
              </p>
            </div>
            <button
              onClick={() => load(1, true)}
              className="flex items-center gap-1.5 text-xs text-primary hover:underline mt-1"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        )}

        {/* ── Masonry grid ──────────────────────────────────────────── */}
        {!loading && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-[6px]"
          >
            {items.map((item, i) => (
              <MasonryCard key={`${item.id}-${i}`} item={item} index={i} onRemix={onRemix} />
            ))}
          </motion.div>
        )}

        {/* ── Loading more spinner ──────────────────────────────────── */}
        {loadingMore && (
          <div className="flex justify-center mt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading more…
            </div>
          </div>
        )}

        {/* ── End of feed ───────────────────────────────────────────── */}
        {!hasMore && items.length > 0 && !loadingMore && (
          <p className="text-center text-xs text-muted-foreground/50 py-6">
            You've seen it all ✨
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Individual masonry card ─────────────────────────────────────────────────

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
      ? (item.user.profileImage as { url: string }).url
      : typeof item.user?.profileImage === "string"
        ? item.user.profileImage
        : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.35) }}
      onClick={() => onRemix?.(item.prompt, item.modelName, item.id)}
      className="break-inside-avoid mb-[6px] relative overflow-hidden rounded-[10px] group cursor-pointer border border-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
    >
      <Image
        src={item.imageUrl}
        alt={displayName}
        width={400}
        height={600}
        className="w-full h-auto object-cover block"
        loading="lazy"
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                width={18}
                height={18}
                className="w-[18px] h-[18px] rounded-full object-cover shrink-0 border border-white/20"
              />
            ) : (
              <div className="w-[18px] h-[18px] rounded-full bg-primary/70 flex items-center justify-center shrink-0 border border-white/20">
                <span className="text-[7px] font-bold text-white">{initials}</span>
              </div>
            )}
            <span className="text-[10px] font-medium text-white/90 truncate leading-none">
              {displayName}
            </span>
          </div>
          {item.modelName && (
            <span className="text-[9px] font-medium text-white/50 bg-white/10 px-1.5 py-0.5 rounded-full border border-white/10 shrink-0 truncate max-w-[72px]">
              {item.modelName}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
