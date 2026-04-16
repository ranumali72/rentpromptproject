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
    <section id="prerequisites" className="relative z-10 py-16 md:py-24">
      {/* Section Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-border/40 to-transparent mb-16 md:mb-20" />
      
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="flex flex-col items-center mb-16 md:mb-20">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-accent/10 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10 group-hover:scale-110 transition-transform duration-500 flex-shrink-0">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_15px_rgba(255,255,255,0.7)]">
                <path 
                  d="M7 11.5V11M7 11.5V12M7 11.5C7 11.5 7 11.5 7 11.5ZM7 11.5C4.51472 11.5 2.5 13.5147 2.5 16C2.5 18.4853 4.51472 20.5 7 20.5C9.48528 20.5 11.5 18.4853 11.5 16C11.5 15.3563 11.3653 14.7441 11.123 14.1904C11.0826 14.098 11.0401 14.0083 10.9954 13.9212L15.3033 9.6133C15.9393 8.97726 16.9748 8.97395 17.6149 9.60591L18.1061 10.0908C18.7523 10.7288 19.8001 10.7231 20.4391 10.0781L21.0908 9.42145C21.7246 8.783 21.7246 7.74794 21.0908 7.10949L16.8905 2.90919C16.2521 2.27074 15.217 2.27074 14.5786 2.90919L4.3867 13.1011C4.30396 13.1838 4.22513 13.2703 4.15041 13.3603C4.05389 13.4764 3.96645 13.5991 3.88876 13.7279" 
                  stroke="#FFFFFF" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path d="M11 11L13 13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
                <path d="M7.5 15.5C7.5 16.0523 7.05228 16.5 6.5 16.5C5.94772 16.5 5.5 16.0523 5.5 15.5C5.5 14.9477 5.94772 14.5 6.5 14.5C7.05228 14.5 7.5 14.9477 7.5 15.5Z" fill="#FFFFFF"/>
              </svg>
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-7xl font-black text-white tracking-tight leading-tight text-center md:text-left">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">Prerequisites</span>
            </h2>
          </div>
          
          <div className="mt-8 space-y-4 text-center">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full" />
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl mx-auto">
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
                className="group relative p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-xl hover:border-accent/40 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Icon Circle */}
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-white/20 transition-all duration-500 shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/5">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]">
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

                <div className="space-y-3">
                  <p className="text-muted-foreground leading-relaxed text-sm md:text-base font-medium group-hover:text-foreground transition-all duration-300">
                    {text}
                  </p>
                </div>

                {/* Corner highlight */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WorkshopPrerequisites;
