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
  sectionBadge?: string;
  sectionHeading?: string;
  sectionSubheading?: string;
}

const WorkshopInstructor = ({
  mentors,
  workshopTitle,
  sectionBadge = 'EXPERT-LED LEARNING',
  sectionHeading = 'Learn from AI Leaders, Not Influencers',
  sectionSubheading = "Not just teachers. Practitioners who've shipped real AI products.",
}: WorkshopInstructorProps) => {
  const [isMobile, setIsMobile] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 1024); // Mobile & Tablet
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Ensure mentors is an array
  const mentorList = Array.isArray(mentors) ? mentors : [];

  // Marquee only when there are enough mentors to scroll through
  // Mobile/tablet: scroll if 2+ mentors. Desktop: scroll if 3+ mentors.
  const useMarquee = (isMobile && mentorList.length > 1) || mentorList.length > 2;
  // Duplicate for seamless looping only when there are enough cards (≥ 3)
  const displayMentors = useMarquee && mentorList.length >= 3
    ? [...mentorList, ...mentorList]
    : mentorList;

  return (
    <section id="mentor" className=" w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mb-12 md:mb-16 ">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            {sectionBadge}
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            {sectionHeading}
          </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">
            {sectionSubheading}
          </p>
        </div>


        <div
          className="relative w-full overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {useMarquee ? (
            <div className="flex w-max animate-marquee" style={{ animationPlayState: isPaused ? 'paused' : 'running' }}>
              {displayMentors.map((mentor, index) => (
                <MentorCard key={`${mentor.name}-${index}`} mentor={mentor} isMarquee={true} />
              ))}
            </div>
          ) : (
            <div className="flex justify-center gap-12 lg:gap-24 max-w-5xl mx-auto px-4">
              {mentorList.map((mentor, index) => (
                <MentorCard key={index} mentor={mentor} isMarquee={false} />
              ))}
            </div>
          )}
        </div>
      </div>
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
      `}</style>
    </section>
  );
};

const MentorCard = ({ mentor, isMarquee }: { mentor: Mentor, isMarquee: boolean }) => {
  const imageUrl = mentor.image && typeof mentor.image === 'object'
    ? (mentor.image as any).url
    : (typeof mentor.image === 'string' ? mentor.image : null);

  return (
    <div className={`flex flex-col group ${isMarquee ? 'mx-6 sm:mx-10 w-[280px] sm:w-[350px]' : 'w-full max-w-[400px]'}`}>
      {/* Image and Socials Row */}
      <div className="flex items-end gap-5 mb-8">
        {/* Image Container - Premium asymmetric rounding */}
        <div className="relative flex-shrink-0 w-[240px] sm:w-[280px] aspect-[1/1.1] rounded-[24px] rounded-tr-[100px] overflow-hidden bg-[#1a1a1a] border border-white/5 shadow-2xl">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={mentor.name}
              fill
              className="object-cover transition-all duration-700 ease-in-out group-hover:scale-110"
              sizes="(max-width: 768px) 300px, 400px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/10">
              No Image
            </div>
          )}
        </div>

        {/* Social Links Column */}
        <div className="flex flex-col gap-3 pb-2 min-w-[40px]">
          {mentor.linkedin && (
            <a
              href={mentor.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
              title="LinkedIn"
            >
              <Linkedin className="w-5 h-5" />
            </a>
          )}
          {mentor.instagram && (
            <a
              href={mentor.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
              title="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
          )}
          {mentor.youtube && (
            <a
              href={mentor.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg bg-[#333333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
              title="YouTube"
            >
              <Youtube className="w-5 h-5" />
            </a>
          )}
        </div>
      </div>

      {/* Name and Bio */}
      <div className="space-y-3">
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
};

export default WorkshopInstructor;
