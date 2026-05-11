"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Brain,
  ChevronRight,
  Clock,
  Flame,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { BackButton } from "@/components/ui/helper/backbutton";

import { buildLeaderboardChallengeMessage } from "@/lib/gameShare";
import {
  fetchGameDashboardStats,
  startGameRound,
} from "@/services/game/gameService";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

type Difficulty = "easy" | "medium" | "hard";

const difficultyConfig = {
  easy: {
    label: "Cadet",
    label2: "Easy",
    icon: <Zap className="h-8 w-8" />,
    description: "Simple scenes, 1-2 subjects, basic colors",
    example:
      '"A single red apple resting on a white marble tabletop. The background is slightly blurred."',
    timeLimit: "60 seconds",
    maxCoins: 10,
    iconColor: "text-emerald-400",
    badgeColor:
      "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
  },
  medium: {
    label: "Warrior",
    label2: "Medium",
    icon: <Brain className="h-8 w-8" />,
    description: "Scene + mood + basic style hint",
    example:
      '"A warrior standing on a mountain peak at dawn, silhouette against golden light, epic and powerful atmosphere"',
    timeLimit: "3 minutes",
    maxCoins: 20,
    iconColor: "text-violet-400",
    badgeColor: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
  },
  hard: {
    label: "Legend",
    label2: "Hard",
    icon: <Flame className="h-8 w-8" />,
    description: "Artistic style, detailed composition, lighting",
    example:
      '"A phoenix being reborn from intense flames, ultra-detailed feathers, cinematic volumetric lighting, photorealistic style"',
    timeLimit: "5 minutes",
    maxCoins: 50,
    iconColor: "text-orange-400",
    badgeColor: "bg-orange-500/10 text-orange-300 border border-orange-500/20",
  },
};

const categories = [
  "all",
  "nature",
  "architecture",
  "abstract",
  "portrait",
  "fantasy",
  "art",
  "food",
  "people",
  "animals",
  "space",
  "technology",
];

const getRandomPlayingNow = () => Math.floor(Math.random() * (120 - 5 + 1)) + 5;

function AutoStartCountdown() {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count]);

  const label = count === 0 ? "GO!" : String(count);
  const color =
    count === 3
      ? "#a78bfa"
      : count === 2
        ? "#818cf8"
        : count === 1
          ? "#f472b6"
          : "#34d399";

  return (
    <div className="min-h-screen bg-[#070010] flex flex-col items-center justify-center gap-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-violet-400 animate-pulse">
        Get Ready!
      </p>

      <motion.div
        key={label}
        initial={{ scale: 1.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative flex items-center justify-center"
      >
        {/* Glow ring */}
        <div
          className="absolute w-40 h-40 rounded-full blur-2xl opacity-30"
          style={{ background: color }}
        />
        {/* Circle border */}
        <div
          className="w-36 h-36 rounded-full border-4 flex items-center justify-center shadow-2xl"
          style={{ borderColor: color }}
        >
          <span className="text-7xl font-black" style={{ color }}>
            {label}
          </span>
        </div>
      </motion.div>
      <p className="text-xs text-gray-500 mt-2">Starting your game...</p>
    </div>
  );
}

export default function SayWhatYouSeeLanding({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { openModal } = useAuthModal();
  const { user } = useUser();
  const [loading, setLoading] = useState<Difficulty | null>(null);
  const [playingNow, setPlayingNow] = useState<number | null>(null);
  const [topUser, setTopUser] = useState<{
    username: string;
    totalEarned: number;
  } | null>(null);
  const [totalJoules, setTotalJoules] = useState(0);
  const [dailyResetCountdown, setDailyResetCountdown] = useState("--h --m");
  const [strikeInfo, setStrikeInfo] = useState<{
    strikeCount: number;
    strikeStatus: string;
  } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [challengeMessage, setChallengeMessage] = useState<string | null>(null);
  const [autoStarting, setAutoStarting] = useState(
    () => searchParams.get("autoplay") === "1",
  );
  const autoplayFiredRef = useRef(false);

  // Guest sync is handled inside useTrialSession automatically on user change

  // Paywall is shown only when user actively tries to start a game and gets blocked.
  // Never auto-show on page load — avoids stale cache triggering popup before server confirms.

  // Analytics — fire once when crossing each threshold
  useEffect(() => {
    if (trial.isLoading || trial.isPremium) return
    const soft = Math.max(1, Math.floor(trial.maxPlays * 0.6))
    if (trial.playsUsed === soft) {
      emitGameEvent('SOFT_HOOK_SHOWN', { userId: user?.id, guestToken: trial.guestToken })
    }
    if (trial.playsRemaining === 4) {  // entering the < 5 urgency zone
      emitGameEvent('URGENCY_NUDGE_SHOWN', { userId: user?.id, guestToken: trial.guestToken })
    }
  }, [trial.playsUsed, trial.playsRemaining, trial.isLoading, trial.isPremium, trial.maxPlays, user, trial.guestToken])

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardData = await fetchGameDashboardStats();
        if (dashboardData?.strike_info) {
          setStrikeInfo({
            strikeCount: dashboardData.strike_info.strikeCount,
            strikeStatus: dashboardData.strike_info.strikeStatus,
          });
        }

        const earningUsers = dashboardData?.daily_stats || [];
        if (earningUsers.length > 0) {
          setTopUser({
            username: earningUsers[0].username,
            totalEarned: earningUsers[0].totalEarned,
          });
        } else {
          setTopUser(null);
        }

        const total = earningUsers.reduce(
          (sum: number, usr: any) => sum + (usr.totalEarned || 0),
          0,
        );
        setTotalJoules(total);
      } catch (error) {
        console.error("Error loading game top stats", error);
      }
    };

    const updateReset = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      const diffMs = nextMidnight.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      setDailyResetCountdown(`${hours}h ${mins}m`);
    };

    loadStats();
    setPlayingNow(getRandomPlayingNow());
    updateReset();

    const resetInterval = setInterval(updateReset, 60 * 1000);
    const playingNowInterval = setInterval(
      () => setPlayingNow(getRandomPlayingNow()),
      3.5 * 60 * 1000,
    );

    return () => {
      clearInterval(resetInterval);
      clearInterval(playingNowInterval);
    };
  }, []);

  useEffect(() => {
    const autoplay = searchParams.get("autoplay");
    const difficulty = searchParams.get("difficulty") as Difficulty | null;
    const category = searchParams.get("category");

    if (autoplay === "1" && difficulty) {
      if (autoplayFiredRef.current) return;
      autoplayFiredRef.current = true;
      const cat = category || "all";
      setSelectedCategory(cat);
      handleSelect(difficulty, cat).catch(() => setAutoStarting(false));
    } else {
      setAutoStarting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!searchParams.get("challenge")) {
      setChallengeMessage(null);
      return;
    }

    const message = buildLeaderboardChallengeMessage(
      new URLSearchParams(searchParams.toString()),
    );
    setChallengeMessage(message);

    const cacheKey = `game-challenge:${searchParams.toString()}`;
    if (sessionStorage.getItem(cacheKey)) return;

    toast.success(message);
    sessionStorage.setItem(cacheKey, "1");
  }, [searchParams]);

  const handleSelect = async (
    difficulty: Difficulty,
    categoryOverride?: string,
  ) => {
    const activeCategory = categoryOverride ?? selectedCategory;
    setLoading(difficulty);
    try {
      if (!user) {
        openModal("signin");
        setLoading(null);
        return;
      }

      const data = await startGameRound(
        difficulty,
        activeCategory === "all" ? undefined : activeCategory,
      );
      sessionStorage.setItem(
        "gameRound",
        JSON.stringify({
          roundId: data.roundId,
          targetImageUrl: data.targetImageUrl,
          timeLimit: data.timeLimit,
          difficulty,
          category: activeCategory === "all" ? "general" : activeCategory,
          guestToken: guestToken ?? undefined,
        }),
      );
      router.push("/ai-games/say-what-you-see/play");
    } catch (error: any) {
      toast.error(error.message || "Failed to start game");
      setAutoStarting(false);
      if (
        error.message?.toLowerCase().includes("unauthorized") ||
        error.message?.toLowerCase().includes("login")
      ) {
        openModal("signin");
      }
      setLoading(null);
    }
  };

  const handlePaywallLeave = () => {
    emitGameEvent('SESSION_ABANDONED', { userId: user?.id, guestToken: trial.guestToken })
    router.push('/ai-games')
  }

  // Thresholds scale with maxPlays: soft hook at 60%, urgency at 80%
  const softHookThreshold = Math.max(1, Math.floor(trial.maxPlays * 0.6))
  const softHookVisible = !trial.isLoading && !trial.isPremium && trial.playsUsed >= softHookThreshold && trial.playsRemaining >= 5 && !trial.trialExhausted
  // Urgency nudge: fewer than 5 plays remain (only meaningful when maxPlays >= 10; guests see soft hook instead)
  const urgencyThreshold = trial.maxPlays >= 10 ? 5 : 2
  const urgencyVisible = !trial.isLoading && !trial.isPremium && trial.playsRemaining > 0 && trial.playsRemaining < urgencyThreshold && !trial.trialExhausted

  if (autoStarting) {
    return <AutoStartCountdown />;
  }

  return (
    <div
      className={`min-h-screen bg-[#070010] px-4 pb-14 pt-24 text-white ${className}`}
    >
      <div className="mx-auto max-w-5xl mb-2 sm:mb-6">
        <BackButton
          fallbackUrl="/ai-games"
          file="ai-games"
          className="border-white/10 bg-white/5 hover:bg-white/10 !py-1 !px-2 sm:!py-2 sm:!px-4 text-xs sm:text-sm"
        />
      </div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5">
          <Star className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-medium text-violet-300">
            AI Image Prompt Challenge
          </span>
        </div>
        <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
          Say <span className="text-secondary-foreground">What You See</span>
        </h1>
        <p className="mx-auto mb-6 max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
          An AI-generated image is shown. Write the prompt that could recreate
          it. Earn joules based on how close your image looks.
        </p>

        {challengeMessage && (
          <div className="mx-auto mb-6 max-w-3xl rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <span className="font-semibold">Challenge received:</span>{" "}
            {challengeMessage}
          </div>
        )}

        <div className="mx-auto mb-4 flex max-w-5xl flex-wrap items-center justify-center gap-2 text-xs sm:flex-row sm:text-sm">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 sm:px-4 sm:py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-semibold">{playingNow ?? "-"}</span>
            <span className="text-gray-300 sm:hidden">playing</span>
            <span className="text-gray-300 hidden sm:inline">playing now</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 sm:px-4 sm:py-2">
            <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-400" />
            <span className="font-semibold text-gray-300 sm:hidden">Top:</span>
            <span className="font-semibold text-gray-300 hidden sm:inline">
              Top today:
            </span>
            <span className="text-violet-300 max-w-[100px] truncate">
              {topUser?.username || "-"}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 sm:px-4 sm:py-2">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              width={14}
              height={14}
              alt="Joules"
              className="object-contain"
            />
            <span className="font-semibold">
              {totalJoules.toLocaleString()}
            </span>
            <span className="text-gray-300 sm:hidden">
              Joules awarded today
            </span>
            <span className="text-gray-300 hidden sm:inline">
              Joules awarded today
            </span>
          </div>
        </div>

        <div className="mx-auto mb-4 max-w-5xl">
          <div className="flex overflow-x-auto scrollbar-hide sm:flex-wrap sm:justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs pb-1">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              const label = cat.charAt(0).toUpperCase() + cat.slice(1);
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex-none rounded-full border min-h-0 px-2.5 py-1 sm:px-3 sm:py-1 text-white transition-colors ${isActive ? "border-violet-400 bg-violet-500" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto max-w-5xl">
          <div
            className={`mb-4 flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 sm:px-4 text-xs sm:text-sm ${
              strikeInfo?.strikeStatus === "safe"
                ? "border-emerald-500/30 bg-emerald-500/10"
                : strikeInfo?.strikeStatus === "in_danger"
                  ? "border-amber-500/30 bg-amber-500/10"
                  : strikeInfo?.strikeStatus === "broken"
                    ? "border-red-500/30 bg-red-500/10"
                    : "border-[#372c4f] bg-[#1c1232]"
            }`}
          >
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-start">
              {strikeInfo?.strikeStatus === "safe" && (
                <Flame className="h-4 w-4 text-emerald-400" />
              )}
              {strikeInfo?.strikeStatus === "in_danger" && (
                <Flame className="h-4 w-4 animate-pulse text-amber-400" />
              )}
              {(strikeInfo?.strikeStatus === "broken" || !strikeInfo) && (
                <Sparkles className="h-4 w-4 text-gray-400" />
              )}
              <span className="font-semibold text-center sm:text-left">
                {!strikeInfo || strikeInfo.strikeStatus === "no_streak"
                  ? "No streak yet - start playing!"
                  : strikeInfo.strikeStatus === "broken"
                    ? "Streak broken! Start a new one today"
                    : strikeInfo.strikeStatus === "in_danger"
                      ? `${strikeInfo.strikeCount}-day streak in danger!`
                      : `You're on a ${strikeInfo.strikeCount}-day streak!`}
              </span>
            </div>
            <div className="hidden sm:block text-right text-xs text-gray-300 sm:text-sm">
              {strikeInfo?.strikeStatus === "safe" && "Streak safe"}
              {strikeInfo?.strikeStatus === "in_danger" &&
                "Play today to keep it alive"}
              {(!strikeInfo ||
                strikeInfo.strikeStatus === "no_streak" ||
                strikeInfo.strikeStatus === "broken") &&
                "Play now to build a streak"}
            </div>
          </div>

          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#352c45] bg-[#15102a] px-4 py-3 md:flex-row md:items-center">
            <div className="text-left">
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Daily Challenge
              </p>
              <p className="text-xl font-black leading-tight sm:text-2xl">
                Reset in {dailyResetCountdown}
              </p>
              <p className="mt-1 text-xs text-gray-300 sm:text-sm">
                Complete 3 rounds today and earn a bonus reward.
              </p>
            </div>

            <button
              onClick={() =>
                document
                  .getElementById("difficulty-cards")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="rounded-full bg-violet-500 px-5 py-2 text-sm font-bold text-white hover:bg-violet-400"
            >
              Compete Now
            </button>
          </div>
        </div>
      </motion.div>

      <div
        id="difficulty-cards"
        className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3"
      >
        {(
          Object.entries(difficultyConfig) as [
            Difficulty,
            typeof difficultyConfig.easy,
          ][]
        ).map(([key, cfg], index) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect(key)}
            disabled={loading !== null}
            className="flex flex-col rounded-3xl border border-white/5 bg-[#0e061b] p-6 text-left transition-all duration-300 hover:bg-[#130924] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div className={`${cfg.iconColor} mb-4`}>{cfg.icon}</div>
            <div className="mb-3 flex w-full items-start justify-between gap-2">
              <h3 className="text-2xl font-bold">{cfg.label}</h3>
              <span
                className={`flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${cfg.badgeColor}`}
              >
                Up to {cfg.maxCoins}
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={14}
                  height={14}
                  className="ml-1 inline-block"
                />
              </span>
            </div>
            <p className="mb-4 h-10 line-clamp-2 text-sm text-[#a1a1aa]">
              {cfg.description}
            </p>
            <p className="mb-6 min-h-[40px] text-[13px] italic text-[#71717a]">
              eg: {cfg.example}
            </p>
            <div className="mb-6 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#71717a]" />
              <span className="text-sm font-medium text-[#a1a1aa]">
                {cfg.timeLimit}
              </span>
            </div>
            <div className="mt-auto inline-flex h-11 w-full items-center justify-center rounded-md bg-gradient-to-tr from-violet-500 to-primary to-40% px-8 text-sm font-medium text-primary-foreground transition-all duration-300 hover:-translate-y-1 hover:opacity-80">
              {loading === key ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Start {cfg.label2}</span>
                  <ChevronRight className="ml-2 h-4 w-4" />
                </>
              )}
            </div>

            {/* Credit cost indicator */}
            {!trial.isPremium && (
              <div className="mt-2 flex items-center justify-center gap-1 text-[11px]">
                <span className="text-white/30">Uses</span>
                <span className={`font-bold px-1.5 py-0.5 rounded-full text-[10px]
                  ${key === 'easy' ? 'bg-emerald-500/15 text-emerald-400' :
                    key === 'medium' ? 'bg-violet-500/15 text-violet-400' :
                    'bg-orange-500/15 text-orange-400'}
                `}>
                  {trial.creditCosts[key as keyof typeof trial.creditCosts]} Credit{trial.creditCosts[key as keyof typeof trial.creditCosts] !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-5xl rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#12091f] via-[#0d0617] to-[#151029] p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-center px-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gray-300">
              Focused game page
            </div>
            <h2 className="text-3xl font-black md:text-4xl">
              Only the game, no distractions.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 md:text-base">
              This page is now dedicated to Say What You See so players can jump
              straight into the challenge without extra community sections in
              the way.
            </p>
          </div>
          <div className="rounded-3xl border border-violet-500/20 bg-violet-500/10 p-5">
            <p className="text-sm font-semibold text-violet-200">
              Looking for the full game hub?
            </p>
            <p className="mt-2 text-sm text-gray-300">
              Browse all AI games, featured posters, and the leaderboard from
              the new hub page.
            </p>
            <Link
              href="/ai-games"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500/30"
            >
              Go to AI Games
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
