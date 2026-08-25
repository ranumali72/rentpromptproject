"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollAnimationsProps {
  children: React.ReactNode;
  className?: string;
  animation?: "fadeIn" | "slideUp" | "slideLeft" | "slideRight" | "scaleIn";
  delay?: number;
  threshold?: number;
}

const ScrollAnimations = ({
  children,
  className = "",
  animation = "fadeIn",
  delay = 0,
  threshold = 0.1,
}: ScrollAnimationsProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setIsVisible(false);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold },
    );
    observer.observe(el);

    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [delay, threshold]);

  const getAnimationClasses = () => {
    const baseClasses = "transition-all duration-700 ease-out";
    // CSS breakpoint instead of a window.innerWidth runtime check — same output on server and client, nothing for hydration to mismatch on.
    const responsiveTranslate =
      "translate-x-2 translate-y-2 sm:translate-x-8 sm:translate-y-8";
    // Every animation shares one hidden state; the variant only affects the reveal.
    if (!isVisible) return `${baseClasses} opacity-0 ${responsiveTranslate}`;

    switch (animation) {
      case "slideUp":
        return `${baseClasses} opacity-100 translate-y-0`;
      case "slideLeft":
      case "slideRight":
        return `${baseClasses} opacity-100 translate-x-0`;
      case "scaleIn":
        return `${baseClasses} opacity-100 scale-100`;
      case "fadeIn":
      default:
        return `${baseClasses} opacity-100`;
    }
  };

  return (
    <div ref={ref} className={`${getAnimationClasses()} ${className}`}>
      {children}
    </div>
  );
};

export default ScrollAnimations;
