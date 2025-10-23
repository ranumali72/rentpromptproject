"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";

const testimonials = [
  {
    id: "1",
    name: "DIPTI PAWAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `RentPrompts provided me with hands-on experience in AI, enhancing my skills in prompt engineering and AI research. The supportive team and real-world projects helped me grow in problem-solving and teamwork. This internship boosted my confidence and prepared me for future opportunities in AI. I highly recommend it to anyone passionate about AI and technology!`,
  },
  {
    id: "2",
    name: "KRATIKA YADAV",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-kratika.png`,
    text: `RentPrompts provided the perfect platform to explore, innovate, and master generative AI in a real-world setting. The mentorship and hands-on projects enhanced my skills in prompt engineering, AI-driven applications, and problem-solving. The supportive environment helped me grow both technically and creatively. I highly recommend this internship to anyone passionate about AI and innovation!`,
  },
  {
    id: "3",
    name: "PRIYA PATIDAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-priya.png`,
    text: `RentPrompts has empowered me with cutting-edge AI skills, paving the way for my future in AI innovation! The hands-on experience in prompt engineering, research, and AI content optimization expanded my technical expertise. Collaborating with industry experts in a dynamic environment strengthened my problem-solving and research capabilities. I highly recommend this internship to anyone eager to dive into AI and innovation!`,
  },
  {
    id: "4",
    name: "PURVI CHELAWAT",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-purvi.png`,
    text: `RentPrompts provided an incredible learning journey, blending creativity, problem-solving, and hands-on AI experience. Working on real-world projects like the Email Generator RAP and Stanza Studio sharpened my skills in prompt engineering and AI research. The supportive mentorship and innovative environment boosted my confidence and career growth. I highly recommend this internship to anyone eager to explore AI-driven solutions!`,
  },
  {
    id: "5",
    name: "AYUSHI GURJAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-ayushi.png`,
    text: `RentPrompts has been an enriching journey where I gained hands-on experience with NestJS, Payload CMS, and AI model integration. The supportive and collaborative culture empowered my leadership and technical skills. Real-world challenges enhanced my problem-solving abilities and career growth. I felt truly valued as part of the team. "a RARE space where ideas ignite — RentPrompts fuels innovation and growth."`,
  },
  {
    id: "6",
    name: "SHRAJIK PATIL",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-shrajik.png`,
    text: `I joined RentPrompts in May 2024 to explore AI-driven solutions and cutting-edge prompt engineering. The opportunity to work with LangChain and contribute to impactful projects in a supportive environment was truly exciting. Collaborating with talented individuals helped me grow both technically and professionally. RentPrompts has been a game-changer in my AI journey!`,
  },
  {
    id: "7",
    name: "Alex G",
    img: "/img/testimonial-dipti.png",
    text: `I've taken plenty of courses, but this one gave me actionable skills I use every day.`,
  },
  {
    id: "8",
    name: "Priya S",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `The real-life examples made the lessons click instantly.`,
  },
  {
    id: "9",
    name: "Chris M",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `I landed a new job just weeks after finishing the course.`,
  },
];

// Hook to detect screen size and adjust number of columns
const useMedia = (queries: string[], values: number[], defaultValue: number): number => {
  const get = () => {
    if (typeof window === "undefined") return defaultValue;
    return values[queries.findIndex((q) => window.matchMedia(q).matches)] ?? defaultValue;
  };
  const [value, setValue] = useState<number>(defaultValue);

  useEffect(() => {
    setValue(get());
    const handler = () => setValue(get());
    queries.forEach((q) => window.matchMedia(q).addEventListener("change", handler));
    return () => queries.forEach((q) => window.matchMedia(q).removeEventListener("change", handler));
  }, [queries]);

  return value;
};

// Hook to measure container width
const useMeasure = <T extends HTMLElement>() => {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return [ref, size] as const;
};

interface Testimonial {
  id: string;
  name: string;
  img: string;
  text: string;
}

interface GridItem extends Testimonial {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface MasonryProps {
  items: Testimonial[];
  ease?: string;
  duration?: number;
  stagger?: number;
  animateFrom?: "bottom" | "top" | "left" | "right" | "center" | "random";
  scaleOnHover?: boolean;
  hoverScale?: number;
  blurToFocus?: boolean;
}

// ✅ Responsive Masonry Component
const Masonry: React.FC<MasonryProps> = ({
  items,
  ease = "power3.out",
  duration = 0.6,
  stagger = 0.05,
  animateFrom = "bottom",
  scaleOnHover = true,
  hoverScale = 1.02,
  blurToFocus = true,
}) => {
  const columns = useMedia(["(min-width:1500px)", "(min-width:1024px)", "(min-width:768px)", "(min-width:640px)"], [4, 3, 2, 1], 1);
  const [containerRef, { width }] = useMeasure<HTMLDivElement>();

  const [itemHeights, setItemHeights] = useState<{ [key: string]: number }>({});
  const measureRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // 🔁 Always recalc item heights on resize or column change
  useLayoutEffect(() => {
    if (!width) return;

    let timeout: NodeJS.Timeout;
    const updateHeights = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const newHeights: { [key: string]: number } = {};
        Object.entries(measureRefs.current).forEach(([id, el]) => {
          if (el) newHeights[id] = el.offsetHeight;
        });
        setItemHeights(newHeights);
      }, 100);
    };

    updateHeights();

    const resizeObserver = new ResizeObserver(() => updateHeights());
    Object.values(measureRefs.current).forEach((el) => {
      if (el) resizeObserver.observe(el);
    });

    return () => resizeObserver.disconnect();
  }, [items, width, columns]);

  // 🔧 Build masonry grid
  const grid = useMemo<GridItem[]>(() => {
    if (!width || Object.keys(itemHeights).length === 0) return [];
    const colHeights = new Array(columns).fill(0);
    const gap = columns === 1 ? 12 : 16;
    const totalGaps = (columns - 1) * gap;
    const columnWidth = (width - totalGaps) / columns;

    return items.map((child) => {
      const col = colHeights.indexOf(Math.min(...colHeights));
      const x = col * (columnWidth + gap);
      const height = itemHeights[child.id] || 300;
      const y = colHeights[col];

      colHeights[col] += height + gap;
      return { ...child, x, y, w: columnWidth, h: height };
    });
  }, [columns, items, width, itemHeights]);

  const containerHeight = useMemo(() => {
    if (grid.length === 0) return 600;
    const maxY = Math.max(...grid.map((item) => item.y + item.h));
    return maxY + 32;
  }, [grid]);

  const hasMounted = useRef(false);

  // 🌀 Animate grid items
  useLayoutEffect(() => {
    if (grid.length === 0) return;

    grid.forEach((item, index) => {
      const selector = `[data-key="${item.id}"]`;
      const animProps = { x: item.x, y: item.y, width: item.w, height: item.h };

      if (!hasMounted.current) {
        gsap.fromTo(
          selector,
          {
            opacity: 0,
            x: item.x,
            y: item.y + 100,
            width: item.w,
            height: item.h,
            ...(blurToFocus && { filter: "blur(10px)" }),
          },
          {
            opacity: 1,
            ...animProps,
            ...(blurToFocus && { filter: "blur(0px)" }),
            duration: 0.8,
            ease: "power3.out",
            delay: index * stagger,
          }
        );
      } else {
        gsap.to(selector, {
          ...animProps,
          duration,
          ease,
          overwrite: "auto",
        });
      }
    });

    hasMounted.current = true;
  }, [grid, stagger, blurToFocus, duration, ease]);

  const handleMouseEnter = (id: string) => {
    if (scaleOnHover) {
      gsap.to(`[data-key="${id}"]`, {
        scale: hoverScale,
        duration: 0.3,
        ease: "power2.out",
        zIndex: 10,
      });
    }
  };

  const handleMouseLeave = (id: string) => {
    if (scaleOnHover) {
      gsap.to(`[data-key="${id}"]`, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
        zIndex: 1,
      });
    }
  };

  return (
    <div ref={containerRef} className="relative bg-transparent w-full" style={{ height: `${containerHeight}px` }}>
      {/* Hidden measurement divs */}
      <div className="invisible absolute pointer-events-none" style={{ width: width ? `${width / columns - 16}px` : "100%" }}>
        {items.map((item) => (
          <div
            key={`measure-${item.id}`}
            ref={(el) => {
              measureRefs.current[item.id] = el;
            }}
            className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 border border-border"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-base sm:text-lg flex-shrink-0">
                {item.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-xs sm:text-sm">{item.name}</h3>
                <div className="flex gap-0.5 mt-0.5 sm:mt-1">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary text-xs">
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>

      {/* Actual visible grid */}
      {grid.map((item) => (
        <div
          key={item.id}
          data-key={item.id}
          className="absolute"
          style={{ willChange: "transform, width, height, opacity" }}
          onMouseEnter={() => handleMouseEnter(item.id)}
          onMouseLeave={() => handleMouseLeave(item.id)}
        >
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 h-full border border-border hover:shadow-xl transition-shadow cursor-pointer">
            <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-base sm:text-lg flex-shrink-0">
                {item.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-xs sm:text-sm truncate">{item.name}</h3>
                <div className="flex gap-0.5 mt-0.5 sm:mt-1">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary text-xs">
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const TestimonialsSection = () => (
  <section className="w-full py-12 sm:py-16 pb-16 sm:pb-24">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
      <div className="text-primary font-semibold text-xs sm:text-sm mb-2 tracking-wide uppercase">HEAR IT FROM THEM</div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">Ambitious People 🩵 Us</h2>
      </div>
      <Masonry
        items={testimonials}
        ease="power3.out"
        duration={0.6}
        stagger={0.05}
        animateFrom="bottom"
        scaleOnHover={true}
        hoverScale={1.02}
        blurToFocus={true}
      />
    </div>
  </section>
);

export default TestimonialsSection;
