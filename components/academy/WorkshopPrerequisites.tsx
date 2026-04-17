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
      
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="flex flex-col items-center mb-16 md:mb-20">
          <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">Pre-requisites</span>
          </h2>
          <div className="mt-2 md:mt-4 flex flex-col items-center gap-2">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full" />
            <p className="text-purple-400 text-lg md:text-xl font-bold max-w-2xl text-center tracking-wide">
              Make sure you have these addressed for the smoothest learning experience.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prerequisites.map((prereq, index) => {
            const text = typeof prereq === 'string' ? prereq : (prereq?.point || String(prereq));
            
            return (
              <div 
                key={index} 
                className="group relative p-8 rounded-2xl bg-black border border-white/10 transition-all duration-500 overflow-hidden prereq-card"
              >
                {/* corner borders (Expansion Frame Effect) */}
                <div className="corner-border top-left" />
                <div className="corner-border top-right" />
                <div className="corner-border bottom-left" />
                <div className="corner-border bottom-right" />

                {/* Liquid Glow background */}
                <div className="liquid-glow" />

                {/* Icon Circle */}
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 border border-white/5 group-hover:border-white/20 transition-all duration-500 diamond-container">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="diamond-svg">
                    <path 
                      d="M12 2L4 12L12 22L20 12L12 2Z" 
                      stroke="#FFFFFF" 
                      strokeWidth="2.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                    <path 
                      d="M12 7L8 12L12 17L16 12L12 7Z" 
                      fill="#FFFFFF" 
                      fillOpacity="0.4"
                    />
                  </svg>
                </div>

                <div className="relative z-10 space-y-3">
                  <p className="text-white/50 leading-relaxed text-sm md:text-base font-medium group-hover:text-white transition-colors duration-500">
                    {text}
                  </p>
                </div>

                <style jsx>{`
                  .prereq-card {
                    position: relative;
                  }

                  .corner-border {
                    position: absolute;
                    width: 20px;
                    height: 20px;
                    border: 1px solid rgba(255, 255, 255, 0.4);
                    transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
                    opacity: 0;
                    z-index: 10;
                  }

                  .top-left { top: 0; left: 0; border-right: none; border-bottom: none; border-top-left-radius: 1rem; }
                  .top-right { top: 0; right: 0; border-left: none; border-bottom: none; border-top-right-radius: 1rem; }
                  .bottom-left { bottom: 0; left: 0; border-right: none; border-top: none; border-bottom-left-radius: 1rem; }
                  .bottom-right { bottom: 0; right: 0; border-left: none; border-top: none; border-bottom-right-radius: 1rem; }

                  .prereq-card:hover .corner-border {
                    width: 50%;
                    height: 50%;
                    opacity: 1;
                    border-color: rgba(255, 255, 255, 0.8);
                  }

                  .liquid-glow {
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.03) 0%, transparent 60%);
                    opacity: 0;
                    transition: opacity 0.5s ease;
                    z-index: 1;
                  }

                  .prereq-card:hover .liquid-glow {
                    opacity: 1;
                  }

                  .diamond-svg {
                    filter: drop-shadow(0 0 0px rgba(255, 255, 255, 0));
                    transition: all 0.5s ease;
                  }

                  .prereq-card:hover .diamond-container {
                    background: rgba(255, 255, 255, 0.1);
                    transform: translateY(-5px);
                    box-shadow: 0 10px 30px -10px rgba(255, 255, 255, 0.1);
                  }

                  .prereq-card:hover .diamond-svg {
                    filter: drop-shadow(0 0 12px rgba(255, 255, 255, 0.8));
                    transform: scale(1.1);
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
