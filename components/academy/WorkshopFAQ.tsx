'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

const FAQItem = ({ question, answer, isOpen, onClick }: FAQItemProps) => {
  return (
    <div 
      className={cn(
        "group border border-white/10 rounded-2xl overflow-hidden transition-all duration-300",
        isOpen ? "bg-white/[0.05] border-white/20 shadow-2xl" : "bg-white/[0.02] hover:bg-white/[0.04]"
      )}
    >
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between p-5 sm:p-6 text-left focus:outline-none"
      >
        <span className="text-base sm:text-lg font-bold text-white tracking-tight pr-4">
          {question}
        </span>
        <div className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300",
          isOpen ? "bg-indigo-600 rotate-180" : "bg-white/5 group-hover:bg-white/10"
        )}>
          <ChevronDown className={cn(
            "w-4 h-4 transition-colors",
            isOpen ? "text-white" : "text-white/40"
          )} />
        </div>
      </button>

      <div 
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-5 pb-6 sm:px-6 sm:pb-8">
          <div className="h-px w-full bg-white/10 mb-6" />
          <p className="text-white/60 text-sm sm:text-base leading-relaxed max-w-3xl">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
};

export const WorkshopFAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(1); // Default second item open like in image

  const faqs = [
    {
      question: "Do I need coding experience?",
      answer: "Absolutely not. RentPrompts is a no-code platform. The mentors will walk you through every step live. If you can use Google Docs, you can build here. The workshop was specifically designed for non-technical people."
    },
    {
      question: "When and where is this workshop?",
      answer: "It's a curated set of 15 high-quality prompts for content creation, business automation, and product building — live on your RentPrompts account. You can try them immediately and come to the workshop already familiar with the platform. Any doubts from exploring the bundle can be answered live during the workshop."
    },
    {
      question: "What exactly is the prompt bundle I get?",
      answer: "Yes — 100%. The AI product you build is live on your RentPrompts account and you own it entirely. You can use it in your portfolio, share the link with employers, sell it on the marketplace, or take it to clients. It's yours."
    },
    {
      question: "Will I actually own what I build?",
      answer: "Yes, 100%. Everything you build during the session is yours to keep, deploy, and even monetize. We'll show you how to host your apps for free so they stay live forever."
    },
    {
      question: "What language is the workshop in?",
      answer: "Hinglish — a comfortable Hindi + English mix. Technical terms will be explained clearly. You don't need to be fluent in either language to follow along and build."
    },
    {
      question: "Why is this only ₹99?",
      answer: " This is our first cohort launch price. We want to build community and get real feedback. Once this batch fills, the price goes back to ₹999. You're reading this while the ₹99 window is still open — it won't be for long."
    },
    {
      question: "What if I don't find it useful?",
      answer: "We offer a 100% refund — no questions asked — if you attend and don't build something live by the end of the session. We're that confident you'll leave with a working product."
    }
  ];

  return (
    <section className="relative w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-12 space-y-4">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            Common Questions
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            Got Doubts?
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkshopFAQ;
