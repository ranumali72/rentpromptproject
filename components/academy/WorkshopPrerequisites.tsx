'use client';

import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

interface WorkshopPrerequisitesProps {
  prerequisites: (string | any)[];
}

const WorkshopPrerequisites = ({ prerequisites }: WorkshopPrerequisitesProps) => {
  if (!prerequisites || prerequisites.length === 0) return null;

  return (
    <section id="prerequisites" className="relative z-10">
      
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center mb-16 md:mb-20">
          <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">Pre-requisites</span>
          </h2>
          <div className="mt-2 md:mt-4 flex flex-col items-center gap-2">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full" />
            <p className="text-purple-400 text-lg md:text-xl font-bold max-w-2xl text-center tracking-wide">
              What You Need to Get Started for this workshop
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prerequisites.map((prereq, index) => {
            const text = typeof prereq === 'string' ? prereq : (prereq?.point || String(prereq));
            const displayNum = (index + 1).toString().padStart(2, '0');
            
            return (
              <div 
                key={index} 
                className="group relative p-8 md:p-10 rounded-[32px] bg-[#050505] border border-white/5 transition-all duration-700 overflow-hidden prereq-card h-full flex flex-col justify-start"
              >
                {/* Large Background Watermark Number (Fixed Position) */}
                <div className="absolute right-4 bottom-[-30px] pointer-events-none select-none transition-all duration-700 group-hover:scale-105 group-hover:-translate-x-2 group-hover:-translate-y-2 opacity-[0.07] group-hover:opacity-15">
                   <span 
                    className="text-[150px] md:text-[190px] font-black leading-none tracking-tighter italic text-transparent"
                    style={{ WebkitTextStroke: '1.5px white', lineHeight: '1' }}
                   >
                    {displayNum}
                   </span>
                </div>

                {/* Minimalist Top Indicator */}
                <div className="relative z-20 flex items-center gap-3 mb-6 transition-all duration-500 group-hover:translate-x-1">
                   <span className="text-white/30 font-bold text-sm tracking-tighter group-hover:text-white/80 transition-colors duration-500">{displayNum}</span>
                </div>

                <div className="relative z-10">
                  <p className="text-white/60 leading-relaxed text-base md:text-lg font-medium group-hover:text-white transition-colors duration-500 max-w-[90%]">
                    {text}
                  </p>
                </div>

                <style jsx>{`
                  .prereq-card {
                    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
                  }

                  .prereq-card:hover {
                    background: #080808;
                    border-color: rgba(255, 255, 255, 0.1);
                    transform: translateY(-8px);
                  }

                  .prereq-card::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle at top right, rgba(167, 139, 250, 0.05), transparent 60%);
                    opacity: 0;
                    transition: opacity 0.5s ease;
                  }

                  .prereq-card:hover::before {
                    opacity: 1;
                  }
                `}</style>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WorkshopPrerequisites;
