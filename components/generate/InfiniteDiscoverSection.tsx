"use client";

import React, { useEffect, useState, useCallback, useRef, memo } from "react";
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

const InfiniteDiscoverSection = memo(function InfiniteDiscoverSection({
  className,
  onRemix,
}: InfiniteDiscoverSectionProps) {
  const [items, setItems] = useState<CommunityGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasFetchedRef = useRef(false);

  const load = useCallback(async (pageNum: number, replace: boolean) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    try {
      const data = await fetchTrendingGenerations(LIMIT, pageNum);
      const docs: CommunityGeneration[] = data.docs || [];
      const withImages = docs.filter((d) => !!d.imageUrl);

      if (replace) setItems(withImages);
      else setItems((prev) => [...prev, ...withImages]);

      setHasMore(data.hasNextPage ?? false);
    } catch {
      // silent — service already logs
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    load(1, true);
  }, [load]);

  // Scroll-based infinite load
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
      {/* pb-56 reserves space so the last row isn't hidden behind the input overlay */}
      <div className="px-3 sm:px-4 pt-14 sm:pt-16 pb-56">

        {/* ── Skeleton ─────────────────────────────────────────────── */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-[6px]">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden bg-white/[0.04] animate-pulse aspect-[3/4]"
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

        {/* ── Grid ──────────────────────────────────────────────────── */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-[6px]">
            {items.map((item, i) => (
              <DiscoverCard key={`${item.id}-${i}`} item={item} index={i} onRemix={onRemix} />
            ))}
          </div>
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
});

export default InfiniteDiscoverSection;

// ─── Individual card ─────────────────────────────────────────────────────────

interface CardProps {
  item: CommunityGeneration;
  index: number;
  onRemix?: (prompt: string, modelName: string, id: string) => void;
}

const DiscoverCard = memo(function DiscoverCard({ item, index, onRemix }: CardProps) {
  const [imgError, setImgError] = useState(false);

  const displayName = item.user?.user_name || item.creatorName || "Creator";
  const initials = displayName.slice(0, 2).toUpperCase();
  const avatarUrl =
    item.user?.profileImage && typeof item.user.profileImage === "object"
      ? (item.user.profileImage as { url: string }).url
      : typeof item.user?.profileImage === "string"
        ? item.user.profileImage
        : null;

  const handleClick = useCallback(() => {
    onRemix?.(item.prompt, item.modelName, item.id);
  }, [item.prompt, item.modelName, item.id, onRemix]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.35) }}
      onClick={handleClick}
      className="rounded-[10px] overflow-hidden group cursor-pointer border border-white/[0.04] hover:border-white/[0.12] transition-[border-color] duration-300"
    >
      {/* Fixed-ratio container — card always has height even if image fails */}
      <div className="relative w-full aspect-[3/4] bg-white/[0.04]">
        {!imgError && item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={displayName}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-white/10" />
          </div>
        )}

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
                  unoptimized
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
      </div>
    </motion.div>
  );
});
