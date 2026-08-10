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
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true);
          }, delay);
        }
      },
      { threshold }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [delay, threshold]);

  const getAnimationClasses = () => {
    const baseClasses = "transition-all duration-700 ease-out";
    // CSS breakpoint instead of a window.innerWidth runtime check — same output on server and client, nothing for hydration to mismatch on.
    const responsiveTranslate =
      "translate-x-2 translate-y-2 sm:translate-x-8 sm:translate-y-8";
    if (!isVisible) {
      switch (animation) {
        case "fadeIn":
        case "slideUp":
        case "slideLeft":
        case "slideRight":
        case "scaleIn":
        default:
          return `${baseClasses} opacity-0 ${responsiveTranslate}`;
      }
    }

    switch (animation) {
      case "fadeIn":
        return `${baseClasses} opacity-100`;
      case "slideUp":
        return `${baseClasses} opacity-100 translate-y-0`;
      case "slideLeft":
        return `${baseClasses} opacity-100 translate-x-0`;
      case "slideRight":
        return `${baseClasses} opacity-100 translate-x-0`;
      case "scaleIn":
        return `${baseClasses} opacity-100 scale-100`;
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
