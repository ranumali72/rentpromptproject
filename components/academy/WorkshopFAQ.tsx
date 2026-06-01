'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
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


interface WorkshopFAQProps {
  faqs?: { question: string; answer: string }[];
}

export const WorkshopFAQ = ({ faqs }: WorkshopFAQProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Don't render if no Payload data
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="relative w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-12 space-y-4">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            FAQ
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            Answers to your most common questions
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
