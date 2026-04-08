"use client"

import { cn } from "@/lib/utils";
import React from "react";

const testimonials = [
  {
    quote:
      "I published a Flux prompt pack on a Sunday. By Tuesday I had ₹4,200 in earnings — without promoting it anywhere. The marketplace brings the buyers. I just had to show up with good work.",
    name: "Aditya K.",
    role: "Creator & Prompt Engineer",
    initials: "AK",
  },
  {
    quote:
      "I was juggling OpenAI, Anthropic, and Replicate — three bills, three dashboards. Now it’s one balance. I experiment more because it actually costs less.",
    name: "Shivani R.",
    role: "ML Engineer",
    initials: "SR",
  },
  {
    quote:
      "Cracked a HealthTech bounty in 4 days. ₹35,000 straight to my bank account. No middlemen. No commission. No 30-day payout wait.",
    name: "Manish P.",
    role: "AI Builder",
    initials: "MP",
  },
];
 
export function Testimonial() {
  return (
    <div className="px-4 sm:px-6">

    <section className=" text-white py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Top Label */}
        <p className="text-sm tracking-widest text-secondary-foreground  mb-4">
          — REAL CREATORS. REAL NUMBERS.
        </p>

        {/* Heading */}
        <h1 className="text-3xl md:text-5xl font-bold leading-tight">
          <span className="block text-gray-300">
            They joined skeptical.
          </span>
          <span className="block text-primary">
            They stayed because it worked.
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-400 mt-4 max-w-2xl">
          From creators to engineers, prompt artists to builders — what the
          community is actually saying.
        </p>

        {/* Cards */}
        <div className="grid gap-6 mt-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, index) => (
            <div
              key={index}
              className="bg-card card-border border border-gray-800 rounded-2xl p-6 hover:border-blue-500 transition-all duration-300"
            >
              <p className="text-gray-300 italic leading-relaxed">
                “{t.quote}”
              </p>

              <div className="flex items-center mt-6">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-500/20 text-blue-400 font-semibold mr-3">
                  {t.initials}
                </div>
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );


    </div>
  );
}
