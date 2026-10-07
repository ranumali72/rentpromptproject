"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { fetchLeaderboardStats } from "@/services/community/communityServices"
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, type Variants } from "framer-motion"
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
  Zap,
  Users,
  Star,
} from "lucide-react"

/* ─── Dynamic imports — heavy, non-critical, deferred ───────────────────── */
const GameLeaderboardPreview = dynamic(
  () => import("@/components/game/GameLeaderboardPreview"),
  { ssr: false, loading: () => <div className="h-64 rounded-[2rem] animate-pulse bg-white/3" /> },
)
/* ThreeScene loads Three.js (~600KB) — mount only after page is idle */
const ThreeScene = dynamic(() => import("@/components/game/ThreeScene"), { ssr: false })

/* ─── Data ──────────────────────────────────────────────────────────────── */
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
    blob: "from-[#6366f1]/30 via-[#6366f1]/10 to-transparent",
    iconWrap: "from-[#6366f1] to-[#4c77e3]",
    headerIcon: Gamepad2,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      { label: "Target", tone: "bg-[#1e293b]/50 border border-white/5", icon: BrainCircuit },
      { label: "Prompt", tone: "bg-[#1e293b]/50 border border-white/5", icon: Wand2 },
      { label: "Score",  tone: "bg-[#1e293b]/50 border border-white/5", icon: Trophy },
      { label: "Play",   tone: "bg-[#1e293b]/50 border border-white/5", icon: Sparkles },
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
      { label: "Debug", tone: "bg-[#1e293b]/50 border border-white/5", icon: Bug },
      { label: "Fix",   tone: "bg-[#1e293b]/50 border border-white/5", icon: Wand2 },
      { label: "Score", tone: "bg-[#1e293b]/50 border border-white/5", icon: ListChecks },
      { label: "Learn", tone: "bg-[#1e293b]/50 border border-white/5", icon: Sparkles },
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
    blob: "from-[#7a73df]/30 via-[#7a73df]/10 to-transparent",
    iconWrap: "from-[#7a73df] to-[#7b73df]",
    headerIcon: Swords,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      { label: "Vote",   tone: "bg-[#1e293b]/50 border border-white/5", icon: Trophy },
      { label: "Battle", tone: "bg-[#1e293b]/50 border border-white/5", icon: Swords },
      { label: "Rank",   tone: "bg-[#1e293b]/50 border border-white/5", icon: Sparkles },
      { label: "Win",    tone: "bg-[#1e293b]/50 border border-white/5", icon: ArrowRight },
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
    blob: "from-[#b36ae0]/30 via-[#b36ae0]/10 to-transparent",
    iconWrap: "from-[#b36ae0] to-[#b26ce0]",
    headerIcon: LayoutGrid,
    buttonTheme: "bg-[#4f46e5] hover:bg-[#4338ca] border-transparent",
    artCards: [
      { label: "Remix",  tone: "bg-[#1e293b]/50 border border-white/5", icon: LayoutGrid },
      { label: "Prompt", tone: "bg-[#1e293b]/50 border border-white/5", icon: Wand2 },
      { label: "Share",  tone: "bg-[#1e293b]/50 border border-white/5", icon: Sparkles },
      { label: "Earn",   tone: "bg-[#1e293b]/50 border border-white/5", icon: Trophy },
    ],
  },
]


type StatIconType = React.ComponentType<{ className?: string }>

const stats: { icon: StatIconType; value: number; suffix: string; label: string; color: string }[] = [
  { icon: Gamepad2 as StatIconType, value: 75000,  suffix: "+",   label: "Matches Played",      color: "text-violet-400" },
  { icon: Zap      as StatIconType, value: 50000,  suffix: "+",   label: "Joules Earned",       color: "text-fuchsia-400" },
  { icon: Users    as StatIconType, value: 12000,  suffix: "+",   label: "Active Players",      color: "text-cyan-400" },
  { icon: Star     as StatIconType, value: 99,     suffix: "%",   label: "Player Satisfaction", color: "text-emerald-400" },
]

/* ─── Framer Motion variants — fast, subtle ─────────────────────────────── */
const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

/* ─── Animated stat counter ─────────────────────────────────────────────── */
function StatCounter({
  icon: Icon,
  value,
  suffix,
  label,
  color,
  delay = 0,
}: {
  icon: StatIconType
  value: number
  suffix: string
  label: string
  color: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.4 })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!isInView) return
    const duration = 2000
    const start = Date.now()

    const tick = () => {
      const elapsed = Date.now() - start
      const t = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)          // ease-out cubic
      setCount(Math.floor(eased * value))
      if (t < 1) requestAnimationFrame(tick)
    }

    const timer = setTimeout(() => requestAnimationFrame(tick), delay)
    return () => clearTimeout(timer)
  }, [isInView, value, delay])

  const display =
    value >= 1000 ? `${(count / 1000).toFixed(count >= value ? 0 : 1)}K` : count

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: delay / 1000 }}
      className="flex flex-col items-center gap-3 text-center"
    >
      <div className={`rounded-2xl border border-white/10 bg-white/5 p-3 ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-3xl font-black text-white md:text-4xl">
        {display}
        <span className="text-2xl md:text-3xl">{suffix}</span>
      </p>
      <p className="text-sm font-medium text-gray-400">{label}</p>
    </motion.div>
  )
}

/* ─── Video URLs ─────────────────────────────────────────────────────────── */
const SWYS_VIDEO   = "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/video1aigames.mp4"
const BATTLE_VIDEO = "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/video3aigames.mp4"
const REMIX_VIDEO  = "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/video2aigames%20(1).mp4"

/**
 * Shared video preview component for all 3 game cards.
 * - IntersectionObserver: video only loads when the card scrolls into view
 * - preload="none" → "auto" on visibility (saves bandwidth on load)
 * - object-fit: contain so no left/right cutting — video always shows full width
 * - Dark bg matches game UI so letterbox bars are invisible
 * - Smooth fade-in once first frame is ready (no flash)
 */
function GameVideoPreview({ src, bg = "#050010", fit = "contain" }: { src: string; bg?: string; fit?: "contain" | "cover" }) {
  const videoRef    = useRef<HTMLVideoElement>(null)
  const [ready,   setReady]   = useState(false)   // first frame decoded

  /* ── Autoplay and loop immediately on mount ── */
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {/* autoplay blocked — silent fail */})
    }
  }, [])

  return (
    <div
      className="h-full w-full relative overflow-hidden rounded-xl"
      style={{ background: bg }}
    >
      {/* Video: preload="auto" triggers background browser caching for instant loading and zero re-downloads */}
      <video
        ref={videoRef}
        className="absolute left-0 top-0 w-full h-full"
        style={{
          objectFit: fit,
          opacity: ready ? 1 : 0,
          transition: "opacity 0.45s ease",
          willChange: "opacity",
        }}
        src={src}
        loop
        muted
        playsInline
        preload="auto"
        onCanPlayThrough={() => setReady(true)}
        onCanPlay={() => setReady(true)} /* fallback for slower connections */
      />

      {/* Skeleton shimmer until first frame is ready */}
      {!ready && (
        <div className="absolute inset-0 flex flex-col gap-2 p-3">
          <div className="h-2.5 w-2/5 rounded-full bg-white/6 animate-pulse" />
          <div className="flex-1 rounded-xl bg-white/4 animate-pulse" style={{ animationDelay: "0.15s" }} />
          <div className="h-5 w-full rounded-lg bg-white/6 animate-pulse" style={{ animationDelay: "0.3s" }} />
        </div>
      )}
    </div>
  )
}

/* Three thin wrappers so the badge config stays unchanged */
function SayWhatYouSeePreview()  { return <GameVideoPreview src={SWYS_VIDEO} bg="#050010" fit="cover" /> }
function PromptBattlePreview()   { return <GameVideoPreview src={BATTLE_VIDEO} bg="#07071a" fit="contain" /> }
function RemixPreview()          { return <GameVideoPreview src={REMIX_VIDEO}  bg="#060d1a" fit="contain" /> }

/* ─── 3D Cinematic Game Showcase ─────────────────────────────────────────── */
function GameShowcase3D({ game }: { game: (typeof featuredGames)[number] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseX      = useMotionValue(0)
  const mouseY      = useMotionValue(0)
  const springX     = useSpring(mouseX, { stiffness: 260, damping: 28 })
  const springY     = useSpring(mouseY, { stiffness: 260, damping: 28 })
  const [shinePos, setShinePos] = useState({ x: 50, y: 50 })

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top)  / rect.height
    mouseX.set((nx - 0.5) *  26)
    mouseY.set((ny - 0.5) * -18)
    setShinePos({ x: nx * 100, y: ny * 100 })
  }
  const handleMouseLeave = () => {
    mouseX.set(0); mouseY.set(0)
    setShinePos({ x: 50, y: 50 })
  }

  const config: Record<string, { glow: string; gradient: string; border: string; bgAccent: string }> = {
    "Challenge":    { glow: "rgba(99,102,241,0.38)",  gradient: "from-[#6366f1] to-[#4c77e3]",   border: "border-[#6366f1]/25",  bgAccent: "from-[#122867]/25 to-[#4c77e3]/10" },
    "Arena":        { glow: "rgba(122,115,223,0.38)",  gradient: "from-[#7a73df] to-[#7b73df]", border: "border-[#7a73df]/25",  bgAccent: "from-[#232668]/25 to-[#7b73df]/10" },
    "Creator Mode": { glow: "rgba(179,106,224,0.38)",  gradient: "from-[#b36ae0] to-[#b26ce0]",       border: "border-[#b36ae0]/25",     bgAccent: "from-[#37236c]/25 to-[#b26ce0]/10" },
  }
  const { glow, gradient, border, bgAccent } = config[game.badge] ?? config["Arena"]

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[231px] sm:h-[271px] md:h-[292px] select-none"
      style={{ perspective: "1100px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient glow pool */}
      <div
        className="pointer-events-none absolute inset-x-[8%] bottom-0 top-[10%] rounded-full blur-[90px] opacity-45"
        style={{ background: `radial-gradient(ellipse at 50% 85%, ${glow}, transparent 65%)` }}
      />

      {/* Back depth card */}
      <motion.div
        className={`absolute left-[5%] top-[8%] h-[82%] w-[67%] rounded-[1.25rem] border border-white/6 bg-gradient-to-br ${bgAccent} backdrop-blur-sm`}
        animate={{ y: [0, -9, 0], rotate: [-10, -8, -10] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Echo card */}
      <motion.div
        className={`absolute right-[2%] top-[22%] h-[50%] w-[48%] rounded-[1.25rem] border border-white/5 bg-gradient-to-br ${bgAccent} backdrop-blur-sm`}
        animate={{ y: [0, -12, 0], rotate: [8, 6, 8] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
      />

      {/* ── Main hero card ── */}
      <motion.div
        className={`absolute inset-[2.5%] md:inset-[4%] overflow-hidden rounded-[1.5rem] border ${border} bg-[#080c1e]`}
        style={{
          rotateY: springX,
          rotateX: springY,
          transformStyle: "preserve-3d",
          boxShadow: `0 32px 96px ${glow}, 0 0 0 1px rgba(255,255,255,0.05) inset`,
        }}
      >


        {/* Mouse-tracked shine */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            transition: "background 0.1s ease-out",
            background: `radial-gradient(circle at ${shinePos.x}% ${shinePos.y}%, rgba(255,255,255,0.065) 0%, transparent 58%)`,
          }}
        />

        {/* CRT scan-line texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.022]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,1) 0px, rgba(255,255,255,1) 1px, transparent 1px, transparent 4px)" }}
        />

        {/* Card content */}
        <div className="relative z-10 h-full w-full">
          {/* Game preview */}
          <div className="w-full h-full overflow-hidden">
            {game.badge === "Challenge"    && <SayWhatYouSeePreview />}
            {game.badge === "Arena"        && <PromptBattlePreview />}
            {game.badge === "Creator Mode" && <RemixPreview />}
          </div>
        </div>
      </motion.div>

      {/* Floating orbs */}
      {[
        { left: "7%",  top: "9%",  size: 7, delay: 0 },
        { left: "89%", top: "19%", size: 4, delay: 0.9 },
        { left: "83%", top: "81%", size: 6, delay: 1.9 },
        { left: "9%",  top: "83%", size: 4, delay: 2.6 },
        { left: "51%", top: "3%",  size: 3, delay: 1.4 },
      ].map((orb, i) => (
        <motion.div
          key={i}
          className={`pointer-events-none absolute rounded-full bg-gradient-to-br ${gradient} blur-[0.5px]`}
          style={{ left: orb.left, top: orb.top, width: orb.size, height: orb.size }}
          animate={{ y: [0, -11, 0], opacity: [0.35, 0.8, 0.35], scale: [1, 1.25, 1] }}
          transition={{ duration: 2.5 + i * 0.45, repeat: Infinity, ease: "easeInOut", delay: orb.delay }}
        />
      ))}
    </div>
  )
}

/* ─── Featured game banner (carousel slide) ─────────────────────────────── */
function FeaturedBanner({ game }: { game: (typeof featuredGames)[number] }) {
  return (
    <Link
      href={game.href}
      className="group relative block overflow-hidden rounded-[2rem] border border-white/8 bg-white/3 px-1.5 py-3 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 md:px-10 md:py-12"
    >

      <div className="relative z-10 grid items-center gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left – text */}
        <div className={`${game.textColor} max-w-2xl px-2.5 md:px-0`}>
          {/* Desktop Eyebrow */}
          <p className="hidden md:block text-sm font-bold uppercase tracking-[0.2em] text-gray-400">
            {game.eyebrow}
          </p>
          <div className="mt-2 md:mt-6 flex items-center justify-between md:justify-start gap-3 flex-wrap">
            <h2
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-md md:text-5xl lg:text-6xl"
              style={{ textShadow: "0 0 40px rgba(132,92,246,0.4)" }}
            >
              {game.name}
            </h2>
            {/* Tiny Mobile Eyebrow next to name */}
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-gray-400 md:hidden bg-white/5 border border-white/10 rounded-full px-2 py-0.5 flex-shrink-0">
              {game.eyebrow}
            </span>
          </div>
          <p className={`mt-2.5 md:mt-5 max-w-xl text-xs sm:text-sm md:text-lg leading-relaxed md:leading-8 ${game.subtleText}`}>
            {game.description}
          </p>

          <div className="mt-4 md:mt-8">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs md:px-8 md:py-3.5 md:text-lg font-semibold shadow-md transition-all duration-300 hover:scale-105 hover:shadow-violet-500/30 ${game.buttonTheme}`}
              style={{ boxShadow: "0 0 0 0 transparent" }}
            >
              {game.button}
              <ArrowRight className="h-3.5 w-3.5 md:h-5 md:w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </div>

        {/* Right – 3D cinematic game showcase */}
        <div className="relative mx-auto w-full max-w-[520px]">
          <GameShowcase3D game={game} />
        </div>
      </div>
    </Link>
  )
}

/* ─── Main page component ───────────────────────────────────────────────── */
export default function AiGamesHub() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [mountThree, setMountThree] = useState(true)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const isHovered = useRef(false)
  const [topPlayers, setTopPlayers] = useState<any[]>([])
  const [loadingTopPlayers, setLoadingTopPlayers] = useState(true)

  /* fetch top 3 players for View Leaderboard button popup */
  useEffect(() => {
    const loadTopPlayers = async () => {
      try {
        const res = await fetchLeaderboardStats('earners', 'all', 3, 1, 'game')
        if (res?.success && res?.data) {
          setTopPlayers(res.data.map((u: any, idx: number) => ({
            rank: idx + 1,
            username: u.name || u.username || 'Anon',
            totalEarned: u.earnings || 0,
            avatar: typeof u.avatar === 'string' ? u.avatar : u.avatar?.url
          })))
        }
      } catch (err) {
        console.error("Failed to load top players for tooltip", err)
      } finally {
        setLoadingTopPlayers(false)
      }
    }
    loadTopPlayers()
  }, [])

  /* carousel helpers */
  const scrollToIndex = (index: number) => {
    const c = carouselRef.current
    if (!c) return
    c.scrollTo({ left: c.clientWidth * index, behavior: "smooth" })
    setActiveIndex(index)
  }

  useEffect(() => {
    const c = carouselRef.current
    if (!c) return
    const onScroll = () => {
      const w = c.clientWidth || 1
      setActiveIndex(Math.round(c.scrollLeft / w))
    }
    c.addEventListener("scroll", onScroll, { passive: true })
    return () => c.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      if (isHovered.current) return
      setActiveIndex((prev) => {
        const next = (prev + 1) % featuredGames.length
        carouselRef.current?.scrollTo({
          left: (carouselRef.current?.clientWidth ?? 0) * next,
          behavior: "smooth",
        })
        return next
      })
    }, 4000)
    return () => clearInterval(id)
  }, [])

  return (
    /* ── Root shell ─────────────────────────────────────────────────────── */
    <div className="relative min-h-screen bg-sidebar text-white">

      {/* ── Three.js coins — deferred until page is idle ── */}
      {mountThree && <ThreeScene />}

      {/* ── Dark gradient overlay so text stays readable ── */}
      <div className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-sidebar/70 via-transparent to-sidebar/80" />

      {/* ── Page content ── */}
      <div className="relative z-[2] px-4 pb-24 pt-32">

        {/* ══ HERO SECTION ═══════════════════════════════════════════════ */}
        <motion.section
          className="mx-auto max-w-6xl text-center"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="relative mb-6 inline-flex items-center gap-2 rounded-full bg-black px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-violet-300 overflow-hidden"
            style={{
              boxShadow: "inset 0 0 12px rgba(139, 92, 246, 0.15)",
            }}
          >
            {/* Animated border shine overlay */}
            <span className="absolute inset-0 rounded-full border border-transparent pointer-events-none"
              style={{
                background: "linear-gradient(90deg, rgba(139, 92, 246, 0.4) 0%, rgba(59, 130, 246, 0.4) 50%, rgba(139, 92, 246, 0.4) 100%) border-box",
                WebkitMask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />
            {/* Moving light shine sweep */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent)",
              }}
              animate={{
                x: ["-150%", "250%"],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear",
              }}
            />
            <Gamepad2 className="relative z-10 h-3.5 w-3.5 text-violet-400" />
            <span className="relative z-10">AI Games Hub</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="text-4xl font-black tracking-tight text-white md:text-6xl lg:text-7xl"
            style={{
              textShadow:
                "0 0 60px rgba(132,92,246,0.5), 0 0 120px rgba(132,92,246,0.2)",
            }}
          >
            Play free,{" "}
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">
              compete
            </span>{" "}
            &amp; earn
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="mx-auto mt-5 max-w-2xl text-base text-gray-400 md:text-lg"
          >
            Jump into prompt battles, remix ideas, or take on image challenges
            to earn joules and climb the global ranks.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              onClick={() => document.getElementById("featured-games-carousel")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition-all duration-300 hover:scale-105 hover:shadow-violet-500/50"
            >
              Start Playing
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <div className="relative group">
              <Link
                href="/community#leaderboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-white/10"
              >
                <Trophy className="h-4 w-4 text-yellow-400" />
                View Leaderboard
              </Link>

              {/* Hover Tooltip Popup with Top 3 Players */}
              <div className="absolute bottom-full left-1/2 z-50 mb-3 w-72 -translate-x-1/2 scale-95 opacity-0 pointer-events-none transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-hover:pointer-events-auto">
                <div className="rounded-2xl border border-white/10 bg-zinc-950/95 p-4 shadow-2xl backdrop-blur-md">
                  <div className="mb-2.5 flex items-center gap-1.5 border-b border-white/5 pb-2">
                    <Trophy className="h-4 w-4 text-yellow-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Top 3 Players</span>
                  </div>
                  {loadingTopPlayers ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 animate-pulse rounded-lg bg-white/5" />
                      ))}
                    </div>
                  ) : topPlayers.length > 0 ? (
                    <div className="space-y-2">
                      {topPlayers.map((player) => (
                        <div key={player.rank} className="flex items-center justify-between gap-3 text-left">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-bold text-violet-300 w-5">#{player.rank}</span>
                            <div className="h-6 w-6 rounded-full overflow-hidden border border-white/10 bg-zinc-800 flex-shrink-0 flex items-center justify-center">
                              {player.avatar ? (
                                <img src={player.avatar} alt={player.username} className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-[10px] text-white font-bold">{player.username.charAt(0)}</span>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-white/90 truncate max-w-[120px]">{player.username}</span>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-xs font-black text-amber-400">{player.totalEarned.toLocaleString()}</span>
                            <img
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Joules"
                              className="h-3.5 w-3.5 object-contain"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-400 py-1">No players listed yet.</div>
                  )}
                  {/* Arrow pointer */}
                  <div className="absolute top-full left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1 rotate-45 border-r border-b border-white/10 bg-zinc-950/95" />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* ══ STATS BAR ══════════════════════════════════════════════════ */}
        <motion.section
          className="mx-auto mt-20 max-w-5xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
        >
          <div className="rounded-[2rem] border border-white/8 bg-white/3 p-8 backdrop-blur-sm md:p-10">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {stats.map((s, i) => (
                <StatCounter
                  key={s.label}
                  icon={s.icon}
                  value={s.value}
                  suffix={s.suffix}
                  label={s.label}
                  color={s.color}
                  delay={i * 150}
                />
              ))}
            </div>
          </div>
        </motion.section>

        {/* ══ FEATURED CAROUSEL ══════════════════════════════════════════ */}
        <motion.section
          id="featured-games-carousel"
          className="mx-auto mt-20 max-w-6xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeUp}
        >
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-400">
              Featured
            </p>
            <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">
              Top Games Right Now
            </h2>
          </div>

          <div className="relative">
            <div
              ref={carouselRef}
              onMouseEnter={() => { isHovered.current = true }}
              onMouseLeave={() => { isHovered.current = false }}
              className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pt-2 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {featuredGames.map((game) => (
                <div key={game.name} className="w-full flex-shrink-0 snap-center">
                  <FeaturedBanner game={game} />
                </div>
              ))}
            </div>

            {/* Dot indicators */}
            <div className="relative z-20 mt-6 flex items-center justify-center gap-3">
              {featuredGames.map((game, index) => (
                <button
                  key={game.name}
                  type="button"
                  onClick={() => scrollToIndex(index)}
                  className={`rounded-full transition-all duration-300 ${
                    activeIndex === index
                      ? "h-2 w-6 bg-violet-400"
                      : "h-2 w-2 bg-white/25 hover:bg-white/50"
                  }`}
                  aria-label={`Go to ${game.name}`}
                />
              ))}
            </div>
          </div>
        </motion.section>



        {/* ══ LEADERBOARD ════════════════════════════════════════════════ */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={fadeUp}
          className="mt-20"
        >
          <GameLeaderboardPreview
            title="Global AI Games Leaderboard"
            description="Top 4 earners from all time AI games challenges."
            period="all"
            source="game"
          />
        </motion.div>

        {/* ══ BOTTOM CTA ═════════════════════════════════════════════════ */}
        <motion.section
          className="mx-auto mt-20 max-w-4xl text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
        >
          <div className="relative overflow-hidden rounded-[2rem] border border-white/8 bg-white/3 p-10 backdrop-blur-sm md:p-16">

            <div className="relative z-10">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-yellow-300">
                <Trophy className="h-3.5 w-3.5" />
                Start Earning Today
              </div>
              <h2
                className="text-3xl font-black text-white md:text-5xl"
                style={{ textShadow: "0 0 40px rgba(132,92,246,0.4)" }}
              >
                Ready to climb the ranks?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-gray-400">
                Every game you play earns you joules. Compete, remix, and battle
                your way to the top of the global leaderboard.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/ai-games/say-what-you-see"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-violet-600/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-violet-500/40"
                >
                  Play Now — It&apos;s Free
                  <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </motion.section>

      </div>
    </div>
  )
}
