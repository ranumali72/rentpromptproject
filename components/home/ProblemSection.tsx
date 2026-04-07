"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ProblemCardData = {
  label?: string;
  title: string;
  description: string;
  tag?: string;
  tagClassName?: string;
  glowColor: string;
  surfaceClassName: string;
  cardClassName?: string;
  visual?: ReactNode;
  overlay?: string;
  headlineClassName?: string;
};

function SubscriptionVisual() {
  const apps = [
    { name: "ChatGPT", color: "#10a37f", symbol: "✦" },
    { name: "Midjourney", color: "#6366f1", symbol: "◆" },
    { name: "Notion", color: "#64748b", symbol: "○" },
    { name: "Figma", color: "#f24e1e", symbol: "◈" },
    { name: "Claude", color: "#d97706", symbol: "◉" },
  ];

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative h-full w-56">
        {apps.map((app, index) => (
          <motion.div
            key={app.name}
            className="absolute flex items-center gap-2 rounded-[20px] border border-black/5 bg-white/75 px-3 py-2 shadow-[0_18px_40px_-26px_rgba(15,23,42,0.35)] backdrop-blur-sm"
            style={{
              top: `${index * 16}%`,
              right: `${index * 6}%`,
              width: "88%",
              zIndex: apps.length - index,
            }}
            animate={{ y: [0, -(index + 1) * 2.5, 0] }}
            transition={{
              duration: 3.5 + index * 0.4,
              delay: index * 0.25,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="text-sm" style={{ color: app.color }}>
              {app.symbol}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[11px] font-semibold text-stone-800">
                {app.name}
              </div>
              <div className="truncate text-[10px] text-stone-500">
                Another tool to manage
              </div>
            </div>
            <motion.span
              className="ml-auto text-[11px] font-bold text-orange-500"
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{
                duration: 1.6,
                delay: index * 0.3,
                repeat: Infinity,
              }}
            >
              $
            </motion.span>
          </motion.div>
        ))}
      </div>

      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="absolute bottom-6 text-lg font-black text-orange-500/80"
          style={{ right: `${22 + index * 14}%` }}
          animate={{ y: [0, -18, 0], opacity: [0.2, 0.7, 0.2] }}
          transition={{
            duration: 2.2,
            delay: index * 0.55,
            repeat: Infinity,
          }}
        >
          $
        </motion.span>
      ))}
    </div>
  );
}

function ScatteredVisual() {
  const tools = [
    { name: "Prompts", color: "#64748b", symbol: "○", label: "Saved in docs" },
    { name: "Workflows", color: "#8b5cf6", symbol: "⟳", label: "Managed elsewhere" },
    { name: "Assets", color: "#f59e0b", symbol: "✦", label: "Designed separately" },
    { name: "Outputs", color: "#3b82f6", symbol: "◫", label: "Shared in folders" },
  ];

  const positions = [
    { top: "2%", left: "2%", rotate: -6 },
    { top: "6%", left: "54%", rotate: 5 },
    { top: "52%", left: "8%", rotate: 4 },
    { top: "56%", left: "56%", rotate: -5 },
  ];

  return (
    <div className="relative h-full min-h-[180px] w-full">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 200 130"
      >
        {[
          [20, 16, 110, 32],
          [110, 32, 170, 16],
          [20, 80, 110, 95],
          [110, 95, 170, 82],
          [20, 16, 20, 80],
          [170, 16, 170, 82],
        ].map(([x1, y1, x2, y2], index) => (
          <motion.line
            key={index}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(124,58,237,0.18)"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: [0, -16] }}
            transition={{
              duration: 3,
              delay: index * 0.3,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </svg>

      {tools.map((tool, index) => (
        <motion.div
          key={tool.name}
          className="absolute flex items-center gap-2 rounded-[18px] border border-black/5 bg-white/75 px-2.5 py-2 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm"
          style={{
            top: positions[index].top,
            left: positions[index].left,
            width: "42%",
            rotate: positions[index].rotate,
          }}
          animate={{ y: [0, -(index + 1) * 3, 0] }}
          transition={{
            duration: 3.8 + index * 0.5,
            delay: index * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span className="text-sm" style={{ color: tool.color }}>
            {tool.symbol}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[10px] font-semibold text-stone-800">
              {tool.name}
            </div>
            <div className="truncate text-[9px] text-stone-500">{tool.label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function UnusedVisual() {
  const models = [
    {
      name: "GPT-4o",
      color: "#10a37f",
      launched: "2 weeks ago",
      uses: 0,
      status: "Never opened",
    },
    {
      name: "Claude 3.5",
      color: "#d97706",
      launched: "Last month",
      uses: 3,
      status: "3 prompts only",
    },
    {
      name: "Gemini Ultra",
      color: "#3b82f6",
      launched: "3 weeks ago",
      uses: 0,
      status: "Never opened",
    },
    {
      name: "Llama 3.1",
      color: "#8b5cf6",
      launched: "This week",
      uses: 0,
      status: "Just launched",
    },
  ];

  return (
    <div className="relative flex w-full flex-col gap-2">
      {models.map((model, index) => (
        <motion.div
          key={model.name}
          className="flex items-center gap-3 rounded-[18px] border border-black/5 bg-white/75 px-3 py-2 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm"
          animate={{
            opacity: model.uses === 0 ? [0.45, 0.62, 0.45] : [0.72, 1, 0.72],
          }}
          transition={{
            duration: 3.5 + index * 0.4,
            delay: index * 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <motion.div
            className="h-2 w-2 flex-shrink-0 rounded-full"
            style={{ background: model.color }}
            animate={{
              opacity: model.uses === 0 ? [0.2, 0.45, 0.2] : [0.7, 1, 0.7],
            }}
            transition={{ duration: 2.5, delay: index * 0.3, repeat: Infinity }}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-800">
                {model.name}
              </span>
              {index === 3 ? (
                <span
                  className="rounded-full px-1.5 py-0.5 text-[8px] font-bold"
                  style={{
                    background: `${model.color}26`,
                    color: model.color,
                  }}
                >
                  NEW
                </span>
              ) : null}
            </div>
            <div className="text-[9px] text-stone-500">{model.launched}</div>
          </div>

          <div className="flex-shrink-0 text-right">
            <div
              className="text-[10px] font-medium"
              style={{
                color: model.uses === 0 ? "rgba(239,68,68,0.7)" : model.color,
              }}
            >
              {model.status}
            </div>
            <div className="text-[9px] text-stone-400">
              {model.uses === 0 ? "0 prompts" : `${model.uses} prompts`}
            </div>
          </div>
        </motion.div>
      ))}

      <motion.div
        className="pointer-events-none absolute -bottom-1 right-0 text-right"
        animate={{ opacity: [0.05, 0.13, 0.05] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <div className="text-4xl font-black leading-none text-stone-700">$80/mo</div>
        <div className="text-[9px] text-stone-500">billed in full</div>
      </motion.div>
    </div>
  );
}

function OthersEarnVisual() {
  const earners = [
    {
      name: "Creator A",
      color: "#10a37f",
      symbol: "✦",
      earn: "+$420/mo",
      x: -120,
      y: -18,
    },
    {
      name: "Creator B",
      color: "#f97316",
      symbol: "◈",
      earn: "+$280/mo",
      x: 100,
      y: -22,
    },
    {
      name: "Creator C",
      color: "#6366f1",
      symbol: "◆",
      earn: "+$190/mo",
      x: -10,
      y: 62,
    },
  ];

  return (
    <div className="relative flex h-36 items-center justify-center md:h-40">
      {earners.map((earner, index) => (
        <motion.div
          key={earner.name}
          className="absolute flex items-center gap-2 rounded-[18px] border border-black/5 bg-white/75 px-2.5 py-2 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm"
          animate={{
            x: earner.x,
            y: [earner.y, earner.y - (index + 1) * 3, earner.y],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 3 + index * 0.4,
            delay: index * 0.35,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span className="text-sm" style={{ color: earner.color }}>
            {earner.symbol}
          </span>
          <div>
            <div className="text-[10px] font-medium text-stone-700">
              {earner.name}
            </div>
            <div className="text-[10px] font-bold" style={{ color: earner.color }}>
              {earner.earn}
            </div>
          </div>
        </motion.div>
      ))}

      <motion.div
        className="relative z-10 rounded-[20px] border border-black/5 bg-white/80 px-4 py-3 text-center shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm"
        animate={{
          boxShadow: [
            "0 18px 40px -28px rgba(15,23,42,0.18)",
            "0 24px 50px -26px rgba(99,102,241,0.28)",
            "0 18px 40px -28px rgba(15,23,42,0.18)",
          ],
        }}
        transition={{ duration: 2.8, repeat: Infinity }}
      >
        <div className="text-xs font-bold text-stone-800">Your Prompt</div>
        <div className="mt-0.5 text-[10px] text-stone-500">$0 earned</div>
      </motion.div>

      {earners.map((earner, index) => (
        <motion.span
          key={`${earner.name}-spark`}
          className="pointer-events-none absolute text-xs font-bold text-orange-500/75"
          animate={{
            x: [0, earner.x * 0.4],
            y: [0, earner.y * 0.4],
            opacity: [0.8, 0],
            scale: [1, 0.5],
          }}
          transition={{
            duration: 1.4,
            delay: index * 0.45,
            repeat: Infinity,
            ease: "easeOut",
          }}
        >
          ◈
        </motion.span>
      ))}
    </div>
  );
}

function BillingVisual() {
  const currencyCards = [
    { symbol: "₹", name: "INR", color: "#f59e0b", status: "Blocked", delay: 0 },
    { symbol: "€", name: "EUR", color: "#6366f1", status: "Markup 4%", delay: 0.3 },
    { symbol: "£", name: "GBP", color: "#8b5cf6", status: "Blocked", delay: 0.6 },
    { symbol: "¥", name: "JPY", color: "#3b82f6", status: "No access", delay: 0.9 },
  ];

  return (
    <div className="relative flex h-40 w-full items-center gap-3 overflow-hidden">
      <div className="flex flex-1 gap-2.5 overflow-hidden">
        {currencyCards.map((currency, index) => (
          <motion.div
            key={currency.name}
            className="flex flex-shrink-0 flex-col items-center gap-1 rounded-[18px] border border-black/5 bg-white/80 px-3 py-2.5 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm"
            animate={{
              y: [0, -(index % 2 === 0 ? 4 : 6), 0],
              opacity: [0.65, 0.95, 0.65],
            }}
            transition={{
              duration: 3.2 + index * 0.4,
              delay: currency.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span
              className="text-xl font-bold leading-none"
              style={{ color: currency.color }}
            >
              {currency.symbol}
            </span>
            <span className="text-[10px] font-semibold text-stone-800">
              {currency.name}
            </span>
            <span className="text-[9px] text-rose-500/85">{currency.status}</span>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-shrink-0 flex-col items-center justify-center gap-1 self-stretch px-1">
        {[0, 1, 2, 3, 4].map((index) => (
          <motion.div
            key={index}
            className="w-0.5 rounded-full bg-rose-500/45"
            style={{ height: "14px" }}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.5, delay: index * 0.15, repeat: Infinity }}
          />
        ))}
      </div>

      <motion.div
        className="flex flex-shrink-0 flex-col items-center gap-1.5 rounded-[20px] border border-rose-200/70 bg-rose-50 px-4 py-3 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)]"
        animate={{
          borderColor: [
            "rgba(251,191,189,0.7)",
            "rgba(244,63,94,0.6)",
            "rgba(251,191,189,0.7)",
          ],
        }}
        transition={{ duration: 2.2, repeat: Infinity }}
      >
        <motion.div
          className="text-2xl leading-none"
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ⛔
        </motion.div>
        <div className="text-[11px] font-semibold text-rose-700">API Access</div>
        <div className="text-[9px] text-rose-500">Requires USD card</div>
      </motion.div>
    </div>
  );
}

function SectionHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mb-14 max-w-3xl text-center"
    >
      <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70 shadow-sm">
        The Problem
      </span>
      
    </motion.div>
  );
}

function ProblemCard({
  card,
  index,
  isHighlighted,
  onHoverStart,
  onHoverEnd,
}: {
  card: ProblemCardData;
  index: number;
  isHighlighted: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.55,
        delay: index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "group relative flex h-[495px] w-full snap-start flex-col overflow-hidden rounded-[28px] border border-white/10 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_28px_80px_-42px_rgba(0,0,0,0.95)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_34px_100px_-40px_rgba(0,0,0,0.98)] md:h-[555px] md:p-7",
        card.surfaceClassName,
        card.cardClassName
      )}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[28px] blur-2xl transition-opacity duration-300",
          isHighlighted ? "opacity-100" : "opacity-0"
        )}
        style={{
          background: `radial-gradient(circle at 50% 0%, ${card.glowColor}50 0%, transparent 58%)`,
        }}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300",
          isHighlighted ? "opacity-100" : "opacity-0"
        )}
        style={{
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px ${card.glowColor}30, 0 0 38px -12px ${card.glowColor}66`,
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0.13),rgba(255,255,255,0.03)_45%,transparent)]" />
      <div className="pointer-events-none absolute inset-0 opacity-70 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_0%,transparent_34%,transparent_68%,rgba(255,255,255,0.03)_100%)]" />
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      {card.overlay ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{ background: card.overlay }}
        />
      ) : null}

      <div className="relative z-10 flex h-full flex-col">
        <div className="space-y-4">
          {card.label ? (
            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary-foreground">
              {card.label}
            </span>
          ) : null}
          <h3
            className={cn(
              "max-w-[13ch] text-[1.6rem] font-semibold leading-[1] tracking-[-0.04em] text-white md:text-[1.85rem] lg:text-[2rem]",
              card.headlineClassName
            )}
          >
            {card.title}
          </h3>
        </div>

        {card.visual ? (
          <div className="flex min-h-[170px] flex-1 items-center justify-center py-4 md:min-h-[190px]">
            {card.visual}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <p className="mt-auto max-w-[38ch] text-[13px] leading-relaxed text-white/65 md:text-sm">
          {card.description}
        </p>

        {card.tag ? (
          <span
            className={cn(
              "mt-4 inline-flex w-fit rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[10px] font-medium text-white/75 shadow-sm backdrop-blur-sm",
              card.tagClassName
            )}
          >
            {card.tag}
          </span>
        ) : null}
      </div>
    </motion.article>
  );
}

const CARDS: ProblemCardData[] = [
  {
    title: "Subscription overload is silently bleeding you.",
    description:
      "Many tools, many bills, many logins, and you still cannot do everything you need in one session. You are not buying outcomes. You are spending more time managing than building.",
    tag: "Average creator maintains 5+ paid subscriptions",
    tagClassName: "border-white/10 bg-black/20 text-white/75",
    glowColor: "#8b5cf6",
    surfaceClassName: "bg-[linear-gradient(180deg,#1d1e22_0%,#17181c_100%)]",
    overlay:
      "radial-gradient(circle at top right, rgba(255,255,255,0.06), transparent 34%)",
    visual: <SubscriptionVisual />,
  },
  {
    title: "You build everywhere. You own nothing.",
    description:
      "Prompts in Notion. Workflows in Make. Assets in Canva. There is no single home for your AI work and no way to monetize it.",
    tag: "Scattered creation never compounds into income",
    tagClassName: "border-indigo-200/15 bg-black/25 text-white/80",
    glowColor: "#60a5fa",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#505260_0%,#3a3d4a_42%,#1d2027_100%)]",
    overlay:
      "linear-gradient(135deg,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0.03)_34%,transparent_36%),radial-gradient(circle_at_top_left,rgba(129,140,248,0.18),transparent_38%)",
    visual: <ScatteredVisual />,
  },
  {
    title: "You pay for everything. You actually use very little.",
    description:
      "New models ship every week. You barely explored the last one before the next launched. Billed for full access you will never fully use.",
    tag: "Most users utilize less than 30% of what they pay for",
    tagClassName: "border-amber-200/20 bg-amber-300/15 text-amber-50",
    glowColor: "#facc15",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#554a2d_0%,#332c1d_38%,#17181c_100%)]",
    overlay:
      "radial-gradient(circle at top right, rgba(250,204,21,0.16), transparent 40%)",
    visual: <UnusedVisual />,
  },
  {
    title: "Your best creation makes everyone money except you.",
    description:
      "You cracked a prompt that produces stunning results every time. You built a workflow that saves 10 hours a week. It sits in a folder. Your best creations are being given away for free.",
    tag: "Skills and creations never become income",
    tagClassName: "border-indigo-200/15 bg-indigo-300/15 text-indigo-50",
    glowColor: "#818cf8",
    surfaceClassName: "bg-[linear-gradient(180deg,#232845_0%,#191d2a_100%)]",
    overlay:
      "radial-gradient(circle at top right, rgba(129,140,248,0.16), transparent 42%)",
    visual: <OthersEarnVisual />,
  },
  {
    title: "USD billing and API access are still a wall for builders.",
    description:
      "International payments, forex markup, and friction make experimentation expensive. Builders face unnecessary barriers before even starting.",
    tag: "USD-only billing and API friction slow experimentation",
    tagClassName: "border-fuchsia-200/15 bg-fuchsia-300/15 text-fuchsia-50",
    glowColor: "#f472b6",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#3b2337_0%,#241e25_42%,#17181c_100%)]",
    overlay:
      "radial-gradient(circle at top right, rgba(244,114,182,0.14), transparent 44%)",
    visual: <BillingVisual />,
  },
];

export default function ProblemSection() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const autoCyclePausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(null);
  const visibleIndexesRef = useRef<number[]>([0, 1, 2]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null);
  const [stackMetrics, setStackMetrics] = useState({
    enabled: false,
    cardWidth: 0,
    gap: 20,
    scrollLeft: 0,
  });

  const pauseAutoCycleTemporarily = (delay = 4500) => {
    autoCyclePausedRef.current = true;

    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }

    resumeTimerRef.current = window.setTimeout(() => {
      autoCyclePausedRef.current = false;
    }, delay);
  };

  const syncVisibleCards = useCallback(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const cards = Array.from(
      slider.querySelectorAll<HTMLElement>("[data-problem-card]")
    );

    if (!cards.length) return;

    const sliderBounds = slider.getBoundingClientRect();
    const visibleIndexes = cards
      .map((card, index) => {
        const bounds = card.getBoundingClientRect();
        const visibleWidth =
          Math.min(bounds.right, sliderBounds.right) -
          Math.max(bounds.left, sliderBounds.left);
        const isVisible = visibleWidth > bounds.width * 0.35;

        return isVisible ? index : -1;
      })
      .filter((index) => index !== -1);

    visibleIndexesRef.current = visibleIndexes.length ? visibleIndexes : [0];

    setActiveCardIndex((currentIndex) =>
      visibleIndexesRef.current.includes(currentIndex)
        ? currentIndex
        : visibleIndexesRef.current[0]
    );
  }, []);

  const syncSliderMetrics = useCallback(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const enabled = window.innerWidth >= 768;
    const gap = 20;
    const cardWidth = enabled
      ? Math.max((slider.clientWidth - gap * 2) / 3 - 18, 0)
      : 0;

    setStackMetrics((current) => {
      const next = {
        enabled,
        cardWidth,
        gap,
        scrollLeft: slider.scrollLeft,
      };

      const didChange =
        current.enabled !== next.enabled ||
        Math.abs(current.cardWidth - next.cardWidth) > 0.5 ||
        current.gap !== next.gap ||
        Math.abs(current.scrollLeft - next.scrollLeft) > 0.5;

      return didChange ? next : current;
    });

    syncVisibleCards();
  }, [syncVisibleCards]);

  useEffect(() => {
    syncSliderMetrics();

    const intervalId = window.setInterval(() => {
      if (autoCyclePausedRef.current || hoveredCardIndex !== null) return;

      setActiveCardIndex((currentIndex) => {
        const visibleIndexes = visibleIndexesRef.current.length
          ? visibleIndexesRef.current
          : [0];
        const currentVisibleIndex = visibleIndexes.indexOf(currentIndex);

        if (currentVisibleIndex === -1) {
          return visibleIndexes[0];
        }

        return visibleIndexes[(currentVisibleIndex + 1) % visibleIndexes.length];
      });
    }, 3200);

    const handleResize = () => {
      syncSliderMetrics();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("resize", handleResize);
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [hoveredCardIndex, syncSliderMetrics]);

  const handleManualScroll = () => {
    pauseAutoCycleTemporarily();
    syncSliderMetrics();
  };

  const handleSliderWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const slider = sliderRef.current;
    if (!slider) return;

    if (window.innerWidth < 768) {
      pauseAutoCycleTemporarily();
      return;
    }

    const delta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;

    if (!delta) return;

    slider.scrollLeft += delta;
    if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) {
      event.preventDefault();
    }

    pauseAutoCycleTemporarily();
    syncSliderMetrics();
  };

  const getCardShellStyle = (index: number): CSSProperties => {
    const style: CSSProperties = {
      zIndex: 50 - index * 10,
    };

    if (stackMetrics.enabled && stackMetrics.cardWidth > 0) {
      style.width = `${stackMetrics.cardWidth}px`;
      style.flexBasis = `${stackMetrics.cardWidth}px`;
    }

    if (!stackMetrics.enabled || stackMetrics.cardWidth <= 0) {
      return style;
    }

    const { cardWidth, gap, scrollLeft } = stackMetrics;
    const unit = cardWidth + gap;
    const frontPeek = 28;
    const backPeek = 14;

    if (index === 3) {
      const progress = Math.min(Math.max(scrollLeft / unit, 0), 1);
      const startOffset = -(gap + frontPeek);
      style.transform = `translateX(${startOffset * (1 - progress)}px)`;
    }

    if (index === 4) {
      const firstPhase = Math.min(Math.max(scrollLeft / unit, 0), 1);
      const secondPhase = Math.min(Math.max((scrollLeft - unit) / unit, 0), 1);
      const startOffset = -(unit + gap + backPeek);
      const middleOffset = -(gap + frontPeek);
      const offset =
        secondPhase > 0
          ? middleOffset * (1 - secondPhase)
          : startOffset + (middleOffset - startOffset) * firstPhase;

      style.transform = `translateX(${offset}px)`;
    }

    return style;
  };

  return (
    <section className="relative overflow-hidden bg-background px-6 py-24 text-white md:px-12 lg:px-16">
      <div className="pointer-events-none absolute left-10 top-20 h-64 w-64 rounded-full bg-violet-700/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <SectionHeader />

        <div
          ref={sliderRef}
          className="-mx-6 overflow-x-auto no-scrollbar px-6 pb-4 md:-mx-12 md:px-12 lg:-mx-16 lg:px-16"
          onScroll={handleManualScroll}
          onMouseLeave={() => {
            setHoveredCardIndex(null);
          }}
          onTouchStart={() => {
            pauseAutoCycleTemporarily();
          }}
          onWheel={handleSliderWheel}
        >
          <div className="flex w-max min-w-full gap-5 snap-x snap-mandatory">
            {CARDS.map((card, index) => (
              <div
                key={card.title}
                data-problem-card
                className="relative shrink-0 basis-[80%] sm:basis-[58%] md:basis-auto"
                style={getCardShellStyle(index)}
              >
                <ProblemCard
                  card={card}
                  index={index}
                  isHighlighted={
                    hoveredCardIndex === index ||
                    (hoveredCardIndex === null && activeCardIndex === index)
                  }
                  onHoverStart={() => {
                    setHoveredCardIndex(index);
                    setActiveCardIndex(index);
                  }}
                  onHoverEnd={() => {
                    setHoveredCardIndex(null);
                    pauseAutoCycleTemporarily(2200);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
