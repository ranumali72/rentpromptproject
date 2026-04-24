"use client";

import React from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const testimonials = [
  {
    id: "1",
    name: "DIPTI ",
    rating: 4.8,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Screenshot 2026-04-24 at 3-7dd5a5775f7a.webp`,
    text: `RentPrompts provided me with hands-on experience in AI, enhancing my skills in prompt engineering and AI research. The supportive team and real-world projects helped me grow in problem-solving and teamwork. This internship boosted my confidence and prepared me for future opportunities in AI. I highly recommend it to anyone passionate about AI and technology!`,
  },
  {
    id: "2",
    name: "KRATIKA ",
    rating: 4.9,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/my-image-1776685896950-369af3466aa7.webp`,
    text: `RentPrompts provided the perfect platform to explore, innovate, and master generative AI in a real-world setting. The mentorship and hands-on projects enhanced my skills in prompt engineering, AI-driven applications, and problem-solving. The supportive environment helped me grow both technically and creatively. I highly recommend this internship to anyone passionate about AI and innovation!`,
  },
  {
    id: "3",
    name: "PRIYA ",
    rating: 4.3,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/my-image-1776685896950-369af3466aa7.webp`,
    text: `RentPrompts has empowered me with cutting-edge AI skills, paving the way for my future in AI innovation! The hands-on experience in prompt engineering, research, and AI content optimization expanded my technical expertise. Collaborating with industry experts in a dynamic environment strengthened my problem-solving and research capabilities. I highly recommend this internship to anyone eager to dive into AI and innovation!`,
  },
  {
    id: "4",
    name: "PURVI ",
    rating: 4.9,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Screenshot 2026-04-24 at 3-7dd5a5775f7a.webp`,
    text: `RentPrompts provided an incredible learning journey, blending creativity, problem-solving, and hands-on AI experience. Working on real-world projects like the Email Generator RAP and Stanza Studio sharpened my skills in prompt engineering and AI research. The supportive mentorship and innovative environment boosted my confidence and career growth. I highly recommend this internship to anyone eager to explore AI-driven solutions!`,
  },
  {
    id: "5",
    name: "AYUSHI ",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/my-image-1776685896950-369af3466aa7.webp`,
    text: `RentPrompts has been an enriching journey where I gained hands-on experience with NestJS, Payload CMS, and AI model integration. The supportive and collaborative culture empowered my leadership and technical skills. Real-world challenges enhanced my problem-solving abilities and career growth. I felt truly valued as part of the team. "a RARE space where ideas ignite — RentPrompts fuels innovation and growth."`,
  },
  {
    id: "6",
    name: "SHRAJIK ",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generation-164163f9-5b36-4a3d-820f-2630ce76cb35-26b9840c9ec1.webp`,
    text: `I joined RentPrompts in May 2024 to explore AI-driven solutions and cutting-edge prompt engineering. The opportunity to work with LangChain and contribute to impactful projects in a supportive environment was truly exciting. Collaborating with talented individuals helped me grow both technically and professionally. RentPrompts has been a game-changer in my AI journey!`,
  },
  {
    id: "7",
    name: "Alex ",
    rating: 4.6,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/output (14)-043f25e4889c.webp`,
    text: `I've taken plenty of courses, but this one gave me actionable skills I use every day.`,
  },
  {
    id: "8",
    name: "Priya ",
    rating: 4.4,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/chat-input-02231d80-1507-44c4-9b1e-99385972b478-666436212c3e.webp`,
    text: `The real-life examples made the lessons click instantly.`,
  },
  {
    id: "9",
    name: "Chris ",
    rating: 4.8,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generation-164163f9-5b36-4a3d-820f-2630ce76cb35-26b9840c9ec1.webp`,
    text: `I landed a new job just weeks after finishing the course.`,
  },
];

const StarRating = ({ rating }: { rating: number }) => {
  const percentage = (rating / 5) * 100;
  return (
    <div className="relative flex gap-0.5 mt-0.5 sm:mt-1">
      {/* empty gray stars */}
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-gray-300 text-xs">★</span>
        ))}
      </div>
      {/* filled primary stars clipped to rating % */}
      <div
        className="absolute inset-0 flex gap-0.5 overflow-hidden"
        style={{ width: `${percentage}%` }}
      >
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-primary text-xs">★</span>
        ))}
      </div>
    </div>
  );
};

const TestimonialCard = ({ item }: { item: (typeof testimonials)[0] }) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-border hover:shadow-xl transition-shadow cursor-pointer min-w-[300px] sm:min-w-[350px] max-w-[350px]">
      <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-base sm:text-lg flex-shrink-0 overflow-hidden">
          {item.img && !imgError ? (
            <img
              src={item.img}
              alt={item.name}
              className="w-full h-full object-cover rounded-full"
              onError={() => setImgError(true)}
            />
          ) : (
            item.name.charAt(0)
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 text-xs sm:text-sm truncate">{item.name}</h3>
          <StarRating rating={item.rating} />
        </div>
      </div>
      <p className="text-gray-700 text-xs sm:text-sm leading-relaxed line-clamp-6">{item.text}</p>
    </div>
  );
};

const MarqueeRow = ({
  items,
  reverse = false,
}: {
  items: typeof testimonials;
  reverse?: boolean;
}) => {
  const shouldReduceMotion = useReducedMotion();
  const x = useRef(useMotionValue(0));
  const speed = shouldReduceMotion ? 0 : 20;
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrame = useRef(0);
  const lastTime = useRef(performance.now());
  const isPaused = useRef(false);
  const [duplicateCount, setDuplicateCount] = useState(2);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && containerRef.current) {
      const cardWidth = 350; // Match card width
      const screenWidth = window.innerWidth;
      const cardsNeeded = Math.ceil(screenWidth / cardWidth) + 3;
      const loopCount = Math.ceil(cardsNeeded / items.length);
      setDuplicateCount(loopCount);

      const totalWidth = cardWidth * items.length * loopCount;
      setContainerWidth(totalWidth);
      x.current.set(reverse ? -totalWidth / 2 : 0);
    }
  }, [items.length, reverse]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const animate = (time: number) => {
      const delta = time - lastTime.current;
      lastTime.current = time;

      if (!isPaused.current && containerRef.current) {
        const direction = reverse ? 1 : -1;
        const distance = (speed * delta * direction) / 1000;
        const currentX = x.current.get();

        let newX = currentX + distance;

        if (reverse && newX >= 0) {
          newX = -containerWidth / 2;
        } else if (!reverse && Math.abs(newX) >= containerWidth / 2) {
          newX = 0;
        }

        x.current.set(newX);
      }

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame.current);
  }, [containerWidth, reverse, shouldReduceMotion, speed]);

  const pause = () => (isPaused.current = true);
  const resume = () => {
    lastTime.current = performance.now();
    isPaused.current = false;
  };

  const repeatedItems = Array(duplicateCount)
    .fill(null)
    .flatMap(() => items);

  return (
    <div
      className="relative w-full overflow-hidden py-2"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
      }}
    >
      <motion.div
        ref={containerRef}
        style={{ x: x.current }}
        onMouseEnter={pause}
        onMouseLeave={resume}
        className={`flex w-max items-stretch gap-4 ${reverse ? "flex-row-reverse" : ""}`}
      >
        {repeatedItems.map((item, i) => (
          <TestimonialCard key={i} item={item} />
        ))}
      </motion.div>
    </div>
  );
};

const TestimonialsSection = () => (
  <section className="w-full py-12 sm:py-16 pb-16 sm:pb-24 overflow-hidden">
    <div className="max-w-full mx-auto px-4 md:px-6 lg:px-6">
      <div className="text-muted-foreground  font-semibold text-xs sm:text-sm mb-2 tracking-wide uppercase">HEAR IT FROM THEM</div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-secondary-foreground">Ambitious People 🤍 Us</h2>
      </div>
    </div>
    <div className="w-full flex flex-col gap-y-4">
      <MarqueeRow items={testimonials.slice(0, 5)} reverse={false} />
      <MarqueeRow items={testimonials.slice(5)} reverse={true} />
    </div>
  </section>
);

export default TestimonialsSection;
