"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

const features = [
  {
    step: "01",
    label: "PAYMENTS",
    chip: "INR + USD",
    title:(
      <>
      Buy in <span className="text-violet-400">your currency</span>.<br/> Access everything without friction.
      </>
    ),
    desc: "Purchase credits in your currency via UPI or card. No failed transactions. No minimum spend to get started. Access the same models global enterprise teams use without the enterprise billing wall.",
    highlight:
      "No forex markup. No failed transactions. No minimum spend to get started.",
    accent: "#0ea5e9",
    glow: "rgba(14,165,233,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(7,28,82,0.94) 46%, rgba(22,90,196,0.82) 100%)",
  },
  {
    step: "02",
    label: "ALL MODELS",
    chip: "PAY PER RUN",
    title:(
      <>
      Every model.<span className="text-violet-400"> One account.</span><br/> Pay only for what you actually run.
      </>
    ) ,
    desc: "Premium text, image, video, and audio models all through one Joule balance. No monthly minimums. Experiment freely. Switch instantly. Stop paying for access you will never fully use.",
    highlight:
      "Experiment freely. Switch instantly. Stop paying for access you will never fully use.",
    accent: "#3b82f6",
    glow: "rgba(59,130,246,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(9,34,96,0.94) 44%, rgba(33,112,223,0.82) 100%)",
  },
  {
    step: "03",
    label: "0% TAKE",
    chip: "FOREVER",
    title:(
      <>
      <span className="text-violet-400">0% commission</span> on everything you earn in rewards and we mean forever.
      </>
    ),
    desc: "Bounties, battles, AI games prizes, we take nothing. Every Joule you earn is yours. Upwork takes 20 percent. Fiverr takes 20 percent. We take 0, today, tomorrow, always.",
    highlight: "Every Joule you earn in reward is yours",
    accent: "#6366f1",
    glow: "rgba(99,102,241,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(18,40,103,0.94) 44%, rgba(76,119,227,0.82) 100%)",
  },
  {
    step: "04",
    label: "SHIP FAST",
    chip: "ONE SESSION",
    title:(
      <>
      Raw idea to live,<span className="text-violet-400"><br/> earning product </span>in a single session
      </>
    ),
    desc: "No-code builder, instant publish, and a built-in marketplace. Your AI app can be earning before you close the tab. No hosting. No DevOps. No backend. Just your Joules and your idea.",
    highlight: "No hosting. No DevOps. No backend. Just your idea.",
    accent: "#7a73df",
    glow: "rgba(122,115,223,0.22)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(35,38,104,0.94) 46%, rgba(123,115,223,0.82) 100%)",
  },
  {
    step: "05",
    label: "LEARN + RUN",
    chip: "FUNDS ITSELF",
    title: (
      <>
      The only learning that<span className="text-violet-400"> literally funds itself.</span>
      </>
    ),
    desc: "Complete an Academy module, earn Joules. Spend those Joules to run the exact models you just learned about on the same platform, in the same session. Your education pays for your experimentation.",
    highlight: "Your education pays for your experimentation.",
    accent: "#b36ae0",
    glow: "rgba(179,106,224,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(55,35,108,0.94) 46%, rgba(178,108,224,0.84) 100%)",
  },
  {
    step: "06",
    label: "AUTO-LIST",
    chip: "UNDER 1 MIN",
    title: (
      <>
      Agentic listing — live and earning in <span className="text-violet-400">under a minute.</span>
      </>
    ),
    desc: "Our AI understands what you built and creates your marketplace listing automatically. No moderators. No copywriting. No setup. No upfront cost. Upload, go live, start earning. That is the whole process.",
    highlight: "Upload. Go live. Start earning.",
    accent: "#e266d7",
    glow: "rgba(226,102,215,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(83,34,108,0.94) 46%, rgba(226,102,215,0.86) 100%)",
  },
];

function FeaturePanel({ feature }) {
  return (
    <article
      data-unfair-card
      className="group relative min-h-[360px] w-[calc(100vw-4.75rem)] min-w-[calc(100vw-4.75rem)] max-w-[calc(100vw-4.75rem)] snap-start overflow-hidden rounded-[30px] border border-white/10 bg-transparent p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_80px_-50px_rgba(0,0,0,0.85)] transition-transform duration-300 hover:scale-[1.01] sm:min-w-[72vw] sm:max-w-none md:w-auto md:min-w-[680px] md:max-w-none md:p-7 xl:min-w-[760px]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at top right, ${feature.glow}, transparent 34%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),transparent)]" />
      <div className="pointer-events-none absolute inset-y-8 left-[168px] hidden w-px bg-white/8 md:block" />
      <div className="pointer-events-none absolute right-2 top-6 text-[120px] font-bold leading-none tracking-tighter text-white/[0.06] transition-all duration-700 md:right-6 md:top-4 md:text-[132px]">
        {feature.step}
      </div>

      <div className="relative z-10 grid h-full gap-5 md:grid-cols-[150px_1fr] md:gap-7">
        <div className="hidden h-full min-w-0 flex-col justify-between rounded-[22px] border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm md:flex md:p-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              {feature.label}
            </span>
            <div className="mt-5 text-6xl font-semibold leading-none tracking-[-0.08em] text-white">
              {feature.step}
            </div>
          </div>

          <span
            className="inline-flex w-fit rounded-full border px-3 py-1.5 text-[11px] font-semibold"
            style={{
              borderColor: `${feature.accent}55`,
              background: `${feature.accent}18`,
              color: feature.accent,
            }}
          >
            {feature.chip}
          </span>
        </div>

        <div className="flex h-full min-w-0 flex-col justify-between">
          <div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2 md:hidden">
                <span
                  className="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]"
                >
                  {feature.label}
                </span>
                <span
                  className="rounded-full border px-2.5 py-1 text-[10px] font-bold"
                  style={{
                    borderColor: `${feature.accent}44`,
                    background: `${feature.accent}15`,
                    color: feature.accent,
                  }}
                >
                  {feature.chip}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <h3 className="max-w-none text-[1.6rem] font-bold leading-[1.1] tracking-tight text-[#f0ede8] md:max-w-[18ch] md:text-[2.15rem]">
                  {feature.title}
                </h3>
                <span
                  className="hidden rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] md:inline-flex"
                  style={{
                    borderColor: `${feature.accent}40`,
                    background: `${feature.accent}14`,
                    color: feature.accent,
                  }}
                >
                  {feature.label}
                </span>
              </div>
            </div>

            <p className="mt-4 max-w-full text-[13px] leading-relaxed text-white/58 md:mt-5 md:max-w-[62ch] md:text-base">
              {feature.desc}
            </p>
          </div>

          <div className="mt-6">
            <div className="rounded-[22px] border border-white/10 bg-white/5 p-4 md:bg-transparent">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                Why It Matters
              </div>
              <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-[#f0ede8] md:mt-2 md:text-base">
                {feature.highlight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const UnfairAdvantageSection = () => {
  const { openModal } = useAuthModal();
  const { user } = useUser();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(max-width: 767px)");
    let intervalId: number | null = null;
    let resumeTimeoutId: number | null = null;
    let currentIndex = 0;

    const cards = () =>
      Array.from(container.querySelectorAll<HTMLElement>("[data-unfair-card]"));

    const clearResumeTimeout = () => {
      if (resumeTimeoutId !== null) {
        window.clearTimeout(resumeTimeoutId);
        resumeTimeoutId = null;
      }
    };

    const stopAutoScroll = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const getScrollLeftForCard = (card: HTMLElement) => {
      const cardRect = card.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      return cardRect.left - containerRect.left + container.scrollLeft;
    };

    const syncIndexToViewport = () => {
      const items = cards();
      if (!items.length) return;

      const viewportCenter = container.scrollLeft + container.clientWidth / 2;
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      items.forEach((item, index) => {
        const itemCenter = getScrollLeftForCard(item) + item.offsetWidth / 2;
        const distance = Math.abs(itemCenter - viewportCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      currentIndex = closestIndex;
    };

    const scrollToCard = (index: number) => {
      const items = cards();
      if (!items.length) return;

      currentIndex = (index + items.length) % items.length;
      container.scrollTo({
        left: getScrollLeftForCard(items[currentIndex]),
        behavior: "smooth",
      });
    };

    const startAutoScroll = () => {
      if (!mediaQuery.matches || intervalId !== null) return;

      intervalId = window.setInterval(() => {
        const items = cards();
        if (items.length < 2) return;
        scrollToCard(currentIndex + 1);
      }, 2800);
    };

    const pauseAndResume = () => {
      if (!mediaQuery.matches) return;
      stopAutoScroll();
      clearResumeTimeout();
      syncIndexToViewport();
      resumeTimeoutId = window.setTimeout(() => {
        syncIndexToViewport();
        startAutoScroll();
      }, 4000);
    };

    const handleMediaChange = () => {
      stopAutoScroll();
      clearResumeTimeout();
      syncIndexToViewport();
      if (mediaQuery.matches) startAutoScroll();
    };

    const handleScroll = () => {
      syncIndexToViewport();
    };

    handleMediaChange();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
    } else {
      mediaQuery.addListener(handleMediaChange);
    }

    container.addEventListener("touchstart", pauseAndResume, { passive: true });
    container.addEventListener("pointerdown", pauseAndResume);
    container.addEventListener("wheel", pauseAndResume, { passive: true });
    container.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      stopAutoScroll();
      clearResumeTimeout();
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleMediaChange);
      } else {
        mediaQuery.removeListener(handleMediaChange);
      }
      container.removeEventListener("touchstart", pauseAndResume);
      container.removeEventListener("pointerdown", pauseAndResume);
      container.removeEventListener("wheel", pauseAndResume);
      container.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-background px-6 py-[43px] text-[#f0ede8] md:px-12 md:py-12 lg:px-16">
        <div className="pointer-events-none absolute left-8 top-24 h-64 w-64 rounded-full bg-violet-700/8 blur-3xl" />
        <div className="pointer-events-none absolute bottom-8 right-8 h-72 w-72 rounded-full bg-cyan-500/8 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-end">
            <div className="min-w-0">
              <h2
                className="block !text-[clamp(28px,7.2vw,34px)] font-extrabold leading-[0.98] tracking-[-0.06em] text-[#f0ede8] md:hidden"
              >
                Six things no other
                <br />
                AI platform
                <br />
                <span className="text-violet-400">dares to offer.</span>
              </h2>
              <h2
                className="hidden text-3xl font-extrabold leading-[0.98] tracking-[-0.06em] text-[#f0ede8] md:block md:text-5xl lg:text-6xl"
              >
                Six things no other
                <br />
                AI platform
                <br />
                <span className="text-violet-400">dares to offer.</span>
              </h2>
            </div>

            <div className="min-w-0 space-y-4">
              <p className="max-w-full pr-1 text-sm leading-[1.75] text-white/58 md:max-w-xl md:pr-0 md:text-lg md:leading-relaxed">
                We didn&apos;t build another AI tool wrapper. We built the missing
                economic layer for individuals and businesses who the fragmented AI
                world forgot to design for.
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-end gap-3">
            <button 
              onClick={() => {
                if (scrollRef.current) {
                  const card = scrollRef.current.querySelector('[data-unfair-card]');
                  const cardWidth = card?.clientWidth || 500;
                  scrollRef.current.scrollBy({ left: -(cardWidth + 20), behavior: 'smooth' });
                }
              }}
              className="hidden items-center justify-center rounded-full border border-white/10 bg-white/5 p-2.5 text-white/70 shadow-lg transition-all hover:bg-white/10 hover:text-white active:scale-95 md:flex"
              aria-label="Previous"
            >
              <ChevronRight className="h-5 w-5 rotate-180" />
            </button>
            <button 
              onClick={() => {
                if (scrollRef.current) {
                  const card = scrollRef.current.querySelector('[data-unfair-card]');
                  const cardWidth = card?.clientWidth || 500;
                  scrollRef.current.scrollBy({ left: cardWidth + 20, behavior: 'smooth' });
                }
              }}
              className="hidden items-center justify-center rounded-full border border-white/10 bg-white/5 p-2.5 text-white/70 shadow-lg transition-all hover:bg-white/10 hover:text-white active:scale-95 md:flex"
              aria-label="Next"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="-mx-6 mt-6 overflow-x-auto no-scrollbar pl-8 pr-6 pb-5 md:-mx-12 md:px-12 lg:-mx-16 lg:px-16"
          >
            <div className="flex w-max min-w-full gap-5 snap-x snap-mandatory">
              {features.map((feature) => (
                <FeaturePanel key={feature.step} feature={feature} />
              ))}
            </div>
          </div>

          <div className="mt-12 flex items-center justify-center gap-3">
            {user ? (
              <>
                <p className="text-base text-white/42">Ready to get started?</p>
                <Link href="/marketplace">
                  <Badge
                    className="flex cursor-pointer items-center gap-1 px-4 py-1.5 text-sm font-medium shadow-sm"
                    variant="default"
                  >
                    Go to Marketplace <ChevronRight className="h-4 w-4" />
                  </Badge>
                </Link>
              </>
            ) : (
              <>
                <p className="text-base text-white/42">Already have an account?</p>
                <button onClick={() => openModal("signin")}>
                  <Badge
                    className="flex cursor-pointer items-center gap-1 px-4 py-1.5 text-sm font-medium shadow-sm"
                    variant="default"
                  >
                    Sign in <ChevronRight className="h-4 w-4" />
                  </Badge>
                </button>
              </>
            )}
          </div>
        </div>
      </section>
  );
};

export default UnfairAdvantageSection;
