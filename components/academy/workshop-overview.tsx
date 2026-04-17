import React from 'react';
import { Info } from 'lucide-react';
import { Workshop } from '@/server/payload-types';
import RichText from '@/components/RichText';

interface WorkshopOverviewProps {
  workshop: Workshop | null;
  overviewTitle?: string;
  description: any;
  duration?: string;
  displayCount?: string | number;
}

export function WorkshopOverview({ 
  workshop, 
  overviewTitle, 
  description,
  duration = '2 Hours',
  displayCount = '1,200+'
}: WorkshopOverviewProps) {
  return (
    <section className="relative w-full isolation-auto">
      {/* Background Decorative Glow */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/10 blur-[100px] pointer-events-none rounded-full" />
      
      {/* Centered Heading */}
      <div className="flex flex-col items-center mb-16 md:mb-20">
        <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">Workshop Overview</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start w-full">
        {/* Left Column: Text Content */}
        <div className="relative space-y-8 z-10">
          {overviewTitle && (
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight">
              {overviewTitle}
            </h3>
          )}
          
          <div className="text-base sm:text-lg text-white/80 leading-tight font-medium max-w-xl">
            {typeof description === 'object' && description !== null && 'root' in description ? (
              <RichText content={description} />
            ) : (
              <p>{String(description || 'Comprehensive workshop to advance your skills')}</p>
            )}
          </div>
        </div>

      {/* Right Column: Key Stats Grid */}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-5 z-10">
        {/* Background Glow for Cards */}
        <div className="absolute inset-0 bg-purple-600/5 blur-[80px] pointer-events-none rounded-[2rem]" />

        {/* Stat 1: Duration */}
        <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-purple-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
          <div className="card-border-beam" />
          <div className="relative z-20 w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all duration-700">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" className="opacity-40" />
            </svg>
          </div>
          <div className="relative z-20">
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-purple-400 transition-colors duration-500">{duration}</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">Live Session</p>
          </div>
        </div>

        {/* Stat 2: Practical Projects */}
        <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-blue-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
          <div className="card-border-beam" />
          <div className="relative z-20 w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-700">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              <path d="m14 13 2 2 4-4" className="opacity-100" />
              <path d="M8 13h2" />
              <path d="M8 17h6" />
            </svg>
          </div>
          <div className="relative z-20">
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-blue-400 transition-colors duration-500">Hands-on</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">Real Projects</p>
          </div>
        </div>

        {/* Stat 3: Enrolled */}
        <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-green-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
          <div className="card-border-beam" />
          <div className="relative z-20 w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:scale-110 group-hover:bg-green-500/20 transition-all duration-700">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" className="opacity-50" />
              <path d="M16 3.13a4 4 0 0 1 3 3.87" className="opacity-50" />
            </svg>
          </div>
          <div className="relative z-20">
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-green-400 transition-colors duration-500">{displayCount}+</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">Community</p>
          </div>
        </div>

        {/* Stat 4: Completion */}
        <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-orange-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
          <div className="card-border-beam" />
          <div className="relative z-20 w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all duration-700">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.45.98.95 1.21 1.2.54 2.05 2.03 2.05 3.79" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" className="opacity-40" />
            </svg>
          </div>
          <div className="relative z-20">
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-orange-400 transition-colors duration-500">Certificate</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">On Completion</p>
          </div>
        </div>
      </div>
    </div>

    <style jsx>{`
      .unique-card {
        transform-style: preserve-3d;
        perspective: 1000px;
        transition: transform 0.7s cubic-bezier(0.2, 0, 0, 1), border-color 0.5s ease;
      }

      .unique-card:hover {
        transform: translateY(-8px) rotateX(4deg) rotateY(-2deg);
      }

      .card-border-beam {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(255, 255, 255, 0) 25%,
          rgba(255, 255, 255, 0.2) 50%,
          rgba(255, 255, 255, 0) 75%,
          transparent 100%
        );
        background-size: 200% 100%;
        animation: beam 3s infinite linear;
        opacity: 0;
        transition: opacity 0.5s ease;
        pointer-events: none;
        z-index: 10;
      }

      .unique-card:hover .card-border-beam {
        opacity: 1;
      }

      @keyframes beam {
        from { background-position: 200% 0; }
        to { background-position: -200% 0; }
      }

      .unique-card > .relative {
        transform: translateZ(20px);
        transition: transform 0.7s cubic-bezier(0.2, 0, 0, 1);
      }

      .unique-card:hover > .relative {
        transform: translateZ(40px);
      }
    `}</style>
  </section>
  );
}
