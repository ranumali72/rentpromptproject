"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { Button } from "@/components/ui/button";
import SearchWrapper from "@/components/SearchWrapper";

type GuestCta = { label: string; action: "signup" } | { label: string; action: "link"; href: string };

const GUEST_CTAS: GuestCta[] = [
  { label: "Become a Creator", action: "signup" },
  { label: "Let's Explore", action: "link", href: "/marketplace" },
  { label: "Start Earning", action: "link", href: "/bounties" },
];

const HEADLINES = [
  { line1: "Become a Creator.", line2: "Start Earning." },
  { line1: "Explore. Create.", line2: "Earn." },
  { line1: "Turn Your Ideas", line2: "Into Income." },
  { line1: "Can't Build It?", line2: "Let Me Help You." },
];

const overlayVariants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const SignupDiscountBanner = () => {
  const { openModal } = useAuthModal();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [ctaIndex, setCtaIndex] = useState(0);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [visibleWordCount, setVisibleWordCount] = useState(0);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCtaIndex((index) => (index + 1) % GUEST_CTAS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Types the current headline out word by word, holds it, then hands off to
  // the next headline in HEADLINES — replaces the old flip-swap animation.
  useEffect(() => {
    const current = HEADLINES[headlineIndex];
    const wordCount = current.line1.split(" ").length + current.line2.split(" ").length;

    if (visibleWordCount < wordCount) {
      const timer = setTimeout(() => setVisibleWordCount((count) => count + 1), 180);
      return () => clearTimeout(timer);
    }

    const pause = setTimeout(() => {
      setVisibleWordCount(0);
      setHeadlineIndex((index) => (index + 1) % HEADLINES.length);
    }, 1400);
    return () => clearTimeout(pause);
  }, [visibleWordCount, headlineIndex]);

  const handleCtaClick = () => {
    const cta = GUEST_CTAS[ctaIndex];
    if (cta.action === "signup") {
      openModal("signup");
    } else {
      router.push(cta.href);
    }
  };

  // Only play once the banner is actually visible, so it doesn't compete
  // for bandwidth/decode with the videos in ExploreTabsSection right above it.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3, rootMargin: "200px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const currentHeadline = HEADLINES[headlineIndex];
  const words1 = currentHeadline.line1.split(" ");
  const words2 = currentHeadline.line2.split(" ");
  const line1Done = visibleWordCount >= words1.length;
  const line1Shown = words1.slice(0, Math.min(visibleWordCount, words1.length)).join(" ");
  const line2Shown = words2.slice(0, Math.max(0, visibleWordCount - words1.length)).join(" ");

  return (
    <section className="pt-0 pb-8 sm:pb-12">
      <div className="mx-auto max-w-7xl px-6">
        {/* The video stays opacity-0 (instead of relying on the gradient
            showing "through" it) because an unloaded <video> paints an opaque
            black frame by default — it would otherwise hide the gradient
            placeholder rather than let it show behind. */}
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 shadow-lg shadow-primary/10 bg-gradient-to-br from-secondary via-card to-background">
          <video
            ref={videoRef}
            src="https://assets.rentprompts.com/seedance_2_5_explore_image-e11df8090a9a.mp4"
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedData={() => setIsVideoReady(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-background/70" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />

          <div className="relative flex flex-col items-center gap-3 p-10 text-center sm:gap-5 sm:p-14 md:p-20">
            <h2 className="flex min-h-[4.5rem] items-center justify-center overflow-hidden text-3xl font-extrabold uppercase leading-tight text-foreground sm:min-h-[5rem] sm:text-4xl md:min-h-[6rem] md:text-5xl">
              <span className="inline-block">
                <span className="block text-foreground">
                  {line1Shown}
                  {!line1Done && <span className="typewriter-cursor" />}
                </span>
                <span className="block text-secondary-foreground">
                  {line2Shown}
                  {line1Done && <span className="typewriter-cursor" />}
                </span>
              </span>
            </h2>

            {/* Mobile: original stacked search bar + separate button, icon included */}
            <div className="flex w-full max-w-2xl flex-col items-center gap-3 sm:hidden">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="group flex w-full items-center gap-3 rounded-full border border-border/60 bg-background/60 px-5 py-3.5 text-left backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-background/80"
              >
                <Search className="h-5 w-5 flex-none text-primary" />
                <span className="text-sm text-muted-foreground">
                  Ask our AI search agent anything...
                </span>
              </button>

              <Button
                size="lg"
                onClick={handleCtaClick}
                className="min-w-[220px] flex-none overflow-hidden rounded-full px-8"
                style={{ perspective: 600 }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ctaIndex}
                    initial={{ rotateX: 90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: -90, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="inline-block"
                  >
                    {GUEST_CTAS[ctaIndex].label}
                  </motion.span>
                </AnimatePresence>
              </Button>
            </div>

            {/* Desktop: single merged bar, no search icon */}
            <div className="hidden w-full max-w-3xl items-center rounded-full border border-border/60 bg-background/60 pr-2 backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-background/80 sm:flex">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="group flex flex-1 items-center px-6 py-3.5 text-left"
              >
                <span className="text-base text-muted-foreground">
                  Ask our AI search agent anything...
                </span>
              </button>

              <Button
                size="lg"
                onClick={handleCtaClick}
                className="min-w-[200px] flex-none overflow-hidden rounded-full px-8"
                style={{ perspective: 600 }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ctaIndex}
                    initial={{ rotateX: 90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: -90, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="inline-block"
                  >
                    {GUEST_CTAS[ctaIndex].label}
                  </motion.span>
                </AnimatePresence>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-[110] h-screen pointer-events-auto"
          >
            <div
              className="absolute inset-0 bg-black/80"
              style={{ backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
              onClick={() => setSearchOpen(false)}
            />
            <div className="relative flex w-full justify-center pointer-events-none mt-0 lg:mt-6">
              <div className="flex w-full justify-center pointer-events-auto md:w-1/2 lg:max-w-[763px] max-md:max-w-none">
                <SearchWrapper onClose={() => setSearchOpen(false)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .typewriter-cursor {
          display: inline-block;
          width: 3px;
          height: 0.85em;
          margin-left: 4px;
          vertical-align: -0.1em;
          background: currentColor;
          animation: typewriter-blink 0.8s step-end infinite;
        }
        @keyframes typewriter-blink {
          0%,
          49% {
            opacity: 1;
          }
          50%,
          100% {
            opacity: 0;
          }
        }
      `}</style>
    </section>
  );
};

export default SignupDiscountBanner;
