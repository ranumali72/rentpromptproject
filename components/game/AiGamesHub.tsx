"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Bug,
  Gamepad2,
  LayoutGrid,
  ListChecks,
  Sparkles,
  Swords,
  Trophy,
  Wand2,
} from "lucide-react";

// Deferred — leaderboard fetches data on mount; keep it out of the critical path
const GameLeaderboardPreview = dynamic(
  () => import("@/components/game/GameLeaderboardPreview"),
  { ssr: false },
);

const featuredGames = [
  {
    name: "Say What You See",
    href: "/ai-games/say-what-you-see",
    eyebrow: "Featured",
    badge: "Challenge",
    description:
      "Reverse engineer the prompt from an AI image and earn joules for accuracy.",
    button: "Try it now",
    panel: "bg-[#0b1121] hover:bg-[#0f172a]",
    textColor: "text-white",
    subtleText: "text-gray-400",
    borderColor: "border-[#1e293b]",
    blob: "from-orange-500/30 via-orange-500/10 to-transparent",
    iconWrap: "from-orange-400 to-rose-500",
    headerIcon: Gamepad2,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      {
        label: "Target",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: BrainCircuit,
      },
      {
        label: "Prompt",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Wand2,
      },
      {
        label: "Score",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Trophy,
      },
      {
        label: "Play",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Sparkles,
      },
    ],
  },
  {
    name: "Prompt Debugger",
    href: "/ai-games/prompt-debugger",
    eyebrow: "Featured",
    badge: "Level Up",
    description:
      "Fix broken prompts, compare AI outputs, and learn exactly why better prompts work — level by level.",
    button: "Start debugging",
    panel: "bg-[#0b1121] hover:bg-[#0f172a]",
    textColor: "text-white",
    subtleText: "text-gray-400",
    borderColor: "border-[#1e293b]",
    blob: "from-emerald-500/30 via-emerald-500/10 to-transparent",
    iconWrap: "from-violet-500 to-indigo-600",
    headerIcon: Bug,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      {
        label: "Debug",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Bug,
      },
      {
        label: "Fix",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Wand2,
      },
      {
        label: "Score",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: ListChecks,
      },
      {
        label: "Learn",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Sparkles,
      },
    ],
  },
  {
    name: "Prompt Battle",
    href: "/generate/ai-chat/prompt-battle",
    eyebrow: "Featured",
    badge: "Arena",
    description:
      "Compete head-to-head, collect votes, and climb the creator rankings.",
    button: "Enter arena",
    panel: "bg-[#0b1121] hover:bg-[#0f172a]",
    textColor: "text-white",
    subtleText: "text-gray-400",
    borderColor: "border-[#1e293b]",
    blob: "from-[#845cf6]/30 via-[#845cf6]/10 to-transparent",
    iconWrap: "from-violet-500 to-fuchsia-500",
    headerIcon: Swords,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      {
        label: "Vote",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Trophy,
      },
      {
        label: "Battle",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Swords,
      },
      {
        label: "Rank",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Sparkles,
      },
      {
        label: "Win",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: ArrowRight,
      },
    ],
  },
  {
    name: "Remix",
    href: "/generate/ai-chat?mode=remix",
    eyebrow: "Featured",
    badge: "Creator Mode",
    description:
      "Remix top prompts, build on community ideas, and earn passive rewards.",
    button: "Start remixing",
    panel: "bg-[#0b1121] hover:bg-[#0f172a]",
    textColor: "text-white",
    subtleText: "text-gray-400",
    borderColor: "border-[#1e293b]",
    blob: "from-sky-500/30 via-cyan-500/10 to-transparent",
    iconWrap: "from-sky-500 to-cyan-500",
    headerIcon: LayoutGrid,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      {
        label: "Remix",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: LayoutGrid,
      },
      {
        label: "Prompt",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Wand2,
      },
      {
        label: "Share",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Sparkles,
      },
      {
        label: "Earn",
        tone: "bg-[#1e293b]/50 border border-white/5",
        icon: Trophy,
      },
    ],
  },
];

function FeaturedBanner({ game }: { game: (typeof featuredGames)[number] }) {
  return (
    <Link
      href={game.href}
      className={`group relative block overflow-hidden rounded-[2.5rem] border ${game.borderColor} ${game.panel} px-6 py-8 shadow-2xl transition-all duration-300 hover:-translate-y-1 md:px-10 md:py-12`}
    >
      <div
        className={`absolute bottom-0 right-0 h-[100%] w-[80%] bg-gradient-to-tl opacity-50 blur-[100px] ${game.blob} pointer-events-none`}
      />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className={`${game.textColor} max-w-2xl`}>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-400">
            {game.eyebrow}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {/* h2, not h1 — the page-level h1 lives in the hub header below.
                Each featured game is a sub-heading within the games collection. */}
            <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl text-white drop-shadow-md">
              {game.name}
            </h2>
          </div>
          <p className={`mt-5 max-w-xl text-lg leading-8 ${game.subtleText}`}>
            {game.description}
          </p>

          <div className="mt-10">
            <span
              className={`inline-flex items-center gap-3 rounded-full border px-8 py-3.5 text-lg font-semibold shadow-md transition-all duration-300 ${game.buttonTheme}`}
            >
              {game.button}
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-[560px] justify-center lg:justify-end">
          <div
            className={`relative h-[220px] sm:h-[300px] w-full max-w-[520px] md:h-[360px]`}
          >
            <div className="absolute inset-0 flex flex-col justify-between p-2 md:p-4">
              <div className="flex justify-between gap-4">
                {game.artCards.slice(0, 2).map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex h-16 w-16 sm:h-24 sm:w-24 -rotate-6 items-center justify-center rounded-2xl sm:rounded-3xl ${item.tone} shadow-xl backdrop-blur-md transition-all duration-500 first:rotate-[-6deg] last:rotate-[6deg] group-hover:-rotate-3 group-hover:scale-110 md:h-32 md:w-32`}
                    >
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-gray-300 transition-colors duration-300 group-hover:text-white" />
                    </div>
                  );
                })}
              </div>

              <div className="relative z-20 mx-auto flex w-[90%] sm:w-[85%] items-center justify-center rounded-2xl sm:rounded-[2rem] border border-white/10 bg-[#0b1121]/80 px-4 py-3 sm:px-6 sm:py-5 text-center shadow-[0_20px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105 group-hover:border-white/20 group-hover:bg-[#0b1121]/90">
                <div>
                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    <div
                      className={`inline-flex rounded-xl sm:rounded-2xl bg-gradient-to-br p-2 sm:p-3 text-white shadow-lg ${game.iconWrap}`}
                    >
                      <game.headerIcon className="h-4 w-4 sm:h-6 sm:w-6" />
                    </div>
                    <p className="text-xl sm:text-2xl font-black text-white md:text-3xl">
                      {game.name}
                    </p>
                  </div>
                  <p className="mt-1 sm:mt-2 text-[8px] sm:text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#845cf6]">
                    {game.badge}
                  </p>
                </div>
              </div>

              <div className="flex justify-between gap-4">
                {game.artCards.slice(2).map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex h-16 w-16 sm:h-24 sm:w-24 rotate-6 items-center justify-center rounded-2xl sm:rounded-3xl ${item.tone} shadow-xl backdrop-blur-md transition-all duration-500 first:rotate-[-6deg] last:rotate-[8deg] group-hover:rotate-3 group-hover:scale-110 md:h-32 md:w-32`}
                    >
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-gray-300 transition-colors duration-300 group-hover:text-white" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

const gameCards = [
  {
    title: "Say What You See",
    href: "/ai-games/say-what-you-see",
    icon: <Gamepad2 className="h-8 w-8" />,
    summary:
      "Study the image, write the prompt, and see how close your recreation gets.",
    cta: "Play challenge",
    iconColor: "text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]",
  },
  {
    title: "Prompt Debugger",
    href: "/ai-games/prompt-debugger",
    icon: <Bug className="h-8 w-8" />,
    summary:
      "Fix broken prompts level by level and learn what actually makes a prompt work.",
    cta: "Start debugging",
    iconColor: "text-violet-400 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]",
  },
  {
    title: "Prompt Battle",
    href: "/generate/ai-chat/prompt-battle",
    icon: <Swords className="h-8 w-8" />,
    summary:
      "Put your prompts in the arena and win community votes in real time.",
    cta: "Enter arena",
    iconColor: "text-purple-500 drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]",
  },
  {
    title: "Remix",
    href: "/generate/ai-chat?mode=remix",
    icon: <LayoutGrid className="h-8 w-8" />,
    summary:
      "Remix what the community is making and turn momentum into visibility.",
    cta: "Start remixing",
    iconColor: "text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.6)]",
  },
];

export default function AiGamesHub() {
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const isHovered = useRef(false);

  const scrollToIndex = (index: number) => {
    const container = carouselRef.current;
    if (!container) return;
    const cardWidth = container.clientWidth;
    container.scrollTo({ left: cardWidth * index, behavior: "smooth" });
    setActiveIndex(index);
  };

  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;

    const handleScroll = () => {
      const width = container.clientWidth || 1;
      const index = Math.round(container.scrollLeft / width);
      setActiveIndex(index);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isHovered.current) return;
      setActiveIndex((prev) => {
        const next = (prev + 1) % featuredGames.length;
        const container = carouselRef.current;
        if (container) {
          container.scrollTo({
            left: container.clientWidth * next,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background px-4 pb-16 pt-24 text-foreground">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8">
          {/* Visible title; the page's <h1> is server-rendered (sr-only) in app/(mainapp)/ai-games/(hub)/page.tsx. */}
          <p aria-hidden="true" className="heading-1 text-4xl font-black tracking-tight text-foreground md:text-5xl max-[768px]:!text-[1.875rem]">
            AI Games Hub — Play Free, Compete and Earn
          </p>
          <p className="mt-2 text-base text-muted-foreground">
            Jump into prompt battles, remix ideas, or take on image challenges
            to earn joules and ranks.
          </p>
        </div>

        <div className="relative">
          <div
            ref={carouselRef}
            onMouseEnter={() => {
              isHovered.current = true;
            }}
            onMouseLeave={() => {
              isHovered.current = false;
            }}
            className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {featuredGames.map((game) => (
              // Plain div — no opacity:0 initial state that would block LCP paint
              <div key={game.name} className="w-full flex-shrink-0 snap-center">
                <FeaturedBanner game={game} />
              </div>
            ))}
          </div>

          <div className="relative z-20 mt-6 flex items-center justify-center">
            <div className="inline-flex items-center gap-3">
              {featuredGames.map((game, index) => (
                <button
                  key={game.name}
                  type="button"
                  onClick={() => scrollToIndex(index)}
                  className={`rounded-full p-0 m-0 min-h-0 border transition-all duration-300 flex-shrink-0 ${
                    activeIndex === index
                      ? "h-1.5 w-1.5 sm:h-2 sm:w-2 md:h-2.5 md:w-2.5 border-white/70 bg-white/90"
                      : "h-1.5 w-1.5 sm:h-2 sm:w-2 md:h-2.5 md:w-2.5 border-white/30 bg-white/35 hover:bg-white/55"
                  }`}
                  aria-label={`Go to ${game.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-6xl">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            All Games
          </p>
          <h2 className="mt-2 text-3xl font-black text-foreground">
            Pick a mode and jump in.
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {gameCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
              className="h-full"
            >
              <Link
                href={card.href}
                className="group flex h-full flex-col justify-between rounded-[2rem] border border-white/5 bg-[#0a0515] p-6 transition-all duration-300 hover:border-white/10 hover:bg-[#100820]"
              >
                <div>
                  <div className={`mb-6 ${card.iconColor}`}>{card.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-gray-400 mb-8">
                    {card.summary}
                  </p>
                </div>

                <div className="mt-auto inline-flex h-11 w-full items-center justify-center rounded-md bg-gradient-to-tr from-violet-500 to-primary to-40% px-8 text-sm font-medium text-primary-foreground transition-all duration-300 hover:-translate-y-1 hover:opacity-80">
                  {card.cta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <GameLeaderboardPreview
        className="mt-12"
        title="Global AI Games Leaderboard"
        description="Top 4 earners from all time AI games challenges."
        period="all"
        source="game"
      />
    </div>
  );
}
