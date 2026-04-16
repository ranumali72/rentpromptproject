import React from 'react';
import { Calendar, BookOpen, Users, Trophy, Info } from 'lucide-react';
import { Workshop } from '@/server/payload-types';

interface WorkshopOverviewProps {
  workshop: Workshop | null;
  overviewTitle?: string;
  description: React.ReactNode;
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
    <section className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start w-full isolation-auto">
      {/* Background Decorative Glow */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/10 blur-[100px] pointer-events-none rounded-full" />
      
      {/* Left Column: Text Content */}
      <div className="relative space-y-8 z-10">
        <div className="space-y-4">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground tracking-tight ">
            Workshop Overview
          </h2>
          <div className="w-12 h-1 bg-gradient-to-r from-purple-600 to-transparent rounded-full" />
        </div>
        
        {overviewTitle && (
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight">
            {overviewTitle}
          </h3>
        )}
        
        <div className="text-base sm:text-lg text-white/60 leading-relaxed space-y-4 font-medium max-w-xl">
          {description}
        </div>
      </div>

      {/* Right Column: Key Stats Grid */}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-5 z-10">
        {/* Background Glow for Cards */}
        <div className="absolute inset-0 bg-purple-600/5 blur-[80px] pointer-events-none rounded-[2rem]" />

        {/* Stat 1: Duration */}
        <div className="group p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-purple-500/50 hover:bg-white/[0.06] transition-all duration-500 space-y-5 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all duration-500">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-purple-400 transition-colors">{duration}</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Live Session</p>
          </div>
        </div>

        {/* Stat 2: Practical Projects */}
        <div className="group p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-blue-500/50 hover:bg-white/[0.06] transition-all duration-500 space-y-5 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-500">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-blue-400 transition-colors">Hands-on</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Real Projects</p>
          </div>
        </div>

        {/* Stat 3: Enrolled */}
        <div className="group p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-green-500/50 hover:bg-white/[0.06] transition-all duration-500 space-y-5 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:scale-110 group-hover:bg-green-500/20 transition-all duration-500">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-green-400 transition-colors">{displayCount}+</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Community</p>
          </div>
        </div>

        {/* Stat 4: Completion */}
        <div className="group p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-orange-500/50 hover:bg-white/[0.06] transition-all duration-500 space-y-5 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all duration-500">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-orange-400 transition-colors">Certificate</h3>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">On Completion</p>
          </div>
        </div>
      </div>
    </section>
  );
}
