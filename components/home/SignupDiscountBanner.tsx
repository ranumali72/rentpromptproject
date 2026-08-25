"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Search } from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { Button } from "@/components/ui/button";
import SearchWrapper from "@/components/SearchWrapper";

const USER_BENEFITS = [
  "Track your Joule balance in real time",
  "Get early access to new AI models",
  "Manage all your apps from one dashboard",
];

type GuestCta = { label: string; action: "signup" } | { label: string; action: "link"; href: string };

const GUEST_CTAS: GuestCta[] = [
  { label: "Become a Creator", action: "signup" },
  { label: "Let's Explore", action: "link", href: "/marketplace" },
  { label: "Start Earning", action: "link", href: "/bounties" },
];

const overlayVariants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const SignupDiscountBanner = () => {
  const { user } = useUser();
  const { openModal } = useAuthModal();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [ctaIndex, setCtaIndex] = useState(0);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    if (user) return;
    const interval = setInterval(() => {
      setCtaIndex((index) => (index + 1) % GUEST_CTAS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [user]);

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

  return (
    <section className="pt-0 pb-8 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* The video stays opacity-0 (instead of relying on the gradient
            showing "through" it) because an unloaded <video> paints an opaque
            black frame by default — it would otherwise hide the gradient
            placeholder rather than let it show behind. */}
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-secondary via-card to-background">
          <video
            ref={videoRef}
            src="https://assets.rentpromptsss.com/seedance_2_5_explore_image-e11df8090a9a.mp4"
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

          <div className="relative flex flex-col items-center gap-5 p-6 text-center sm:gap-6 sm:p-10 md:p-14">
            {user ? (
              <>
                <h2 className="text-3xl font-extrabold uppercase leading-tight text-foreground sm:text-4xl md:text-5xl">
                  Welcome back,{" "}
                  <span className="text-primary">
                    {user.user_name ?? "creator"}
                  </span>
                </h2>

                <ul className="space-y-2">
                  {USER_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-2 text-sm text-muted-foreground sm:text-base"
                    >
                      <Check className="h-4 w-4 flex-none text-primary" />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <Link href="/dashboard">
                  <Button size="lg" className="gap-2 rounded-full px-6">
                    Go to your dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-extrabold uppercase leading-tight text-foreground sm:text-4xl md:text-5xl">
                  Your AI search
                  <br />
                  <span className="text-primary">agent is ready</span>
                </h2>

                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="group flex w-full max-w-md items-center gap-3 rounded-full border border-border/60 bg-background/60 px-5 py-3.5 text-left backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-background/80"
                >
                  <Search className="h-5 w-5 flex-none text-primary" />
                  <span className="text-sm text-muted-foreground sm:text-base">
                    Ask our AI search agent anything...
                  </span>
                </button>

                <Button
                  size="lg"
                  onClick={handleCtaClick}
                  className="min-w-[220px] overflow-hidden rounded-full px-8"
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
              </>
            )}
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
    </section>
  );
};

export default SignupDiscountBanner;
