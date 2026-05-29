"use client";

import React from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const testimonials = [
  {
    id: "1",
    name: "Vaibhav",
    location: "Bhopal, MP",
    role: "Software Developer",
    rating: 4.9,
    img: `https://assets.rentprompts.com/testm2-338fc0242a48.webp`,
    proofImg: `https://assets.rentprompts.com/Vaibhav%20Image%202026-05-13%20at%205-63eb8f868ac2.webp`,
    text: "I wasn't trying to switch careers or anything dramatic. Just wanted to learn what AI can actually do beyond ChatGPT. During the cohort I built a small automation for something my team does manually every Monday. Showed it to my lead casually. He showed it to the manager. Long story short, now the whole department uses it and my name comes up in meetings I wasn't even invited to before. Got a role upgrade last quarter. Can't say it's 100% because of this but it definitely helped.",
  },
  {
    id: "2",
    name: "Mahak",
    location: "Nagpur, Maharashtra",
    role: "BCA Fresher",
    rating: 4.5,
    img: `https://assets.rentprompts.com/mahak-fe5526c7f567.webp`,
    proofImg: `https://assets.rentprompts.com/Mahak%20Image%202026-05-13%20at%205-9bf7465ff492.webp`,
    text: "I'd been applying to jobs for five months straight. Nothing. Not even rejections — just silence. Nagpur mein tech jobs are almost non-existent. Did the workshop mostly because a friend shared the link. The bounty thing on the platform caught my attention after. Submitted for one, didn't expect to win. Got selected. ₹12,000 for a text summarizer. It's not a salary but it's the first time someone paid me for my brain, not my attendance. Currently doing my third bounty.",
  },
  {
    id: "3",
    name: "Ayushi",
    location: "Indore",
    role: "Stay-at-Home Mom",
    rating: 4.7,
    img: `https://assets.rentprompts.com/testm8-37fd083c57b7.webp`,
    proofImg: `https://testassets.rentprompts.com/Screenshot%202026-05-14%20at%2011-cc328d1b002e.webp`,
    text: "I used to work in marketing before kids. After a four-year gap nobody wants to hire you, that's just the reality. Tried freelancing on Fiverr — made almost nothing. The Learn-Create-Earn program taught me to build a prompt tool instead of selling my time. I made a social media caption generator. It's not making me lakhs but it makes ₹8-10K a month consistently. For someone who had zero income for four years, that matters more than any amount looks on paper.",
  },
  {
    id: "4",
    name: "Rohit",
    location: "Kota, Rajasthan",
    role: "Tuition Teacher",
    rating: 4.8,
    img: `https://assets.rentprompts.com/testm1-f882dd6cd878.webp`,
    proofImg: `https://testassets.rentprompts.com/Rohit%202026-05-14%20at%2010-8d16291b153c.webp`,
    text: "Honestly joined because it was ₹99 and I had nothing going on that weekend. Didn't think much would come of it. But I actually built something in that session — like a working thing, not a demo. After the cohort I made a quiz tool for a coaching center here in Kota. They paid me ₹20,000 for it. That was more than I made in two months of tuition. I'm not going to say it changed my life overnight because it didn't. But it changed what I thought was possible for me. That's new.",
  },

  {
    id: "5",
    name: "Kapil",
    location: "Aurangabad, Maharashtra",
    role: "Freelancer",
    rating: 4.6,
    img: `https://assets.rentprompts.com/testm4-9ce38e2a0e47.webp`,
    proofImg: `https://assets.rentprompts.com/Kapil%20Image%202026-05-13%20at%205-347126f01498.webp`,
    text: "I dropped out of engineering. Not a proud story, it just happened — couldn't manage fees. Was doing data entry work. Someone on Reddit mentioned this workshop. ₹99 so I figured why not. The weird part is — I actually built something that worked. A chatbot. In two hours. That messed with my head because I'd spent three years in engineering feeling like I couldn't build anything. Now I take small projects — nothing fancy — chatbots, form automations. Making around ₹30-40K most months. Some months less. But it's mine.",
  },
  {
    id: "6",
    name: "Tushar",
    location: "Ajmer, Rajasthan",
    role: "BCom Graduate",
    rating: 4.8,
    img: 'https://assets.rentprompts.com/testm3-714cb48834a5.webp',
    proofImg: 'https://assets.rentprompts.com/Tushar%202026-05-13%20at%206-08b9e265445e.webp',
    text: "Not going to lie, I cried the first week of the cohort because I didn't understand half the things. I have a BCom degree, not CS. But the mentors were patient and the Vibe Coding thing is real — I described what I wanted and AI helped me build it. Made an invoice tool for a CA uncle's office. He tells his CA friends about it. That's my marketing — uncle network. It brings in ₹12-15K a month. My family doesn't fully get what I do but the money is real and that's enough for now.",
  },
  {
    id: "7",
    name: "Saket",
    location: "Hubli, Karnataka",
    role: "Mechanical Engineer",
    rating: 4.3,
    img: 'https://assets.rentprompts.com/testm6-b01793b57602.webp',
    proofImg: 'https://testassets.rentprompts.com/Saket%202026-05-14%20at%2011-ca1640bd7a40.webp',
    text: "I work in a manufacturing plant. Nothing about my life screams 'tech.' But I know factory problems really well. Built a simple quality checklist tool during the cohort using that knowledge. My supervisor at work uses it now. Also listed a prompt pack on the marketplace — maintenance-related stuff. Nobody else is making those because nobody in AI comes from a factory floor. Not quitting my job or anything but it feels good to have something that's just mine.",
  },
  {
    id: "8",
    name: "Ananya",
    location: "Warangal, Telangana",
    role: "Freelance Designer",
    rating: 4.7,
    img: 'https://assets.rentprompts.com/testm7-6f20a7743de7.webp',
    proofImg: 'https://testassets.rentprompts.com/Screenshot%202026-05-14%20at%2010-6cecf1cabe8e.webp',
    text: "I was doing ₹500 logos on Fiverr and hating every minute. Made an AI brand kit generator — it does in minutes what used to take me days. I charge ₹1,500-2,000 now and clients are happier because it's faster. I'm not rich but I'm not doing ₹500 logos anymore and my back doesn't hurt from 14-hour Illustrator sessions. That's the win.",
  },
  {
    id: "9",
    name: "Deepak",
    location: "Muzaffarpur, Bihar",
    role: "BA Graduate",
    rating: 3.1,
    img: `https://assets.rentprompts.com/testim-bc0aaf46b19c.webp`,
    proofImg: `https://assets.rentprompts.com/Deepak%20Image%202026-05-13%20at%204-323bf1b3b570.webp`,
    text: "Everyone here wants a sarkari naukri. My parents definitely do. But the competition is insane. I didn't know what else to do. Found the workshop through an Instagram ad at like 1 AM. Joined. Built a price comparison tool for vegetables — sounds silly but my family sells produce so I know the problem. A local cooperative uses it now. The money isn't huge — ₹8-10K a month — but in Muzaffarpur that means something.",
  },
  {
    id: "10",
    name: "Ritu",
    location: "Dehradun, Uttarakhand",
    role: "Final Year B.Sc. Student",
    rating: 4.8,
    img: `https://assets.rentprompts.com/ritu-399ddc5258f0.webp`,
    proofImg: `https://assets.rentprompts.com/Ritu%20Image%202026-05-13%20at%201-c69f608357d0.webp`,
    text: "Everyone in my batch is preparing for entrance exams or hoping for campus placement. I built a study planner tool during the GenAI Generalist program and my roommates started using it. That's literally how it started. Put it on the marketplace mostly to see what would happen. Started an AI interest group in college — 23 people showed up to the first meetup which honestly surprised me.",
  },
  {
    id: "11",
    name: "Dipti",
    location: "Pune, Maharashtra",
    role: "Product Owner",
    rating: 4.1,
    img: `https://assets.rentprompts.com/dipti-91a512ff04c3.webp`,
    proofImg: `https://assets.rentprompts.com/Dipti%20Image%202026-05-13%20at%204-20410da56847.webp`,
    text: "I joined knowing the basics — what prompts are, how ChatGPT works, the surface-level stuff everyone knows. What I didn't know was how to actually build something useful with it. The GenAI Generalist work here in RentPrompts was different from any other internship. It was real tasks, real deadlines, real users.",
  },
  {
    id: "12",
    name: "Kratika",
    location: "Indore, Madhya Pradesh",
    role: "AI Application Developer",
    rating: 4.5,
    img: `https://assets.rentprompts.com/kratika-bc47f61ba416.webp`,
    proofImg: `https://assets.rentprompts.com/Kratika%202026-05-13%20at%201-6d1c16c4b85b.webp`,
    text: "Before this, 'generative AI' was a buzzword I'd throw around in conversations without really understanding what I was saying. RentPrompts gave me actual projects — not demos, actual things people use. Building AI-driven applications when there's a real deadline and a real user waiting on the other end teaches things no course covers.",
  },
  {
    id: "13",
    name: "Priya",
    location: "Indore, Madhya Pradesh",
    role: "AI Research & Content Specialist",
    rating: 4.4,
    img: `https://assets.rentprompts.com/priya-ce015140f174.webp`,
    proofImg: `https://assets.rentprompts.com/Priya%20Image%202026-05-13%20at%201-e9284ac355e5.webp`,
    text: "I came from a non-CS background so everything felt intimidating at first. The research work here pushed me into areas I wouldn't have explored on my own — AI content optimization, prompt engineering for specific use cases, things I didn't even know existed as skills. What changed is how I think about problems now. Before RentPrompts I'd Google solutions. Now I build them. That shift happened here, not in any classroom.",
  },
  {
    id: "14",
    name: "Kanak",
    location: "Indore, Madhya Pradesh",
    role: "AI Product Builder",
    rating: 3.4,
    img: `https://assets.rentprompts.com/kanak-0fc6da984ca2.webp`,
    proofImg: `https://assets.rentprompts.com/Kanak%20Image%202026-05-13%20at%201-f255771a5106.webp`,
    text: "Built the Email Generator RAP and worked on Stanza Studio here. Those aren't course projects sitting in a folder — they're real products. The Email Generator actually works, people actually use it. There's a huge difference between 'I learned prompt engineering' and 'I built a product with prompt engineering that people pay to use.' RentPrompts gave me the second one. That's what goes on the portfolio. That's what gets noticed.",
  },
  {
    id: "15",
    name: "Ayushi",
    location: "Udaipur, Rajasthan",
    role: "Full-Stack AI Developer",
    rating: 4.2,
    img: `https://assets.rentprompts.com/ayuhsi-7895b358e4ed.webp`,
    proofImg: `https://assets.rentprompts.com/%20Ayushi1%202026-05-13%20at%206-2bc6e281e252.webp`,
    text: "I worked on NestJS, Payload CMS, and AI model integration here. Technical stuff that sounds intimidating written down but made sense when I was building it piece by piece with the team. What I didn't expect was how much the collaborative culture would matter. It's not a 'do this task and submit' environment. People actually sit with each other and figure things out together. Came in as someone who coded alone in her room. Left as someone who knows how to build with a team. Udaipur doesn't have many places that teach that.",
  },
  {
    id: "16",
    name: "Shrajik",
    location: "Pune, Maharashtra",
    role: "AI Developer & LangChain Builder",
    rating: 4.5,
    img: `https://assets.rentprompts.com/shrijik-686042fcc4ae.webp`,
    proofImg: `https://assets.rentprompts.com/Shrajik%20Image%202026-05-13%20at%205-83bb3de0a75e.webp`,
    text: "Joined in May 2024 specifically to get hands-on with LangChain. Every other resource was either too theoretical or too advanced with no middle ground. RentPrompts had that middle ground. Worked on real projects with people who actually know what they're doing. The biggest thing I took away isn't a specific skill — it's the habit of building. Before this, I'd read documentation for weeks before starting anything. Now I just start. Build something ugly, make it better, ship it. That mindset came from here.",
  },

];

const StarRating = ({ rating }: { rating: number }) => {
  const percentage = (rating / 5) * 100;
  return (
    <div className="relative inline-flex">
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-gray-200 text-sm">★</span>
        ))}
      </div>
      <div
        className="absolute left-0 top-0 h-full flex gap-0.5 overflow-hidden"
        style={{ width: `${percentage}%` }}
      >
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-primary text-sm">★</span>
        ))}
      </div>
    </div>
  );
};

const TestimonialCard = ({ item }: { item: (typeof testimonials)[0] & { img?: string; rating?: number; proofImg?: string } }) => {
  const [profileErr, setProfileErr] = React.useState(false);
  const [inView, setInView] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        obs.disconnect(); // only load once
      }
    }, {
      rootMargin: "200px" // Start loading 200px before coming into viewport for zero delay/flicker
    });

    obs.observe(card);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={cardRef} className="bg-white/[0.03] backdrop-blur-md rounded-[2rem] shadow-2xl transition-all duration-300 border border-white/10 cursor-pointer w-[280px] sm:w-[340px] h-[460px] sm:h-[420px] shrink-0 flex flex-col relative group overflow-hidden">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />

      {/* TOP: Proof screenshot + avatar overlapping */}
      <div className="relative w-full flex-shrink-0 z-20">
        <div className="w-full h-24 bg-white/[0.02] flex items-center justify-center overflow-hidden rounded-t-[2rem]">
          {item.proofImg && inView ? (
            <Image width={400} height={400} src={item.proofImg} alt="proof" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
          ) : item.proofImg ? (
            // Placeholder skeleton during load/offscreen
            <div className="w-full h-full bg-white/[0.02] animate-pulse" />
          ) : (
            <div className="flex flex-col items-center gap-1 text-white/20 select-none">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-widest">No Proof</span>
            </div>
          )}
        </div>

        {/* Profile avatar — Large and thick border as per screenshot */}
        <div className="absolute -bottom-4 right-6 z-30 w-16 h-16 rounded-full border-[4px] border-white shadow-[0_0_20px_rgba(255,255,255,0.2)] overflow-hidden bg-[#1e152a] flex items-center justify-center font-bold text-white">
          {item.img && !profileErr && inView ? (
            <div className="w-full h-full relative flex items-center justify-center bg-transparent">
              {/* Premium vector profile icon acting as instant loading thumbnail */}
              <div className="absolute inset-0 flex items-center justify-center bg-transparent z-0">
                <svg className="w-8 h-8 text-white/50" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                </svg>
              </div>
              <Image
                width={64}
                height={64}
                src={item.img}
                alt={item.name}
                className="w-full h-full object-cover relative z-10"
                onError={() => setProfileErr(true)}
              />
            </div>
          ) : item.img && !profileErr ? (
            <div className="w-full h-full bg-transparent flex items-center justify-center animate-pulse">
              <svg className="w-8 h-8 text-white/30" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
              </svg>
            </div>
          ) : (
            <span className="text-xl">{item.name.charAt(0)}</span>
          )}
        </div>
      </div>

      {/* MIDDLE: Text Content */}
      <div className="px-6 pt-6 pb-4 flex-1 relative z-10">
        <p className="text-white/80 text-[12px] sm:text-[13.5px] leading-relaxed italic font-medium">
          {item.text.replace(/^"|"$/g, "")}
        </p>
      </div>

      {/* BOTTOM: Identity */}
      <div className="px-6 pb-6 relative z-10">
        <p className="font-black text-white text-sm tracking-tight">{item.name}</p>
        <p className="text-white/40 text-[11px] font-bold uppercase tracking-wider mt-0.5">
          {item.role} • {item.location}
        </p>
      </div>
    </div>
  );
};

const TestimonialColumn = ({
  items,
  reverse = false,
}: {
  items: typeof testimonials;
  reverse?: boolean;
}) => {
  const shouldReduceMotion = useReducedMotion();
  const y = useMotionValue(0);
  const wrapperRef = useRef<HTMLDivElement>(null);   // outer wrapper
  const containerRef = useRef<HTMLDivElement>(null); // inner scrolling content
  const animationFrame = useRef(0);
  const lastTime = useRef(performance.now());
  const isPaused = useRef(false);
  const [halfHeight, setHalfHeight] = useState(0);
  const halfHeightRef = useRef(0); // ref mirror — stays fresh inside native event closures
  const speed = shouldReduceMotion ? 0 : 25; // Gentler speed for one-way reading

  useEffect(() => {
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    const recalculate = () => {
      const total = container.scrollHeight;
      const half = total / 2;
      setHalfHeight(half);
      halfHeightRef.current = half;
      y.set(reverse ? -half : 0);
    };

    // Delay a bit to ensure Next.js image loading doesn't shift the height immediately
    const timer = setTimeout(recalculate, 100);

    const observer = new ResizeObserver(() => {
      recalculate();
    });
    observer.observe(container);
    observer.observe(wrapper);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [items.length, reverse]);

  useEffect(() => {
    if (shouldReduceMotion || halfHeight === 0) return;

    const animate = (time: number) => {
      const delta = time - lastTime.current;
      lastTime.current = time;

      if (!isPaused.current) {
        const direction = reverse ? 1 : -1;
        const distance = (speed * delta * direction) / 1000;
        const currentY = y.get();
        let newY = currentY + distance;

        if (!reverse && newY <= -halfHeight) {
          newY = 0;
        } else if (reverse && newY >= 0) {
          newY = -halfHeight;
        }

        y.set(newY);
      }

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame.current);
  }, [halfHeight, reverse, shouldReduceMotion, speed]);

  // ─── Native touch + wheel listeners ─────────────────────────────────────
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const touchLastY = { current: 0 };
    const wheelPauseTimer = { current: null as any };

    // Touch
    const onTouchStart = (e: TouchEvent) => {
      isPaused.current = true;
      touchLastY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const cy = e.touches[0].clientY;
      const delta = cy - touchLastY.current;
      touchLastY.current = cy;

      const half = halfHeightRef.current;
      if (half === 0) return;
      let newY = y.get() + delta;
      if (newY <= -half) newY = newY + half;
      if (newY >= 0) newY = newY - half;
      y.set(newY);
    };

    const onTouchEnd = () => {
      lastTime.current = performance.now();
      isPaused.current = false;
    };

    // Wheel
    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); // Stop page from scrolling

      const half = halfHeightRef.current;
      if (half === 0) return;

      isPaused.current = true;

      let newY = y.get() - e.deltaY; // deltaY positive = scroll down = move content up
      if (newY <= -half) newY = newY + half;
      if (newY >= 0) newY = newY - half;
      y.set(newY);

      if (wheelPauseTimer.current) clearTimeout(wheelPauseTimer.current);
      wheelPauseTimer.current = setTimeout(() => {
        lastTime.current = performance.now();
        isPaused.current = false;
      }, 1200);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("wheel", onWheel);
      if (wheelPauseTimer.current) clearTimeout(wheelPauseTimer.current);
    };
  }, [reverse]);

  const repeatedItems = [...items, ...items];

  return (
    <div
      ref={wrapperRef}
      className="relative overflow-hidden h-full pr-2"
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
      }}
    >
      <motion.div
        ref={containerRef}
        style={{ y }}
        onMouseEnter={() => (isPaused.current = true)}
        onMouseLeave={() => {
          lastTime.current = performance.now();
          isPaused.current = false;
        }}
        className="flex flex-col gap-6"
      >
        {repeatedItems.map((item, i) => (
          <TestimonialCard key={item.id ? `${item.id}-${i}` : i} item={item} />
        ))}
      </motion.div>
    </div>
  );
};

const TestimonialRow = ({
  items,
  reverse = false,
}: {
  items: typeof testimonials;
  reverse?: boolean;
}) => {
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const wrapperRef = useRef<HTMLDivElement>(null);   // outer wrapper
  const containerRef = useRef<HTMLDivElement>(null); // inner scrolling content
  const animationFrame = useRef(0);
  const lastTime = useRef(performance.now());
  const isPaused = useRef(false);
  const [halfWidth, setHalfWidth] = useState(0);
  const halfWidthRef = useRef(0); // ref mirror — stays fresh inside native event closures
  const speed = shouldReduceMotion ? 0 : 25; // Gentler speed for one-way reading

  useEffect(() => {
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    const recalculate = () => {
      const total = container.scrollWidth;
      const half = total / 2;
      setHalfWidth(half);
      halfWidthRef.current = half;
      x.set(reverse ? -half : 0);
    };

    // Delay a bit to ensure Next.js image loading doesn't shift the height immediately
    const timer = setTimeout(recalculate, 100);

    const observer = new ResizeObserver(() => {
      recalculate();
    });
    observer.observe(container);
    observer.observe(wrapper);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [items.length, reverse]);

  useEffect(() => {
    if (shouldReduceMotion || halfWidth === 0) return;

    const animate = (time: number) => {
      const delta = time - lastTime.current;
      lastTime.current = time;

      if (!isPaused.current) {
        const direction = reverse ? 1 : -1;
        const distance = (speed * delta * direction) / 1000;
        const currentX = x.get();
        let newX = currentX + distance;

        if (!reverse && newX <= -halfWidth) {
          newX = 0;
        } else if (reverse && newX >= 0) {
          newX = -halfWidth;
        }

        x.set(newX);
      }

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame.current);
  }, [halfWidth, reverse, shouldReduceMotion, speed]);

  // ─── Native touch + wheel listeners ─────────────────────────────────────
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const touchLastX = { current: 0 };
    const touchLastY = { current: 0 };
    const isTouchScrolling = { current: false };
    const isTouchScrollingChecked = { current: false };
    const wheelPauseTimer = { current: null as any };

    // Touch
    const onTouchStart = (e: TouchEvent) => {
      isPaused.current = true;
      touchLastX.current = e.touches[0].clientX;
      touchLastY.current = e.touches[0].clientY;
      isTouchScrolling.current = false;
      isTouchScrollingChecked.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const cx = e.touches[0].clientX;
      const cy = e.touches[0].clientY;
      const deltaX = cx - touchLastX.current;
      const deltaY = cy - touchLastY.current;

      touchLastX.current = cx;
      touchLastY.current = cy;

      const half = halfWidthRef.current;
      if (half === 0) return;

      if (!isTouchScrollingChecked.current) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          isTouchScrolling.current = true;
        } else {
          isTouchScrolling.current = false;
        }
        isTouchScrollingChecked.current = true;
      }

      if (!isTouchScrolling.current) {
        return; // Allow page to scroll vertically naturally
      }

      e.preventDefault();
      isPaused.current = true;

      let newX = x.get() + deltaX;
      if (newX <= -half) newX = newX + half;
      if (newX >= 0) newX = newX - half;
      x.set(newX);
    };

    const onTouchEnd = () => {
      lastTime.current = performance.now();
      isPaused.current = false;
    };

    // Wheel
    const onWheel = (e: WheelEvent) => {
      const half = halfWidthRef.current;
      if (half === 0) return;

      // Only respond to horizontal scrolling (deltaX)
      // This leaves vertical page scroll completely natural and free when mouse is over the rows!
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault(); // Stop horizontal navigation/history swipe gestures
        isPaused.current = true;

        let newX = x.get() - e.deltaX;
        if (newX <= -half) newX = newX + half;
        if (newX >= 0) newX = newX - half;
        x.set(newX);

        if (wheelPauseTimer.current) clearTimeout(wheelPauseTimer.current);
        wheelPauseTimer.current = setTimeout(() => {
          lastTime.current = performance.now();
          isPaused.current = false;
        }, 1200);
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("wheel", onWheel);
      if (wheelPauseTimer.current) clearTimeout(wheelPauseTimer.current);
    };
  }, [reverse]);

  const repeatedItems = [...items, ...items];

  return (
    <div
      ref={wrapperRef}
      className="relative overflow-hidden w-full py-4"
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        maskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
      }}
    >
      <motion.div
        ref={containerRef}
        style={{ x }}
        onMouseEnter={() => (isPaused.current = true)}
        onMouseLeave={() => {
          lastTime.current = performance.now();
          isPaused.current = false;
        }}
        className="flex flex-row gap-6 w-max"
      >
        {repeatedItems.map((item, i) => (
          <TestimonialCard key={item.id ? `${item.id}-${i}` : i} item={item} />
        ))}
      </motion.div>
    </div>
  );
};

const DEFAULT_STATS = [
  { value: '16+', label: 'Success stories and counting' },
  { value: '₹99', label: 'Starting investment that changed lives' },
  { value: '🌍', label: 'Across all over the globe' },
];

interface TestimonialsSectionProps {
  items?: typeof testimonials;
  sectionBadge?: string;
  sectionHeading?: string;
  sectionDescription?: string;
  stats?: { value: string; label: string }[];
}

const TestimonialsSection = ({
  items,
  sectionBadge = 'More from the community',
  sectionHeading = 'In Their Own Words',
  sectionDescription = 'Real stories from real people — teachers, dropouts, engineers, designers — who built something meaningful with AI.',
  stats,
}: TestimonialsSectionProps) => {
  const displayItems = items && items.length > 0 ? items : testimonials;
  const displayStats = stats && stats.length > 0 ? stats : DEFAULT_STATS;
  const half = Math.ceil(displayItems.length / 2);

  return (
    <section className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">

        {/* Mobile: stacked — heading on top, horizontal scrolling rows below */}
        <div className="lg:hidden flex flex-col gap-6">
          <div>
            <div className="text-muted-foreground font-semibold text-xs mb-2 tracking-wide uppercase">{sectionBadge}</div>
            <h2 className="text-3xl font-bold text-secondary-foreground leading-tight">{sectionHeading}</h2>
          </div>
          <div className="flex flex-col gap-[1px]">
            <TestimonialRow items={displayItems.slice(0, half)} reverse={false} />
            <TestimonialRow items={displayItems.slice(half)} reverse={true} />
          </div>
        </div>

        {/* Desktop: left content centered + right two horizontal scrolling rows */}
        <div className="hidden lg:flex gap-12 items-center">

          {/* Left: centered vertically */}
          <div className="w-2/5 flex-shrink-0">
            <div className="text-muted-foreground font-semibold text-sm mb-3 tracking-wide uppercase">{sectionBadge}</div>
            <h2 className="text-4xl xl:text-5xl font-bold text-secondary-foreground leading-tight mb-6">
              {sectionHeading}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              {sectionDescription}
            </p>
            <div className="flex flex-col gap-4">
              {displayStats.map((stat, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-muted-foreground font-bold text-lg">{stat.value}</div>
                  <span className="text-sm text-muted-foreground font-medium">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: two vertical scrolling columns */}
          <div className="w-3/5 grid grid-cols-2 gap-6 h-[820px]">
            <TestimonialColumn items={displayItems.slice(0, half)} reverse={false} />
            <TestimonialColumn items={displayItems.slice(half)} reverse={true} />
          </div>

        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
