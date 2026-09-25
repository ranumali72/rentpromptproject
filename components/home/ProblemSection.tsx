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

const PROBLEM_IMAGE_BASE = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/problem-images`;

type ProblemCardData = {
  label?: string;
  title: string | ReactNode;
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

function ProblemImageVisual({
  imageUrl,
  className,
}: {
  imageUrl: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative h-[244px] w-full overflow-hidden rounded-[24px] bg-black md:h-[308px]",
        className
      )}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.24) 42%, rgba(0,0,0,0.62) 100%), url("${imageUrl}")`,
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/35 to-transparent" />
    </div>
  );
}

function SubscriptionVisual() {
  return (
    <ProblemImageVisual
      imageUrl={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp%20Image%202026-04-14%20at%2023-937e68e5be86.webp`}
    />
  );
}

function ScatteredVisual() {
  return (
    <ProblemImageVisual
      imageUrl={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/2ndimage-362c03da6b67.webp`}
    />
  );
}

function UnusedVisual() {
  return (
    <ProblemImageVisual
      imageUrl={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/3rdimage-76d75abe317f.webp`}
    />
  );
}

function OthersEarnVisual() {
  return (
    <ProblemImageVisual
      imageUrl={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/4th-a29df057acd7.webp`}
    />
  );
}

function BillingVisual() {
  return (
    <ProblemImageVisual
      imageUrl={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/5thimage-c8ec9d6dfc7b.webp`}
    />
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
        "group relative flex h-[430px] w-full snap-start flex-col overflow-hidden rounded-[28px] border border-white/10 bg-black/75 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_28px_80px_-46px_rgba(0,0,0,0.82)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_34px_100px_-42px_rgba(0,0,0,0.88)] md:h-[555px] md:p-7",
        card.cardClassName
      )}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300",
          isHighlighted ? "opacity-100" : "opacity-0"
        )}
        style={{
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px rgba(255,255,255,0.12)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01)_45%,transparent)]" />
      {card.overlay ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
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
              " max-w-full pr-2 text-[1.18rem] font-semibold leading-[1] tracking-[-0.04em] text-white md:text-[1.35rem] lg:text-[1.5rem]",
              card.headlineClassName
            )}
          >
            {card.title}
          </h3>
        </div>

        {card.visual ? (
          <div className="flex min-h-[150px] flex-1 items-center justify-center py-2 md:min-h-[190px] md:py-3">
            {card.visual}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <p className="mt-auto line-clamp-2 max-w-full pr-1 text-[12px] leading-relaxed text-white/65 md:text-sm">
          {card.description}
        </p>

        {card.tag ? (
          <span
            className={cn(
              "mt-3 inline-flex w-fit rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-medium text-white/75 shadow-sm backdrop-blur-sm",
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
  // {
  //   title: "Subscription overload is silently bleeding you.",
    
  //   description:
  //     "Many tools, many bills, many logins, and you still cannot do everything you need in one session. You are not buying outcomes. You are spending more time managing than building.",
  //   tag: "Average creator maintains 5+ paid subscriptions",
  //   tagClassName: "border-white/12 bg-transparent text-white/78",
  //   glowColor: "#8b5cf6",
  //   surfaceClassName: "bg-[linear-gradient(180deg,#1d1e22_0%,#17181c_100%)]",
  //   visual: <SubscriptionVisual />,
  // },
  {
  title: (
    <>
      <span className="text-red-400">Subscription overload</span> is silently bleeding you.
    </>
  ),
  description:
    "Many tools, many bills, many logins, and you still cannot do everything you need in one session. You are not buying outcomes. You are spending more time managing than building.",
  tag: "Average creator maintains 5+ paid subscriptions",
  tagClassName: "border-white/12 bg-transparent text-white/78",
  glowColor: "#8b5cf6",
  surfaceClassName: "bg-[linear-gradient(180deg,#1d1e22_0%,#17181c_100%)]",
  visual: <SubscriptionVisual />,
},
  {
    title: (
      <>
     You build everywhere. <span className="text-green-300">You own nothing.</span> 
    </>
    ),
    description:
      "Prompts in Notion. Workflows in Make. Assets in Canva. There is no single home for your AI work and no way to monetize it.",
    tag: "Scattered creation never compounds into income",
    tagClassName: "border-indigo-200/18 bg-transparent text-indigo-100/90",
    glowColor: "#60a5fa",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#505260_0%,#3a3d4a_42%,#1d2027_100%)]",
    visual: <ScatteredVisual />,
  },
  {
    title: (
      <>
    <span className="text-blue-400">You pay for everything .</span> You actually use very little.
      </>
    ),
    description:
      "New models ship every week. You barely explored the last one before the next launched. Billed for full access you will never fully use.",
    tag: "Most users utilize less than 30% of what they pay for",
    tagClassName: "border-amber-200/20 bg-transparent text-amber-100",
    glowColor: "#facc15",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#554a2d_0%,#332c1d_38%,#17181c_100%)]",
    visual: <UnusedVisual />,
  },
  {
    title:(
      <>
       Your best creation makes<span className="text-pink-300"> everyone money except you.</span> 
      </>
    ) ,
    description:
      "You cracked a prompt that produces stunning results every time. You built a workflow that saves 10 hours a week. It sits in a folder. Your best creations are being given away for free.",
    tag: "Skills and creations never become income",
    tagClassName: "border-indigo-200/18 bg-transparent text-indigo-100",
    glowColor: "#818cf8",
    surfaceClassName: "bg-[linear-gradient(180deg,#232845_0%,#191d2a_100%)]",
    visual: <OthersEarnVisual />,
  },
  {
    title: (
      <>
      USD billing and API access are still a<span className="text-orange-300"> wall for builders.</span>
      </>
    ),
    description:
      "International payments, forex markup, and friction make experimentation expensive. Builders face unnecessary barriers before even starting.",
    tag: "USD-only billing and API friction slow experimentation",
    tagClassName: "border-fuchsia-200/18 bg-transparent text-fuchsia-100",
    glowColor: "#f472b6",
    surfaceClassName:
      "bg-[linear-gradient(180deg,#3b2337_0%,#241e25_42%,#17181c_100%)]",
    visual: <BillingVisual />,
  },
];

export default function ProblemSection() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const autoCyclePausedRef = useRef(false);
  const resumeTimerRef = useRef<any>(null);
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
      ? Math.max(((slider.clientWidth - gap * 2) / 3 - 18) * 2, 0)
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
      zIndex: 10 - index * 2,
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
    <section className="relative overflow-hidden bg-background px-6 py-[43px] text-white md:px-12 md:py-12 lg:px-16">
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
                // card.title is JSX, so it can't be a key; CARDS is a static list.
                key={index}
                data-problem-card
                className="relative shrink-0 basis-[calc(100vw-5.5rem)] max-w-[22rem] md:max-w-none md:basis-auto"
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
