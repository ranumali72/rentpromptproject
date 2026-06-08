"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import React, { useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ----------------------------------------------------------------------------
 * usePrefersReducedMotion — tracks the OS "reduce motion" accessibility setting.
 * Returns true when the user has asked to minimise non-essential animation, so
 * callers can skip infinite/decorative loops. SSR-safe (defaults to false).
 * -------------------------------------------------------------------------- */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/* ----------------------------------------------------------------------------
 * Reveal — scroll-triggered fade / rise. Keeps children in the DOM for SEO.
 * -------------------------------------------------------------------------- */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  as = "div",
  once = true,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "span" | "section" | "li";
  once?: boolean;
  /** Animate on mount instead of on scroll-into-view. Use for above-the-fold content. */
  immediate?: boolean;
}) {
  // Above-the-fold content: CSS-driven entrance that always paints (no JS gate).
  if (immediate) {
    const Tag = as;
    return (
      <Tag
        className={`biz-rise ${className ?? ""}`}
        style={
          {
            animationDelay: `${delay}s`,
            ["--biz-y" as string]: `${y}px`,
          } as React.CSSProperties
        }
      >
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-70px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </MotionTag>
  );
}

/* ----------------------------------------------------------------------------
 * Stagger — reveals direct children in sequence.
 * -------------------------------------------------------------------------- */
const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const staggerChild: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export function Stagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 * CountUp — animates a numeric value when scrolled into view. Preserves any
 * prefix/suffix so "40", "+", "K" style labels keep their decoration.
 * -------------------------------------------------------------------------- */
export function CountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 1.6,
  className,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * Marquee — seamless infinite horizontal scroll (logo / proof strip).
 * -------------------------------------------------------------------------- */
export function Marquee({
  children,
  duration = 32,
  className,
}: {
  children: React.ReactNode;
  duration?: number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24"
        style={{ background: "linear-gradient(90deg,#0a0414,transparent)" }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24"
        style={{ background: "linear-gradient(270deg,#0a0414,transparent)" }}
      />
      <motion.div
        className="flex w-max gap-14 pr-14"
        animate={reduced ? undefined : { x: ["0%", "-50%"] }}
        transition={reduced ? undefined : { duration, ease: "linear", repeat: Infinity }}
      >
        <div className="flex shrink-0 items-center gap-14">{children}</div>
        <div className="flex shrink-0 items-center gap-14" aria-hidden>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Tilt — pointer-reactive 3D tilt wrapper for showcase cards.
 * -------------------------------------------------------------------------- */
export function Tilt({
  children,
  className,
  intensity = 8,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [intensity, -intensity]), {
    stiffness: 150,
    damping: 18,
  });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-intensity, intensity]), {
    stiffness: 150,
    damping: 18,
  });

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 * Float — gentle continuous bobbing for floating UI chips.
 * -------------------------------------------------------------------------- */
export function Float({
  children,
  className,
  delay = 0,
  distance = 10,
  duration = 5,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
}) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      animate={{ y: [-distance, distance, -distance] }}
      transition={{ duration, ease: "easeInOut", repeat: Infinity, delay }}
    >
      {children}
    </motion.div>
  );
}
