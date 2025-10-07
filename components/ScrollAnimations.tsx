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
  threshold = 0.1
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
    
    if (!isVisible) {
      switch (animation) {
        case "fadeIn":
          return `${baseClasses} opacity-0`;
        case "slideUp":
          return `${baseClasses} opacity-0 translate-y-8`;
        case "slideLeft":
          return `${baseClasses} opacity-0 translate-x-8`;
        case "slideRight":
          return `${baseClasses} opacity-0 -translate-x-8`;
        case "scaleIn":
          return `${baseClasses} opacity-0 scale-95`;
        default:
          return `${baseClasses} opacity-0`;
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

