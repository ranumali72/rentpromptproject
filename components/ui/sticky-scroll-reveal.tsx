"use client";
import React, { useRef } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const StickyScroll = ({
  content,
  contentClassName,
}: {
  content: {
    title: string;
    description: string;
    content?: React.ReactNode | any;
  }[];
  contentClassName?: string;
}) => {
  const [activeCard, setActiveCard] = React.useState(0);
  const ref = useRef<any>(null);
  const { scrollYProgress } = useScroll({
    container: ref,
    offset: ["start start", "end start"],
  });
  const cardLength = content.length;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Trigger cards earlier - lower value = earlier trigger
    const earlyTriggerFactor = 0.7; // Adjust between 0.5 (very early) to 1.0 (normal)
    const adjustedProgress = latest / earlyTriggerFactor;
    
    const cardIndex = Math.min(
      Math.floor(adjustedProgress * cardLength),
      cardLength - 1
    );
    setActiveCard(cardIndex);
  });

  return (
    <motion.div
      className="h-[30rem] overflow-y-auto no-scrollbar flex justify-center gap-8 relative rounded-md p-10 bg-popover border border-muted shadow-2xl"
      ref={ref}
    >
      <div className="div relative flex lg:w-[50%]">
        <div className="w-3/4">
          {content.map((item, index) => (
            <div key={item.title + index} className="my-28">
              <motion.h2
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="text-4xl font-bold text-slate-100"
              >
                {item.title}
              </motion.h2>
              <motion.span
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="text-xl text-slate-300 mt-10"
              >
                <blockquote className="mt-6 border-l-2 pl-6 italic">
                  &quot;{item.description}&quot;
                </blockquote>  
              </motion.span>
            </div>
          ))}
          <div className="lg:h-40 sm:h-20 h-10" />
        </div>
      </div>
      <motion.div
        className={cn(
          "hidden lg:block h-full w-1/3 rounded-md bg-white sticky top-0 overflow-hidden ",
          contentClassName
        )}
      >
        {content[activeCard].content ?? null}
      </motion.div>
    </motion.div>
  );
};