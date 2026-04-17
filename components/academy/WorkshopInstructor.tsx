'use client';

import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

interface WorkshopInstructorProps {
  instructor: {
    name: string;
    title: string;
    bio?: string;
    image: any;
    credentials?: string;
    instructorOverview?: string;
  };
  workshopTitle: string;
}

const WorkshopInstructor = ({ instructor, workshopTitle }: WorkshopInstructorProps) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const imageUrl = instructor.image && typeof instructor.image === 'object' 
    ? (instructor.image as any).url 
    : (typeof instructor.image === 'string' ? instructor.image : null);

  // Split credentials by newline if they exist
  const credentialList = instructor.credentials 
    ? instructor.credentials.split('\n').filter(line => line.trim()) 
    : [];

  return (
    <section id="mentor" className="relative z-10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Heading - Matches Prerequisites Style */}
        <div className="flex flex-col items-center mb-16 md:mb-20">
          <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
            Know your <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">mentors</span>
          </h2>
          <div className="mt-8">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full" />
          </div>
        </div>

        <div className="grid lg:grid-cols-[auto_1fr] gap-6 lg:gap-14 items-start font-inter">
          {/* Left Column: Image */}
          <div className="relative group w-[380px] h-[380px] flex-shrink-0 mx-auto lg:mx-0 instructor-image-container">
            {/* Pulsating Aura Glow */}
            <div className="aura-glow" />

            {/* Main Image Container - Circular Shape */}
            <div className="relative w-full h-full overflow-hidden bg-neutral-900 border border-white/5 rounded-full shadow-[0_0_40px_rgba(255,255,255,0.03)] transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) group-hover:border-white/40 group-hover:shadow-[0_0_80px_rgba(255,255,255,0.12)] group-hover:scale-[1.02] z-10">
              {imageUrl ? (
                <Image 
                  src={imageUrl} 
                  alt={instructor.name}
                  fill
                  className="object-cover transition-transform duration-1000 cubic-bezier(0.4, 0, 0.2, 1) group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 380px"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/20">
                  No Image
                </div>
              )}
              
              {/* Premium Overlay Effects */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-white/10 opacity-60 group-hover:opacity-30 transition-opacity duration-700 rounded-full" />
              
              {/* Reflective Flash on Hover - Enhanced */}
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 cubic-bezier(0.4, 0, 0.2, 1) pointer-events-none" />
              
              {/* Bottom Info Gradient */}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-90 rounded-b-full group-hover:opacity-70 transition-opacity duration-700" />
            </div>
 
            {/* Accent Border Frame (floating effect) - Enhanced */}
            <div className="absolute -inset-3 border border-white/10 opacity-30 group-hover:opacity-100 group-hover:-inset-5 transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) -z-10 pointer-events-none rounded-full blur-[1px] group-hover:blur-0" />
            <div className="absolute -inset-1 border border-white/5 opacity-50 group-hover:opacity-80 transition-all duration-700 -z-5 pointer-events-none rounded-full" />
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col gap-5 text-white pt-[10px]">

            {/* Name + Bio */}
            <div>
              <h3 className="text-3xl md:text-4xl font-bold tracking-tight uppercase">
                {instructor.name}
              </h3>
              {instructor.bio && (
                <div className="flex items-center gap-2 mt-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0 text-white/50">
                    <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.8"/>
                    <circle cx="8.5" cy="11" r="2" stroke="currentColor" strokeWidth="1.8"/>
                    <path d="M5 18c0-1.5 1.5-2.5 3.5-2.5S12 16.5 12 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                    <path d="M15 10h4M15 13h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                  <p className="text-white/80 text-base md:text-lg font-medium">
                    {instructor.bio}
                  </p>
                </div>
              )}
            </div>

            {/* Credentials */}
            {credentialList.length > 0 && (
              <div className="space-y-1.5">
                {credentialList.map((cred, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-white/70">
                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    <span className="text-sm md:text-base font-medium">{cred}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Intro + Overview */}
            <div className="space-y-4">
              <p className="text-lg md:text-xl leading-relaxed text-white/90 font-medium">
                Hi, I am <span className="font-bold italic underline decoration-white/20 underline-offset-4">{instructor.name}</span> and I will be your mentor for the upcoming <span className="font-bold">{workshopTitle}</span> workshop.
              </p>

              {instructor.instructorOverview && (
                <div className="relative group/bio">
                  <div
                    className={`space-y-4 text-white/70 text-base md:text-lg leading-relaxed whitespace-pre-wrap font-inter transition-all duration-500 ease-in-out overflow-hidden ${
                      !isExpanded ? 'max-h-[160px]' : 'max-h-[1000px]'
                    }`}
                  >
                    {instructor.instructorOverview}

                    {!isExpanded && instructor.instructorOverview.length > 300 && (
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none" />
                    )}
                  </div>

                  {instructor.instructorOverview.length > 300 && (
                    <button
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="mt-4 text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2 hover:text-white/80 transition-colors group"
                    >
                      {isExpanded ? 'Show Less' : 'Read More'}
                      <div className={`w-5 h-5 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all ${isExpanded ? 'rotate-180' : ''}`}>
                        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Badge */}
            <div className="pt-2">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-semibold uppercase tracking-wider">
                Lead Instructor &amp; Mentor
              </div>
            </div>

          </div>
        </div>
      </div>

      <style jsx>{`
        .font-inter {
          font-family: 'Inter', sans-serif;
        }

        .instructor-image-container::before {
          content: '';
          position: absolute;
          inset: -3px;
          background: conic-gradient(from 0deg, transparent, #FFFFFF, transparent 30%, #FFFFFF, transparent);
          border-radius: 50%;
          animation: rotate 4s linear infinite;
          opacity: 0;
          transition: opacity 0.5s ease;
          z-index: -1;
        }

        .instructor-image-container:hover::before {
          opacity: 0.8;
        }

        .aura-glow {
          position: absolute;
          inset: -20px;
          background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
          border-radius: 50%;
          opacity: 0;
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: -2;
          filter: blur(20px);
        }

        .instructor-image-container:hover .aura-glow {
          opacity: 1;
          transform: scale(1.1);
          background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%);
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
      `}</style>
    </section>
  );
};

export default WorkshopInstructor;
