"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Crown, Trophy, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getProfileImageUrl } from "@/lib/utils";
import { fetchLeaderboardStats, LeaderboardUser } from "@/services/community/communityServices";
import { useInViewOnce } from "@/hooks/useInViewOnce";

const EARNER_COUNT = 6;

const RANK_RING = [
  "border-yellow-400 shadow-[0_0_16px_rgba(234,179,8,0.3)]",
  "border-gray-300",
  "border-orange-700",
];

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
    <section ref={sectionRef} className="pb-8 sm:pb-12">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-r from-card via-secondary/40 to-card px-5 py-5 sm:px-8"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-yellow-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 shrink-0 fill-yellow-400 text-yellow-400" />
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.15em] text-yellow-500/90">
                    All-Time Top Earners
                  </p>
                  <p className="hidden text-xs text-muted-foreground sm:block">
                    Across bounties, battles, remixes &amp; games
                  </p>
                </div>
              </div>

              <Link href="/community?source=all&period=all#leaderboard">
                <Button variant="outline" size="sm" className="shrink-0 gap-1.5 rounded-full">
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar sm:grid sm:grid-cols-6 sm:gap-3">
              {loading
                ? Array.from({ length: EARNER_COUNT }).map((_, i) => (
                    <div
                      key={i}
                      className="flex w-[104px] shrink-0 flex-col items-center gap-2 rounded-2xl border border-border/40 bg-background/40 px-3 py-3 sm:w-auto"
                    >
                      <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
                      <div className="h-3 w-16 rounded bg-muted animate-pulse" />
                      <div className="h-3 w-10 rounded bg-muted animate-pulse" />
                    </div>
                  ))
                : earners.map((earner, i) => (
                    <Link
                      href={`/users/${earner.name}`}
                      key={earner.id}
                      className="flex w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-border/40 bg-background/40 px-3 py-3 text-center transition-colors hover:border-white/60 sm:w-auto"
                    >
                      <div className="relative">
                        {i === 0 && (
                          <Crown className="absolute -top-3 left-1/2 h-4 w-4 -translate-x-1/2 fill-yellow-400 text-yellow-400" />
                        )}
                        <Avatar
                          className={cn(
                            "h-12 w-12 border-2",
                            RANK_RING[i] ?? "border-border/60"
                          )}
                        >
                          <AvatarImage src={getProfileImageUrl(earner.avatar)} className="object-cover" />
                          <AvatarFallback className="bg-secondary text-xs font-bold text-secondary-foreground">
                            {earner.name?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="absolute -bottom-1 -right-1 rounded-full border border-background bg-background px-1.5 py-0.5 text-[9px] font-black text-muted-foreground">
                          #{i + 1}
                        </span>
                      </div>

                      <span className="w-full truncate text-xs font-bold text-foreground">{earner.name}</span>

                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                        {earner.earnings.toLocaleString()}
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Joule"
                          width={12}
                          height={12}
                          className="h-3 w-3"
                        />
                      </span>
                    </Link>
                  ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TopEarnerWidget;
