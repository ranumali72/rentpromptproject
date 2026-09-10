"use client"

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUser } from "@/app/context/UserContext";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useCoinBalance, useBalanceLoaded } from "@/lib/userStore";

const formatBalance = (balance: number): string => balance?.toFixed(1) || "0.0";

// ─── Reusable 3D Tilt Card ────────────────────────────────────────────────────
function TiltCard({
  children,
  className,
  glowColor = "#7c3aed",
  floatDelay = 0,
  floatAmp = 7,
  surfaceClassName,
  disableTilt = false,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  floatDelay?: number;
  floatAmp?: number;
  surfaceClassName?: string;
  disableTilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 180, damping: 24 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 180, damping: 24 });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      style={
        disableTilt
          ? { transformStyle: "preserve-3d" }
          : { rotateX, rotateY, transformStyle: "preserve-3d" }
      }
      animate={disableTilt ? { y: 0 } : { y: hovered ? -10 : [0, -floatAmp, 0] }}
      transition={
        disableTilt
          ? { duration: 0 }
          : hovered
            ? { duration: 0.3, ease: "easeOut" }
            : { duration: 4.5 + floatDelay, delay: floatDelay, repeat: Infinity, ease: "easeInOut" }
      }
      onMouseMove={
        disableTilt
          ? undefined
          : (e) => {
              const r = ref.current?.getBoundingClientRect();
              if (!r) return;
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }
      }
      onMouseEnter={disableTilt ? undefined : () => setHovered(true)}
      onMouseLeave={
        disableTilt
          ? undefined
          : () => {
              mx.set(0);
              my.set(0);
              setHovered(false);
            }
      }
      className={cn("relative overflow-hidden rounded-2xl cursor-default", className)}
    >
      {/* Glass surface */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent",
          surfaceClassName
        )}
      />
      {/* Animated border + glow */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-all duration-500"
        style={{
          boxShadow: hovered
            ? `0 0 0 1px ${glowColor}80, 0 24px 60px -12px ${glowColor}45, inset 0 0 40px -18px ${glowColor}25`
            : `0 0 0 1px rgba(255,255,255,0.08), 0 8px 32px -8px rgba(0,0,0,0.5)`,
        }}
      />
      {/* Hover top radial */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(ellipse at 50% -10%, ${glowColor}28, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

// ─── Action card visuals ──────────────────────────────────────────────────────
// function BuyVisual() {
//   return (
//     <div className="flex items-center justify-between gap-2 mt-2">
//       <motion.div
//         className="rounded-lg border border-emerald-500/30 px-2 py-1.5 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(16,163,127,0.15), rgba(16,163,127,0.05))" }}
//         animate={{ x: [0, 6, 0] }}
//         transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
//       >
//         <div className="text-[9px] text-emerald-400/70 font-mono">UPI / Card</div>
//         <div className="text-emerald-300 font-bold text-xs mt-0.5">$500</div>
//       </motion.div>
//       <motion.div animate={{ x: [0, 4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
//         <span className="text-emerald-400 text-sm">→</span>
//       </motion.div>
//       <JLogo size={22} glow="#7c3aed" spinDuration={6} />
//     </div>
//   );
// }

// function SpendVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       <JLogo size={22} glow="#06b6d4" spinDuration={7} />
//       <div className="flex-1 flex gap-1">
//         {["GPT","Flux","Runway"].map((t, i) => (
//           <motion.div key={t}
//             className="flex-1 h-1.5 rounded-full bg-cyan-500/20"
//             animate={{ opacity: [0.2, 0.9, 0.2] }}
//             transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }}>
//             <motion.div className="h-full rounded-full bg-cyan-400"
//               animate={{ width: ["0%", "100%", "0%"] }}
//               transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }} />
//           </motion.div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function EarnVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       {[0,1,2].map((i) => (
//         <motion.div key={i}
//           animate={{ y: [0, -(i + 1) * 5, 0], opacity: [0.55, 1, 0.55] }}
//           transition={{ duration: 2 + i * 0.4, delay: i * 0.35, repeat: Infinity }}>
//           <JLogo size={18} glow="#f59e0b" spinDuration={5 + i} />
//         </motion.div>
//       ))}
//       <motion.span className="text-amber-400/60 text-xs ml-1"
//         animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
//         → you
//       </motion.span>
//     </div>
//   );
// }

// function CashOutVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       <motion.div
//         className="rounded-lg border border-blue-400/30 px-2 py-1 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))" }}
//         animate={{ x: [0, 5, 0] }}
//         transition={{ duration: 2.5, repeat: Infinity }}>
//         <div className="flex items-center justify-center gap-1 mb-0.5">
//           <JLogo size={14} glow="#3b82f6" spinDuration={9} />
//           <span className="text-[9px] text-blue-400/70 font-mono">Joules</span>
//         </div>
//         <div className="text-blue-300 font-bold text-xs">Balance</div>
//       </motion.div>
//       <motion.span className="text-blue-400 text-sm"
//         animate={{ x: [0, 3, 0], opacity: [0.5, 1, 0.5] }}
//         transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
//       <motion.div
//         className="rounded-lg border border-blue-500/30 px-2 py-1 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.12), rgba(59,130,246,0.04))" }}
//         animate={{ scale: [1, 1.04, 1] }}
//         transition={{ duration: 2, repeat: Infinity }}>
//         <div className="text-[9px] text-blue-400/60 font-mono">Your Bank</div>
//         <div className="text-blue-200 font-bold text-xs">$</div>
//       </motion.div>
//     </div>
//   );
// }

// ─── Action card config ───────────────────────────────────────────────────────
const ACTION_CARDS = [
  {
    label: "ACCESS",
    glow: "#06b6d4",
    labelColor: "text-cyan-400",
    text: "Run AI models, buy assets, explore — one balance for everything.",
    // visual: <SpendVisual />,
    href: "/marketplace",
  },
  {
    label: "CREATE",
    glow: "#f59e0b",
    labelColor: "text-amber-400",
    text: "Create - Buy, sell, rent, create, build, play games, earn rewards all in one currency — all in Joules.",
    visual: null,
    href: "/marketplace",
  },
  {
    label: "EARN",
    glow: "#3b82f6",
    labelColor: "text-blue-400",
    text: "Withdraw earnings anytime directly to your bank account.",
    // visual: <CashOutVisual />,
    href: "/payout",
  },
  {
    label: "RECHARGE",
    glow: "#10a37f",
    labelColor: "text-emerald-400",
    text: "Purchase Joules via UPI or card. No forex. No failed transactions.",
    // visual: <BuyVisual />,
    href: "/pricing",
  },
];

const JOULES_STEP = {
  kind: "joules",
  glow: "#7c3aed",
  tagColor: "text-violet-400",
  tag: "JOULES SYSTEM",
  title: "Joules system powers every transaction.",
  desc: "Create bundles of prompts and media, build apps, and rent or sell your generative assets all in one place.",
};

// ─── Main Section ─────────────────────────────────────────────────────────────
export default function FixesSection() {
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const { user } = useUser();
  const { openModal } = useAuthModal();
  const coinBalance = useCoinBalance();
  const balanceLoaded = useBalanceLoaded();

  const FEATURE_STEPS = [JOULES_STEP];

  const activeFeature = FEATURE_STEPS[activeFeatureIndex];

  return (
    <section className="relative overflow-hidden bg-background px-5 py-[35px] text-white md:px-12 md:py-12 lg:px-16">
      <div className="pointer-events-none absolute left-10 top-20 h-64 w-64 rounded-full bg-violet-700/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-4xl md:mb-16"
        >
          
          <h2 className="text-[2rem] font-bold leading-[1.06] md:text-5xl md:leading-tight">
            RentPrompts fixes all of this.{" "}
            <span className="text-violet-400">
              At once.
            </span>
          </h2>
          <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-white/45 md:mt-5 md:max-w-2xl md:text-base">
            One platform where you access all tools, create in one place, and make real money on your best work.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 42 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-6"
          style={{ overflowAnchor: "none" }}
        >
          <motion.div
            className="relative origin-top"
            style={{ transformOrigin: "50% 0%", overflowAnchor: "none" }}
          >
            <TiltCard
              glowColor={activeFeature.glow}
              floatDelay={0.15}
              floatAmp={4}
              surfaceClassName="bg-transparent from-transparent via-transparent to-transparent"
              className="min-h-[240px] md:min-h-[260px]"
              disableTilt
            >
              <div className="flex h-full flex-col gap-4 p-4 md:gap-5 md:p-5">
                <div className="grid flex-1 grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                  <motion.div
                    key={`joules-visual-${activeFeatureIndex}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex h-full flex-col items-center justify-center overflow-hidden rounded-[24px] border border-white/10 p-4 md:p-5"
                  >
                    <video
                      src="https://assets.rentprompts.com/seedance_2_5_explore_image-e11df8090a9a.mp4"
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="none"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-black/60" />
                    <div className="relative z-10 text-center">
                      <h4 className="text-[1.15rem] font-semibold leading-tight text-white md:text-[1.7rem]">
                        One currency for everything: Joules.
                      </h4>
                      <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-white/60 md:text-sm">
                        Buy in Joules, spend in Joules, earn in Joules — then cash out straight to your currency.
                      </p>

                      {user ? (
                        <Link
                          href="/pricing?openModal=true"
                          className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
                        >
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            width={18}
                            height={18}
                            alt="Coin"
                            className={cn(!balanceLoaded && "animate-spin-slow")}
                          />
                          {balanceLoaded ? formatBalance(coinBalance) : "…"} Joules · Recharge
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openModal("signup")}
                          className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-transform hover:scale-105"
                        >
                          Sign up and get your 10 Joules
                        </button>
                      )}
                    </div>
                  </motion.div>

                  <motion.div
                    key={`joules-content-${activeFeatureIndex}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-[22px] border border-white/10 bg-black/20 p-4 md:p-5"
                  >
                    <span className={cn("text-[10px] font-bold tracking-[0.2em] md:text-[11px]", activeFeature.tagColor)}>
                      {activeFeature.tag}
                    </span>
                    <div className="mt-4 grid grid-cols-2 gap-2 md:hidden">
                      {ACTION_CARDS.map((action) => (
                        <Link
                          key={`mobile-${action.label}`}
                          href={action.href}
                          className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-[10px] font-semibold tracking-[0.18em] text-white/80 transition-colors hover:bg-white/[0.06]"
                        >
                          {action.label}
                        </Link>
                      ))}
                    </div>

                    <div className="mt-4 hidden grid-cols-2 gap-2.5 md:mt-5 md:grid md:gap-3" style={{ perspective: "800px" }}>
                      {ACTION_CARDS.map((action, i) => {
                        const cardContent = (
                          <TiltCard
                            glowColor={action.glow}
                            floatDelay={i * 0.5}
                            floatAmp={5}
                            className="h-full cursor-pointer transition-transform hover:scale-[1.02] active:scale-95"
                          >
                            <div className="flex h-full min-h-[92px] flex-col gap-1 p-3 md:min-h-[100px] md:p-4">
                              <span className={`text-[10px] font-black tracking-widest md:text-xs ${action.labelColor}`}>{action.label}</span>
                              <p className="flex-1 text-[10px] leading-relaxed text-white/50 md:text-[11px]">{action.text}</p>
                              {action.visual}
                            </div>
                          </TiltCard>
                        );

                        return (
                          <motion.div
                            key={action.label}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.1 + i * 0.08 }}
                          >
                            <Link href={action.href} className="block h-full">
                              {cardContent}
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
