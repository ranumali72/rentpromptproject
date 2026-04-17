import React from 'react';
import { Workshop } from '@/server/payload-types';
import RichText from '@/components/RichText';
import { 
  Rocket, 
  Flame, 
  Star, 
  Users, 
  Award, 
  Code, 
  Folder, 
  Target, 
  Zap, 
  Lightbulb, 
  Brain, 
  CheckCircle, 
  Calendar, 
  GraduationCap, 
  Gem,
  Clock 
} from 'lucide-react';

const IconMap: any = {
  rocket: Rocket,
  fire: Flame,
  star: Star,
  users: Users,
  award: Award,
  code: Code,
  folder: Folder,
  target: Target,
  zap: Zap,
  lightbulb: Lightbulb,
  brain: Brain,
  'check-circle': CheckCircle,
  calendar: Calendar,
  'graduation-cap': GraduationCap,
  diamond: Gem,
  clock: Clock
};

interface WorkshopOverviewProps {
  workshop: Workshop | null;
  overviewTitle?: string;
  description: any;
  duration?: string;
  displayCount?: string | number;
  highlights?: any[];
}

export function WorkshopOverview({ 
  workshop, 
  overviewTitle, 
  description,
  duration = '2 Hours',
  displayCount = '1,200+',
  highlights = []
}: WorkshopOverviewProps) {
  const renderIcon = (iconName: string, colorClass: string) => {
    const IconComponent = IconMap[iconName] || Star;
    return <IconComponent className={`w-5 h-5 ${colorClass}`} />;
  };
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

        {/* Stat 1: Duration (Always shown as primary dynamic stat) */}
        <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-purple-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
          <div className="card-border-beam" />
          <div className="relative z-20 w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all duration-700">
            <Clock className="w-5 h-5" />
          </div>
          <div className="relative z-20">
            <h3 className="text-xl sm:text-2xl font-black text-white mb-1 group-hover:text-purple-400 transition-colors duration-500 truncate">{duration}</h3>
            <p className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500 truncate">Live Session</p>
          </div>
        </div>

        {/* Custom Dynamic Highlights from Backend */}
        {highlights.slice(0, 3).map((item, idx) => {
          const borderColors = ['hover:border-blue-500/50', 'hover:border-green-500/50', 'hover:border-orange-500/50'];
          const iconColors = ['text-blue-400', 'text-green-400', 'text-orange-400'];
          const bgColors = ['bg-blue-500/10', 'bg-green-500/10', 'bg-orange-500/10'];
          const hoverBgColors = ['group-hover:bg-blue-500/20', 'group-hover:bg-green-500/20', 'group-hover:bg-orange-500/20'];
          const textColors = ['group-hover:text-blue-400', 'group-hover:text-green-400', 'group-hover:text-orange-400'];

          return (
            <div key={idx} className={`group relative px-6 py-5 rounded-3xl bg-black border border-white/15 ${borderColors[idx % 3]} transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card`}>
              <div className="card-border-beam" />
              <div className={`relative z-20 w-10 h-10 rounded-xl ${bgColors[idx % 3]} flex items-center justify-center ${iconColors[idx % 3]} group-hover:scale-110 ${hoverBgColors[idx % 3]} transition-all duration-700`}>
                {renderIcon(item.icon, iconColors[idx % 3])}
              </div>
              <div className="relative z-20">
                <h3 className={`text-xl sm:text-2xl font-black text-white mb-1 ${textColors[idx % 3]} transition-colors duration-500 truncate`}>
                  {item.heading}
                </h3>
                <p className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500 truncate">
                  {item.subheading}
                </p>
              </div>
            </div>
          );
        })}

        {/* Fallback if no highlights are provided to fill the grid (showing common ones) */}
        {highlights.length === 0 && (
          <>
            <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-blue-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
              <div className="card-border-beam" />
              <div className="relative z-20 w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-700">
                <Folder className="w-5 h-5" />
              </div>
              <div className="relative z-20">
                <h3 className="text-xl sm:text-2xl font-black text-white mb-1 group-hover:text-blue-400 transition-colors duration-500">Hands-on</h3>
                <p className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">Real Projects</p>
              </div>
            </div>
            <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-green-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
              <div className="card-border-beam" />
              <div className="relative z-20 w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:scale-110 group-hover:bg-green-500/20 transition-all duration-700">
                 <Users className="w-5 h-5" />
              </div>
              <div className="relative z-20">
                <h3 className="text-xl sm:text-2xl font-black text-white mb-1 group-hover:text-green-400 transition-colors duration-500">{displayCount}+</h3>
                <p className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">Community</p>
              </div>
            </div>
            <div className="group relative px-6 py-5 rounded-3xl bg-black border border-white/15 hover:border-orange-500/50 transition-all duration-700 space-y-3 backdrop-blur-sm overflow-hidden unique-card">
              <div className="card-border-beam" />
              <div className="relative z-20 w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all duration-700">
                <Award className="w-5 h-5" />
              </div>
              <div className="relative z-20">
                <h3 className="text-xl sm:text-2xl font-black text-white mb-1 group-hover:text-orange-400 transition-colors duration-500">Certificate</h3>
                <p className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-colors duration-500">On Completion</p>
              </div>
            </div>
          </>
        )}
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
