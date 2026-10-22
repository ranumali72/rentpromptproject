"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Crown, Trophy, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getProfileImageUrl } from "@/lib/utils";
import { fetchLeaderboardStats, LeaderboardUser } from "@/services/community/communityServices";
import { useInViewOnce } from "@/hooks/useInViewOnce";

const EARNER_COUNT = 6;

// Per-rank medal styling. The top three read as a podium (gold / silver / bronze);
// everyone else gets a quiet neutral ring so the winners stand out.
type RankStyle = {
  ring: string;
  glow: string;
  chip: string;
  label: string;
};

const RANKS: RankStyle[] = [
  {
    ring: "ring-2 ring-amber-300/80",
    glow: "shadow-[0_0_28px_-2px_rgba(251,191,36,0.55)]",
    chip: "bg-gradient-to-br from-amber-200 to-yellow-500 text-amber-950",
    label: "text-amber-300",
  },
  {
    ring: "ring-2 ring-slate-200/70",
    glow: "shadow-[0_0_22px_-4px_rgba(226,232,240,0.45)]",
    chip: "bg-gradient-to-br from-slate-100 to-slate-400 text-slate-900",
    label: "text-slate-200",
  },
  {
    ring: "ring-2 ring-orange-300/70",
    glow: "shadow-[0_0_22px_-4px_rgba(251,146,60,0.45)]",
    chip: "bg-gradient-to-br from-orange-200 to-amber-600 text-orange-950",
    label: "text-orange-300",
  },
];

const DEFAULT_RANK: RankStyle = {
  ring: "ring-1 ring-border/70",
  glow: "",
  chip: "bg-secondary text-muted-foreground",
  label: "text-muted-foreground",
};

const CoinIcon = () => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="Joule"
    width={14}
    height={14}
    className="h-3.5 w-3.5"
  />
);

const TopEarnerWidget = () => {
  const [earners, setEarners] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Below the fold on the home page (after the counter and the product reel):
  // load when the user approaches it rather than on mount. The skeleton row
  // below reserves the widget's height until then.
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldLoad = useInViewOnce(sectionRef);

  useEffect(() => {
    if (!shouldLoad) return;
    const load = async () => {
      setLoading(true);
      try {
        const result = await fetchLeaderboardStats("earners", "all", EARNER_COUNT, 1, "all");
        setEarners(result?.success ? (result.data as LeaderboardUser[]) : []);
      } catch (error) {
        console.error("Failed to load top earners:", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [shouldLoad]);

  if (!loading && earners.length === 0) return null;

  return (
    <section ref={sectionRef} className="pb-10 sm:pb-16">
      <div className="mx-auto max-w-7xl px-6">
        {/* Gradient-border shell: a 1px gold→violet frame around the dark panel,
            for a premium "framed" edge that a flat border can't give. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="group relative rounded-[26px] bg-gradient-to-br from-amber-300/40 via-primary/25 to-purple-500/20 p-px shadow-[0_20px_60px_-25px_rgba(124,58,237,0.5)]"
        >
          <div className="relative overflow-hidden rounded-[25px] bg-[#0c0714] px-5 py-6 sm:px-8 sm:py-7">
            {/* Ambient light: a warm gold wash top-left, a cool violet wash
                bottom-right, plus a faint top sheen. */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
            <div className="pointer-events-none absolute -right-24 -bottom-28 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

            <div className="relative flex flex-col gap-6">
              {/* Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-600 shadow-[0_6px_20px_-6px_rgba(251,191,36,0.7)]">
                    <Trophy className="h-5 w-5 text-amber-950" />
                  </span>
                  <div>
                    <p className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-sm font-black uppercase tracking-[0.18em] text-transparent">
                      All-Time Top Earners
                    </p>
                    <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                      The creators earning most across bounties, battles, remixes &amp; games
                    </p>
                  </div>
                </div>

                <Link
                  href="/community?source=all&period=all#leaderboard"
                  className="group/btn hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-foreground/90 backdrop-blur transition-all hover:border-amber-300/40 hover:bg-white/10 hover:text-white sm:inline-flex"
                >
                  View leaderboard
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </div>

              {/* Earners */}
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-6 sm:gap-4 sm:overflow-visible sm:pb-0">
                {loading
                  ? Array.from({ length: EARNER_COUNT }).map((_, i) => (
                      <div
                        key={i}
                        className="flex w-[120px] shrink-0 flex-col items-center gap-2.5 rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-4 sm:w-auto"
                      >
                        <div className="h-16 w-16 animate-pulse rounded-full bg-muted/60" />
                        <div className="h-3 w-16 animate-pulse rounded bg-muted/60" />
                        <div className="h-4 w-14 animate-pulse rounded-full bg-muted/60" />
                      </div>
                    ))
                  : earners.map((earner, i) => {
                      const rank = RANKS[i] ?? DEFAULT_RANK;
                      const isFirst = i === 0;
                      return (
                        <motion.div
                          key={earner.id}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.35, delay: i * 0.06, ease: "easeOut" }}
                          className="shrink-0"
                        >
                          <Link
                            href={`/users/${earner.name}`}
                            className={cn(
                              "flex w-[120px] flex-col items-center gap-2.5 rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-white/15 hover:bg-white/[0.06] sm:w-auto",
                              isFirst && "border-amber-300/20 bg-amber-400/[0.06]"
                            )}
                          >
                            <div className="relative">
                              {isFirst && (
                                <Crown className="absolute -top-4 left-1/2 h-5 w-5 -translate-x-1/2 fill-amber-300 text-amber-300 drop-shadow-[0_2px_6px_rgba(251,191,36,0.6)]" />
                              )}
                              <Avatar className={cn("h-16 w-16", rank.ring, rank.glow)}>
                                <AvatarImage
                                  src={getProfileImageUrl(earner.avatar)}
                                  className="object-cover"
                                />
                                <AvatarFallback className="bg-secondary text-sm font-bold text-secondary-foreground">
                                  {earner.name?.charAt(0)?.toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                              {/* Rank medal */}
                              <span
                                className={cn(
                                  "absolute -bottom-1.5 left-1/2 flex h-6 min-w-6 -translate-x-1/2 items-center justify-center rounded-full px-1.5 text-[11px] font-black shadow-md ring-2 ring-[#0c0714]",
                                  rank.chip
                                )}
                              >
                                {i + 1}
                              </span>
                            </div>

                            <span className="mt-1 w-full truncate text-sm font-bold text-foreground">
                              {earner.name}
                            </span>

                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/20">
                              {earner.earnings.toLocaleString()}
                              <CoinIcon />
                            </span>
                          </Link>
                        </motion.div>
                      );
                    })}
              </div>

              {/* Mobile-only view-all (the header button is hidden on small screens) */}
              <Link
                href="/community?source=all&period=all#leaderboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-foreground/90 transition-colors hover:bg-white/10 sm:hidden"
              >
                View full leaderboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TopEarnerWidget;
