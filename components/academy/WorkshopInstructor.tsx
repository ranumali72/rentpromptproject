'use client';

import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from "@/components/ui/card";
import { Check, Linkedin, Instagram, Youtube } from "lucide-react";

interface Mentor {
  name: string;
  bio?: string;
  image: any;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
  credentials?: string;
  instructorOverview?: string;
}

interface WorkshopInstructorProps {
  mentors: Mentor[];
  workshopTitle: string;
}

const WorkshopInstructor = ({ mentors, workshopTitle }: WorkshopInstructorProps) => {
  // Ensure mentors is an array
  const mentorList = Array.isArray(mentors) ? mentors : [];

  return (
    <section id="mentor" className="relative z-10 py-12 md:py-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 md:mb-16">
          {/* <p className="text-white/40 text-xs sm:text-sm font-bold uppercase tracking-[0.3em] mb-4">
            MENTORS
          </p> */}
          <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
            Know your <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">mentors</span></h2>
        </div>

        <div className="grid md:grid-cols-2 gap-x-12 lg:gap-x-24 gap-y-16 max-w-5xl mx-auto">
          {mentorList.map((mentor, index) => {
            const imageUrl = mentor.image && typeof mentor.image === 'object' 
              ? (mentor.image as any).url 
              : (typeof mentor.image === 'string' ? mentor.image : null);

            return (
              <div key={index} className="flex flex-col group">
                {/* Image and Socials Row */}
                <div className="flex items-end gap-5 mb-8">
                  {/* Image Container - Premium asymmetric rounding */}
                  <div className="relative w-[240px] sm:w-[320px] lg:w-[280px] aspect-[1/1.1] rounded-[24px] rounded-tr-[100px] overflow-hidden bg-[#1a1a1a] border border-white/5 shadow-2xl">
                    {imageUrl ? (
                      <Image 
                        src={imageUrl} 
                        alt={mentor.name}
                        fill
                        className="object-cover transition-all duration-700 ease-in-out"
                        sizes="(max-width: 768px) 300px, 400px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/10">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Social Links Column - Positioned on the RIGHT side */}
                  <div className="flex flex-col gap-3 pb-2 min-w-[40px]">
                    <a 
                      href={mentor.linkedin || "#"} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
                      title="LinkedIn"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                    <a 
                      href={mentor.instagram || "#"} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
                      title="Instagram"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a 
                      href={mentor.youtube || "#"} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
                      title="YouTube"
                    >
                      <Youtube className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* Name and Bio */}
                <div className="space-y-3 max-w-[400px]">
                  <h3 className="text-[24px] sm:text-[30px] font-bold text-white tracking-tight leading-none">
                    {mentor.name}
                  </h3>
                  {mentor.bio && (
                    <p className="text-white/60 text-sm sm:text-[15px] leading-relaxed font-normal">
                      {mentor.bio}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 8s linear infinite;
        }
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </section>
  );
};

export default WorkshopInstructor;
