"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { Button } from "@/components/ui/button";
import SearchWrapper from "@/components/SearchWrapper";
import MorphingText from "@/components/main/MorphingText";

type GuestCta = { label: string; action: "signup" } | { label: string; action: "link"; href: string };

const GUEST_CTAS: GuestCta[] = [
  { label: "Become a Creator", action: "signup" },
  { label: "Let's Explore", action: "link", href: "/marketplace" },
  { label: "Start Earning", action: "link", href: "/bounties" },
];

const ROTATING_WORDS = ["Create.", "Earn.", "Explore."];

const MARQUEE_TAGS = [
  "AI Agents",
  "Image Prompts",
  "Video Generation",
  "ChatGPT",
  "Midjourney",
  "Automation",
  "Marketing",
  "Coding",
  "Copywriting",
  "Bounties",
  "Workflows",
  "Design",
];

const overlayVariants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const SignupDiscountBanner = () => {
  const { openModal } = useAuthModal();
  const router = useRouter();
  const { user } = useUser() ?? {};
  const ctas = GUEST_CTAS;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string | undefined>();

  const openSearch = (query?: string) => {
    setSearchQuery(query);
    setSearchOpen(true);
  };
  const [ctaIndex, setCtaIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // Typewriter: type the label, hold, delete it, then move to the next one.
  useEffect(() => {
    const label = ctas[ctaIndex].label;
    let delay: number;
    let step: () => void;

    if (!isDeleting && typedLength < label.length) {
      delay = 75;
      step = () => setTypedLength((n) => n + 1);
    } else if (!isDeleting) {
      delay = 1600;
      step = () => setIsDeleting(true);
    } else if (typedLength > 0) {
      delay = 40;
      step = () => setTypedLength((n) => n - 1);
    } else {
      delay = 300;
      step = () => {
        setIsDeleting(false);
        setCtaIndex((index) => (index + 1) % ctas.length);
      };
    }

    const timeout = setTimeout(step, delay);
    return () => clearTimeout(timeout);
  }, [ctaIndex, typedLength, isDeleting, ctas]);

  const typedCtaLabel = (
    <span className="inline-flex items-center" aria-label={ctas[ctaIndex].label}>
      <span aria-hidden="true" className="whitespace-pre">
        {ctas[ctaIndex].label.slice(0, typedLength)}
      </span>
      <span aria-hidden="true" className="cta-typewriter-caret ml-0.5 inline-block h-[1.1em] w-[2px] bg-current" />
    </span>
  );

  const handleCtaClick = () => {
    const cta = ctas[ctaIndex];
    if (cta.action === "signup") {
      // Already signed in: skip the signup modal and go to the dashboard.
      if (user?.id) {
        router.push("/dashboard");
      } else {
        openModal("signup");
      }
    } else {
      router.push(cta.href);
    }
  };

  // Only play once the banner is actually visible, so it doesn't compete
  // for bandwidth/decode with the videos in ExploreTabsSection right above it.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 2) setIsVideoReady(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      // Wide margin so the clip starts downloading well before the banner
      // scrolls into view, and is already playing when the user gets here.
      { threshold: 0, rootMargin: "1000px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="pt-0 pb-8 sm:pb-12">
      <div className="mx-auto max-w-7xl px-6">
        {/* The video stays opacity-0 (instead of relying on the gradient
            showing "through" it) because an unloaded <video> paints an opaque
            black frame by default — it would otherwise hide the gradient
            placeholder rather than let it show behind. */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-secondary via-card to-background">
          <video
            ref={videoRef}
            src="https://assets.rentprompts.com/create_a_small_intraction_20260925194817_gwr_video_mvp-a4d32d69681f.mp4"
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={() => setIsVideoReady(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-background/70" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />

          <div className="relative flex flex-col items-center gap-1 px-10 pb-20 pt-10 text-center sm:gap-2 sm:px-14 sm:pb-24 sm:pt-14 md:px-20 md:pb-28 md:pt-20">
            <h2 className="flex min-h-[3rem] w-full flex-col items-center justify-center overflow-hidden text-3xl font-extrabold uppercase leading-tight text-foreground sm:min-h-[3.5rem] sm:text-4xl md:min-h-[4rem] md:text-5xl">
              <MorphingText texts={ROTATING_WORDS} className="text-secondary-foreground" />
            </h2>

            {/* Mobile: original stacked search bar + separate button, icon included */}
            <div className="flex w-full max-w-2xl flex-col items-center gap-3 sm:hidden">
              <button
                type="button"
                onClick={() => openSearch()}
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
              >
                {typedCtaLabel}
              </Button>
            </div>

            {/* Desktop: single merged bar, no search icon */}
            <div className="hidden w-full max-w-3xl items-center rounded-full border border-border/60 bg-background/60 pr-2 backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-background/80 sm:flex">
              <button
                type="button"
                onClick={() => openSearch()}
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
              >
                {typedCtaLabel}
              </Button>
            </div>
          </div>

          {/* Auto-scrolling tag strip along the bottom of the banner. The list
              is rendered twice so translating by -50% loops seamlessly. */}
          <div
            className="banner-tags-marquee absolute inset-x-0 bottom-4 overflow-hidden sm:bottom-5"
            style={{
              maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            }}
          >
            <div className="banner-tags-marquee-track flex w-max gap-3">
              {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, index) => {
                const isDuplicate = index >= MARQUEE_TAGS.length;
                return (
                  <button
                    type="button"
                    key={`${tag}-${index}`}
                    onClick={() => openSearch(tag)}
                    aria-hidden={isDuplicate}
                    tabIndex={isDuplicate ? -1 : undefined}
                    className="flex-none whitespace-nowrap rounded-full border border-border/60 bg-background/50 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border"
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes banner-tags-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-50% - 0.375rem)); }
        }
        .banner-tags-marquee-track {
          animation: banner-tags-marquee 30s linear infinite;
        }
        .banner-tags-marquee:hover .banner-tags-marquee-track {
          animation-play-state: paused;
        }
        @keyframes cta-typewriter-blink {
          0%, 50% { opacity: 1; }
          50.01%, 100% { opacity: 0; }
        }
        .cta-typewriter-caret {
          animation: cta-typewriter-blink 0.9s step-end infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .banner-tags-marquee-track { animation: none; }
        }
      `}</style>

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
                <SearchWrapper initialQuery={searchQuery} onClose={() => setSearchOpen(false)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default SignupDiscountBanner;
