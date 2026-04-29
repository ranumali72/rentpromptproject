"use client";

import React from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const testimonials = [
  {
    id: "1",
    name: "Rohit",
    location: "Kota, Rajasthan",
    role: "Tuition Teacher",
    rating: 4.8,
    img: `https://assets.rentprompts.com/testm1-f882dd6cd878.webp`,
    text: "Honestly joined because it was ₹99 and I had nothing going on that weekend. Didn't think much would come of it. But I actually built something in that session — like a working thing, not a demo. After the cohort I made a quiz tool for a coaching center here in Kota. They paid me ₹20,000 for it. That was more than I made in two months of tuition. I'm not going to say it changed my life overnight because it didn't. But it changed what I thought was possible for me. That's new.",
  },
  {
    id: "2",
    name: "Mahak",
    location: "Nagpur, Maharashtra",
    role: "BCA Fresher",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-16d350705ebf.webp`,
    text: "I'd been applying to jobs for five months straight. Nothing. Not even rejections — just silence. Nagpur mein tech jobs are almost non-existent. Did the workshop mostly because a friend shared the link. The bounty thing on the platform caught my attention after. Submitted for one, didn't expect to win. Got selected. ₹12,000 for a text summarizer. It's not a salary but it's the first time someone paid me for my brain, not my attendance. Currently doing my third bounty.",
  },
  {
    id: "3",
    name: "Ayushi",
    location: "Indore",
    role: "Stay-at-Home Mom",
    rating: 4.7,
    img: `https://assets.rentprompts.com/testm8-37fd083c57b7.webp`,
    text: "I used to work in marketing before kids. After a four-year gap nobody wants to hire you, that's just the reality. Tried freelancing on Fiverr — made almost nothing. The Learn-Create-Earn program taught me to build a prompt tool instead of selling my time. I made a social media caption generator. It's not making me lakhs but it makes ₹8-10K a month consistently. For someone who had zero income for four years, that matters more than any amount looks on paper.",
  },
  {
    id: "4",
    name: "Vaibhav",
    location: "Bhopal, MP",
    role: "Software Developer",
    rating: 4.9,
    img: `https://assets.rentprompts.com/testm2-338fc0242a48.webp`,
    text: "I wasn't trying to switch careers or anything dramatic. Just wanted to learn what AI can actually do beyond ChatGPT. During the cohort I built a small automation for something my team does manually every Monday. Showed it to my lead casually. He showed it to the manager. Long story short, now the whole department uses it and my name comes up in meetings I wasn't even invited to before. Got a role upgrade last quarter. Can't say it's 100% because of this but it definitely helped.",
  },
  {
    id: "5",
    name: "Kapil",
    location: "Aurangabad, Maharashtra",
    role: "Freelancer",
    rating: 4.6,
    img: `https://assets.rentprompts.com/testm4-9ce38e2a0e47.webp`,
    text: "I dropped out of engineering. Not a proud story, it just happened — couldn't manage fees. Was doing data entry work. Someone on Reddit mentioned this workshop. ₹99 so I figured why not. The weird part is — I actually built something that worked. A chatbot. In two hours. That messed with my head because I'd spent three years in engineering feeling like I couldn't build anything. Now I take small projects — nothing fancy — chatbots, form automations. Making around ₹30-40K most months. Some months less. But it's mine.",
  },
  {
    id: "6",
    name: "Tushar",
    location: "Ajmer, Rajasthan",
    role: "BCom Graduate",
    rating: 4.8,
    img: 'https://assets.rentprompts.com/testm3-714cb48834a5.webp',
    text: "Not going to lie, I cried the first week of the cohort because I didn't understand half the things. I have a BCom degree, not CS. But the mentors were patient and the Vibe Coding thing is real — I described what I wanted and AI helped me build it. Made an invoice tool for a CA uncle's office. He tells his CA friends about it. That's my marketing — uncle network. It brings in ₹12-15K a month. My family doesn't fully get what I do but the money is real and that's enough for now.",
  },
  {
    id: "7",
    name: "Saket",
    location: "Hubli, Karnataka",
    role: "Mechanical Engineer",
    rating: 4.3,
    img:'https://assets.rentprompts.com/testm6-b01793b57602.webp',
    text: "I work in a manufacturing plant. Nothing about my life screams 'tech.' But I know factory problems really well. Built a simple quality checklist tool during the cohort using that knowledge. My supervisor at work uses it now. Also listed a prompt pack on the marketplace — maintenance-related stuff. Nobody else is making those because nobody in AI comes from a factory floor. Not quitting my job or anything but it feels good to have something that's just mine.",
  },
  {
    id: "8",
    name: "Ananya",
    location: "Warangal, Telangana",
    role: "Freelance Designer",
    rating: 4.7,
    img:'https://assets.rentprompts.com/testm7-6f20a7743de7.webp',
    text: "I was doing ₹500 logos on Fiverr and hating every minute. Made an AI brand kit generator — it does in minutes what used to take me days. I charge ₹1,500-2,000 now and clients are happier because it's faster. I'm not rich but I'm not doing ₹500 logos anymore and my back doesn't hurt from 14-hour Illustrator sessions. That's the win.",
  },
  {
    id: "9",
    name: "Deepak",
    location: "Muzaffarpur, Bihar",
    role: "BA Graduate",
    rating: 3.1,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-ab14517f4629.webp`,
    text: "Everyone here wants a sarkari naukri. My parents definitely do. But the competition is insane. I didn't know what else to do. Found the workshop through an Instagram ad at like 1 AM. Joined. Built a price comparison tool for vegetables — sounds silly but my family sells produce so I know the problem. A local cooperative uses it now. The money isn't huge — ₹8-10K a month — but in Muzaffarpur that means something.",
  },
  {
    id: "10",
    name: "Ritu",
    location: "Dehradun, Uttarakhand",
    role: "Final Year B.Sc. Student",
    rating: 4.8,
    img: `https://assets.rentprompts.com/ChatGPT%20Image%20Apr%2028,%202026,%2001_24_57%20PM-163dfcc1e304.webp`,
    text: "Everyone in my batch is preparing for entrance exams or hoping for campus placement. I built a study planner tool during the GenAI Generalist program and my roommates started using it. That's literally how it started. Put it on the marketplace mostly to see what would happen. Started an AI interest group in college — 23 people showed up to the first meetup which honestly surprised me.",
  },
  {
    id: "11",
    name: "Dipti",
    location: "Pune, Maharashtra",
    role: "Product Owner",
    rating: 4.1,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-481c32dabe7b.webp`,
    text: "I joined knowing the basics — what prompts are, how ChatGPT works, the surface-level stuff everyone knows. What I didn't know was how to actually build something useful with it. The GenAI Generalist work here in RentPrompts was different from any other internship. It was real tasks, real deadlines, real users.",
  },
  {
    id: "12",
    name: "Kratika",
    location: "Indore, Madhya Pradesh",
    role: "AI Application Developer",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-b83fe178412a.webp`,
    text: "Before this, 'generative AI' was a buzzword I'd throw around in conversations without really understanding what I was saying. RentPrompts gave me actual projects — not demos, actual things people use. Building AI-driven applications when there's a real deadline and a real user waiting on the other end teaches things no course covers.",
  },
  {
    id: "13",
    name: "Priya",
    location: "Indore, Madhya Pradesh",
    role: "AI Research & Content Specialist",
    rating: 4.4,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-621c40718d11.webp`,
    text: "I came from a non-CS background so everything felt intimidating at first. The research work here pushed me into areas I wouldn't have explored on my own — AI content optimization, prompt engineering for specific use cases, things I didn't even know existed as skills. What changed is how I think about problems now. Before RentPrompts I'd Google solutions. Now I build them. That shift happened here, not in any classroom.",
  },
  {
    id: "14",
    name: "Kanak",
    location: "Indore, Madhya Pradesh",
    role: "AI Product Builder",
    rating: 3.4,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-de6775ae8319.webp`,
    text: "Built the Email Generator RAP and worked on Stanza Studio here. Those aren't course projects sitting in a folder — they're real products. The Email Generator actually works, people actually use it. There's a huge difference between 'I learned prompt engineering' and 'I built a product with prompt engineering that people pay to use.' RentPrompts gave me the second one. That's what goes on the portfolio. That's what gets noticed.",
  },
  {
    id: "15",
    name: "Ayushi",
    location: "Udaipur, Rajasthan",
    role: "Full-Stack AI Developer",
    rating: 4.2,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-ab3990f935c0.webp`,
    text: "I worked on NestJS, Payload CMS, and AI model integration here. Technical stuff that sounds intimidating written down but made sense when I was building it piece by piece with the team. What I didn't expect was how much the collaborative culture would matter. It's not a 'do this task and submit' environment. People actually sit with each other and figure things out together. Came in as someone who coded alone in her room. Left as someone who knows how to build with a team. Udaipur doesn't have many places that teach that.",
  },
  {
    id: "16",
    name: "Shrajik",
    location: "Pune, Maharashtra",
    role: "AI Developer & LangChain Builder",
    rating: 4.5,
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/WhatsApp Image 2026-04-24 at 5-fa338e794ff5.webp`,
    text: "Joined in May 2024 specifically to get hands-on with LangChain. Every other resource was either too theoretical or too advanced with no middle ground. RentPrompts had that middle ground. Worked on real projects with people who actually know what they're doing. The biggest thing I took away isn't a specific skill — it's the habit of building. Before this, I'd read documentation for weeks before starting anything. Now I just start. Build something ugly, make it better, ship it. That mindset came from here.",
  }
];

const StarRating = ({ rating }: { rating: number }) => {
  const percentage = (rating / 5) * 100;
  return (
    <div className="relative inline-flex">
      {/* empty gray stars */}
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-gray-200 text-sm">★</span>
        ))}
      </div>
      {/* filled primary stars clipped to rating % */}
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

const TestimonialCard = ({ item }: { item: (typeof testimonials)[0] & { img?: string, rating?: number } }) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 sm:p-8 border border-border cursor-pointer min-w-[320px] sm:min-w-[420px] max-w-[420px] flex flex-col relative group overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-5 relative z-10">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary flex items-center justify-center font-bold text-xl text-white flex-shrink-0 shadow-sm overflow-hidden border border-primary/20">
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
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-gray-900 text-base sm:text-lg truncate">{item.name}</h3>
          <p className="text-xs sm:text-sm text-gray-600 font-medium truncate">{item.role}</p>
          <p className="text-xs text-gray-400 truncate">{item.location}</p>
        </div>
        <div className="hidden sm:flex self-start gap-1">
          <StarRating rating={item.rating || 5} />
        </div>
      </div>
      
      <div className="absolute top-6 right-6 text-primary/10 font-serif text-6xl leading-none pointer-events-none">
        "
      </div>

      <p className="text-gray-700 text-sm sm:text-base leading-relaxed relative z-10 flex-1 italic font-medium">
        "{item.text.replace(/^"|"$/g, "")}"
      </p>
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
  const speed = shouldReduceMotion ? 0 : 25;
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrame = useRef(0);
  const lastTime = useRef(performance.now());
  const isPaused = useRef(false);
  const [duplicateCount, setDuplicateCount] = useState(2);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && containerRef.current) {
      const cardWidth = 420 + 16; // Match card width + gap (420px + 16px)
      const screenWidth = window.innerWidth;
      const cardsNeeded = Math.ceil(screenWidth / cardWidth) + 3;
      const loopCount = Math.ceil(cardsNeeded / items.length);
      setDuplicateCount(loopCount < 2 ? 2 : loopCount);

      const totalWidth = cardWidth * items.length * (loopCount < 2 ? 2 : loopCount);
      setContainerWidth(totalWidth);
      x.current.set(reverse ? -totalWidth / 2 : 0);
    }
  }, [items.length, reverse]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const animate = (time: number) => {
      const delta = time - lastTime.current;
      lastTime.current = time;

      if (!isPaused.current && containerRef.current && containerWidth > 0) {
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
      className="relative w-full overflow-hidden py-4"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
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
      <div className="text-muted-foreground font-semibold text-xs sm:text-sm mb-2 tracking-wide uppercase">HEAR IT FROM THEM</div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-secondary-foreground">Ambitious People 🤍 Us</h2>
      </div>
    </div>
    <div className="w-full flex flex-col gap-y-4">
      <MarqueeRow items={testimonials.slice(0, 8)} reverse={false} />
      <MarqueeRow items={testimonials.slice(8)} reverse={true} />
    </div>
  </section>
);

export default TestimonialsSection;
