"use client";

import { Icons } from "@/components/Icons";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { safeInternalPath } from "@/lib/safeRedirect";

const SLIDES = [
  {
    id: 0,
    label: "Community",
    title: "Community",
    subtitle: "Collab and Earn Rewards",
    image: "https://assets.rentprompts.com/preview-272b27fd43e4.webp",
    badge: "✦ Community",
  },
  {
    id: 1,
    label: "Marketplace",
    title: "Marketplace",
    subtitle: "Discover premium AI apps, agents and assets at one place",
    image: "https://assets.rentprompts.com/Celestial%20Laptop%20Mockup%20(1)-3d1e79a9d92e.webp",
    badge: "⊞ Marketplace",
  },
  {
    id: 2,
    label: "Generate",
    title: "Generate",
    subtitle: "Unlimited access to all AI models without any subscriptions",
    image: "https://assets.rentprompts.com/Screenshot_2026-07-03_at_5-489763df609a.webp",
    badge: "◈ AI Engine",
  },
  {
    id: 3,
    label: "Latest Release",
    title: "Latest Release",
    subtitle: "GPT Image 2 is now available!",
    image: "https://assets.rentprompts.com/ChatGPT%20Image%20Apr%2029%202026%20from%20macOS%20tips-53c8aefef937.webp",
    badge: "▲ New Feature",
  },
];

const SLIDE_DURATION = 5000;

type AuthSplitShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  switchText?: string;
  switchHref?: string;
  switchLabel?: string;
  hideSwitchLink?: boolean;
};

export default function AuthSplitShell({
  children,
  title,
  subtitle,
  switchText,
  switchHref,
  switchLabel,
  hideSwitchLink = false,
}: AuthSplitShellProps) {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [closeHref, setCloseHref] = useState("/");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      // Validate to prevent open redirect via ?from= / ?redirect= on the close ("X") link.
      const back = params.get("from") || params.get("redirect");
      if (back) setCloseHref(safeInternalPath(back));
    }
  }, []);

  const goToSlide = useCallback((index: number) => {
    if (index === activeSlide) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveSlide(index);
      setIsTransitioning(false);
    }, 400);
  }, [activeSlide]);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = (activeSlide + 1) % SLIDES.length;
      goToSlide(next);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [activeSlide, goToSlide]);

  const slide = SLIDES[activeSlide];

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Ambient blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-140px] top-[18%] h-[430px] w-[430px] rounded-full bg-accent/15 blur-3xl" />
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-[minmax(360px,1fr)_minmax(0,2fr)]">
        {/* ── LEFT PANEL ── */}
        <section className="relative flex min-h-screen flex-col bg-[radial-gradient(circle_at_0%_0%,hsl(var(--primary)/0.18),transparent_42%),linear-gradient(180deg,hsl(var(--background)/0.99),hsl(var(--background)/0.97))] px-6 py-8 sm:px-10 lg:px-14">
          {/* Close button */}
          <button
            type="button"
            onClick={() => router.push(closeHref)}
            className="absolute right-4 top-4 z-50 p-1 text-muted-foreground transition-colors hover:text-foreground lg:hidden"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="mx-auto flex w-full max-w-[370px] flex-1 flex-col justify-center py-6 pb-20 sm:py-8 sm:pb-20">
            {/* Logo + Heading */}
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-4 flex items-center justify-center">
                <Icons.logo className="h-12 w-12 text-foreground fill-current drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]" />
              </div>
              <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-[30px]">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-5 text-muted-foreground">{subtitle}</p>
            </div>

            {children}

            {/* Switch link */}
            {!hideSwitchLink && switchText && switchHref && switchLabel && (
              <p className="mt-6 text-center text-sm text-muted-foreground">
                {switchText}{" "}
                <Link
                  prefetch={true}
                  href={switchHref}
                  className="font-semibold text-foreground transition-colors hover:text-foreground/80"
                >
                  {switchLabel}
                </Link>
              </p>
            )}
          </div>

          {/* Legal footer */}
          <p className="absolute bottom-5 left-1/2 w-[calc(100%-3rem)] max-w-[390px] -translate-x-1/2 text-center text-xs leading-5 text-muted-foreground/70">
            By continuing, you agree to the{" "}
            <Link href="/termsandconditions" className="underline underline-offset-4 transition-colors hover:text-primary">
              Terms of Use
            </Link>{" "}
            and acknowledge the{" "}
            <Link href="/privacypolicy" className="underline underline-offset-4 transition-colors hover:text-primary">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        {/* ── RIGHT PANEL — Animated Showcase ── */}
        <aside className="relative hidden min-h-screen p-3 lg:block">
          <div className="relative h-full overflow-hidden rounded-2xl border border-border/50 bg-black">
            {/* Slide images with crossfade */}
            {SLIDES.map((s, i) => (
              <div
                key={s.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-in-out",
                  activeSlide === i ? "opacity-100" : "opacity-0"
                )}
              >
                <Image
                  src={s.image}
                  alt={s.label}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "low"}
                  className="object-cover object-center"
                />
              </div>
            ))}

            {/* Gradient overlay — bottom heavy */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            {/* Subtle vignette sides */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20" />

            {/* Bottom content */}
            <div
              className={cn(
                "absolute bottom-0 left-0 right-0 p-8 transition-all duration-500",
                isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
              )}
            >
              {/* Badge */}
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md">
                <span className="text-[10px]">{slide.badge.split(" ")[0]}</span>
                <span>{slide.badge.split(" ").slice(1).join(" ")}</span>
              </div>

              {/* Title */}
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-white xl:text-[34px]">
                {slide.title}
              </h2>

              {/* Subtitle */}
              <p className="mt-2 max-w-[520px] text-sm leading-6 text-white/60">
                {slide.subtitle}
              </p>

              {/* Tab indicators */}
              <div className="mt-6 flex items-center gap-1.5">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => goToSlide(i)}
                    className="group flex flex-1 flex-col gap-1.5 px-0 outline-none"
                    aria-label={`Go to slide: ${s.label}`}
                  >
                    {/* Progress bar */}
                    <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                      {activeSlide === i && (
                        <div
                          key={`shell-progress-${activeSlide}`}
                          className="absolute inset-0 h-full w-full rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                          style={{
                            animation: `slideProgressRTL ${SLIDE_DURATION}ms linear forwards`,
                            transformOrigin: 'right center',
                          }}
                        />
                      )}
                      {activeSlide > i && (
                        <div className="absolute inset-0 h-full w-full rounded-full bg-white/50" />
                      )}
                    </div>
                    {/* Label */}
                    <span
                      className={cn(
                        "text-[10px] font-medium tracking-wide transition-colors",
                        activeSlide === i ? "text-white" : "text-white/40 group-hover:text-white/60"
                      )}
                    >
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <style jsx global>{`
        @keyframes slideProgressRTL {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>
    </main>
  );
}
