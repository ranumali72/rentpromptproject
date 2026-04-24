"use client";

import React from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const testimonials = [
  {
    id: "1",
    name: "DIPTI- Pune, Maharashtra · Product Owner ",
    rating: 4.1,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-481c32dabe7b.webp`,
    text: `I joined knowing the basics — what prompts are, how ChatGPT works, the surface-level stuff
everyone knows. What I didn't know was how to actually build something useful with it. The
GenAI Generalist work here in RentPrompts was different from any other internship. It was real
tasks, real deadlines, real users.`,
  },
  {
    id: "2",
    name: "KRATIKA- Indore, Madhya Pradesh · AI Application Developer ",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-b83fe178412a.webp`,
    text: `Before this, 'generative AI' was a buzzword I'd throw around in conversations without really
understanding what I was saying. RentPrompts gave me actual projects — not demos, actual
things people use. Building AI-driven applications when there's a real deadline and a real user
waiting on the other end teaches things no course covers.`,
  },
  {
    id: "3",
    name: "PRIYA- Indore, Madhya Pradesh · AI Research & Content Specialist  ",
    rating: 4.4,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-621c40718d11.webp`,
    text: `I came from a non-CS background so everything felt intimidating at first. The research work here
pushed me into areas I wouldn't have explored on my own — AI content optimization, prompt
engineering for specific use cases, things I didn't even know existed as skills. What changed is
how I think about problems now. Before RentPrompts I'd Google solutions. Now I build them.
That shift happened here, not in any classroom.`,
  },
  {
    id: "4",
    name: "KANAK- Indore, Madhya Pradesh · AI Product Builder ",
    rating: 3.4,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-de6775ae8319.webp`,
    text: `Built the Email Generator RAP and worked on Stanza Studio here. Those aren't course projects
sitting in a folder — they're real products. The Email Generator actually works, people actually
use it. There's a huge difference between 'I learned prompt engineering' and 'I built a product
with prompt engineering that people pay to use.' RentPrompts gave me the second one. That's
what goes on the portfolio. That's what gets noticed.`,
  },
  {
    id: "5",
    name: "MAHAK- Nagpur, Maharashtra · BCA Fresher ",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-16d350705ebf.webp`,
    text: `I'd been applying to jobs for five months straight. Nothing. Not even rejections — just silence.
Nagpur mein tech jobs are almost non-existent. Did the workshop mostly because a friend
shared the link. The bounty thing on the platform caught my attention after. Submitted for one,
didn't expect to win. Got selected. ₹12,000 for a text summarizer. It's not a salary but it's the first
time someone paid me for my brain, not my attendance. Currently doing my third bounty.`
  },
  {
    id: "6",
    name: "SHRAJIK- Pune, Maharashtra · AI Developer & LangChain Builder ",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-fa338e794ff5.webp`,
    text: `Joined in May 2024 specifically to get hands-on with LangChain. Every other resource was
either too theoretical or too advanced with no middle ground. RentPrompts had that middle
ground. Worked on real projects with people who actually know what they're doing. The biggest
thing I took away isn't a specific skill — it's the habit of building. Before this, I'd read
documentation for weeks before starting anything. Now I just start. Build something ugly, make it
better, ship it. That mindset came from here.`,
  },
  {
    id: "7",
    name: "SAKSHI- Udaipur, Rajasthan · Full-Stack AI Developer",
    rating: 4.2,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-ab3990f935c0.webp`,
    text: `I worked on NestJS, Payload CMS, and AI model integration here. Technical stuff that sounds
intimidating written down but made sense when I was building it piece by piece with the team.
What I didn't expect was how much the collaborative culture would matter. It's not a 'do this task
and submit' environment. People actually sit with each other and figure things out together.
Came in as someone who coded alone in her room. Left as someone who knows how to build
with a team. Udaipur doesn't have many places that teach that.`
  },
  {
    id: "8",
    name: "SANKALP- Muzaffarpur, Bihar · BA Graduate",
    rating: 3.1,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-ab14517f4629.webp`,
    text: `Everyone here wants a sarkari naukri. My parents definitely do. But the competition is insane. I
didn't know what else to do. Found the workshop through an Instagram ad at like 1 AM. Joined.
Built a price comparison tool for vegetables — sounds silly but my family sells produce so I
know the problem. A local cooperative uses it now. The money isn't huge — ₹8-10K a month —
but in Muzaffarpur that means something.`,
  },
];

const StarRating = ({ rating }: { rating: number }) => {
  const percentage = (rating / 5) * 100;
  return (
    <div className="relative inline-flex mt-0.5 sm:mt-1">
      {/* empty gray stars */}
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-gray-300 text-xs">★</span>
        ))}
      </div>
      {/* filled primary stars clipped to rating % */}
      <div
        className="absolute left-0 top-0 h-full flex gap-0.5 overflow-hidden"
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
