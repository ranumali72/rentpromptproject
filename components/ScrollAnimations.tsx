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
    const mobileTranslate = "translate-x-2 translate-y-2"; // smaller movement on mobile
    const defaultTranslate = "translate-x-8 translate-y-8";
    if (!isVisible) {
      switch (animation) {
        case "fadeIn":
          // return `${baseClasses} opacity-0`;
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        case "slideUp":
          // return `${baseClasses} opacity-0 translate-y-8`;
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        case "slideLeft":
          // return `${baseClasses} opacity-0 translate-x-8`;
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        case "slideRight":
          // return `${baseClasses} opacity-0 -translate-x-8`;
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        case "scaleIn":
          // return `${baseClasses} opacity-0 scale-95`;
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        default:
          return `${baseClasses} opacity-0 ${
            window.innerWidth < 640 ? mobileTranslate : defaultTranslate
          }`;
        // return `${baseClasses} opacity-0`;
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
