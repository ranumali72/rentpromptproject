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
    <section id="mentor" className="relative z-10 py-12 md:py-16 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Heading - Matches Prerequisites Style */}
        <div className="flex flex-col items-center mb-16 md:mb-20">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-accent/10 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10 group-hover:scale-110 transition-transform duration-500 flex-shrink-0">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_15px_rgba(255,255,255,0.7)]">
                <path 
                  d="M12 15C15.866 15 19 11.866 19 8C19 4.13401 15.866 1 12 1C8.13401 1 5 4.13401 5 8C5 11.866 8.13401 15 12 15Z" 
                  stroke="#FFFFFF" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M8.21 13.89L7 23L12 20L17 23L15.79 13.88" 
                  stroke="#FFFFFF" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-7xl font-black text-white tracking-tight leading-tight text-center md:text-left">
              Know your <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">mentors</span>
            </h2>
          </div>
          
          <div className="mt-8">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full" />
          </div>
        </div>

        <div className="grid lg:grid-cols-[auto_1fr] gap-6 lg:gap-14 items-start font-inter">
          {/* Left Column: Image */}
          <div className="relative group w-[370px] flex-shrink-0 mx-auto lg:mx-0">
            {/* Main Image Container - Removed rounded corners */}
            <div className="relative h-[420px] w-full overflow-hidden bg-neutral-900 border border-white/10 shadow-[0_0_40px_rgba(255,255,255,0.03)] transition-all duration-500 group-hover:border-white/30 group-hover:shadow-[0_0_60px_rgba(255,255,255,0.08)]">
              {imageUrl ? (
                <Image 
                  src={imageUrl} 
                  alt={instructor.name}
                  fill
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 370px"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/20">
                  No Image
                </div>
              )}
              
              {/* Premium Overlay Effects */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-white/5 opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
              
              {/* Reflective Flash on Hover */}
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
              
              {/* Bottom Info Gradient */}
              <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/80 to-transparent opacity-80" />
            </div>

            {/* Accent Border Frame (floating effect) */}
            <div className="absolute -inset-2 border border-white/5 opacity-50 group-hover:opacity-100 group-hover:-inset-3 transition-all duration-500 -z-10 pointer-events-none" />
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
      `}</style>
    </section>
  );
};

export default WorkshopInstructor;
