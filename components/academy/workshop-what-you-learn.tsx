'use client';

import React from 'react';
import {
  Rocket, Zap, Target, Brain, Lightbulb, Wrench, Package,
  Globe, Code, Palette, BarChart, Link, Trophy, CheckCircle, GraduationCap, Star
} from 'lucide-react';

interface LearnCard {
  icon?: string;
  title?: string;
  point?: string;
}

interface WorkshopWhatYouLearnProps {
  items: LearnCard[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  rocket: Rocket,
  zap: Zap,
  target: Target,
  brain: Brain,
  lightbulb: Lightbulb,
  wrench: Wrench,
  package: Package,
  globe: Globe,
  code: Code,
  palette: Palette,
  'bar-chart': BarChart,
  link: Link,
  trophy: Trophy,
  'check-circle': CheckCircle,
  'graduation-cap': GraduationCap,
};

const CARD_COLORS = [
  { iconBg: 'bg-purple-500/10', iconText: 'text-purple-400', iconHover: 'group-hover:bg-purple-500/20' },
  { iconBg: 'bg-blue-500/10',   iconText: 'text-blue-400',   iconHover: 'group-hover:bg-blue-500/20' },
  { iconBg: 'bg-green-500/10',  iconText: 'text-green-400',  iconHover: 'group-hover:bg-green-500/20' },
  { iconBg: 'bg-orange-500/10', iconText: 'text-orange-400', iconHover: 'group-hover:bg-orange-500/20' },
  { iconBg: 'bg-pink-500/10',   iconText: 'text-pink-400',   iconHover: 'group-hover:bg-pink-500/20' },
  { iconBg: 'bg-cyan-500/10',   iconText: 'text-cyan-400',   iconHover: 'group-hover:bg-cyan-500/20' },
];

export function WorkshopWhatYouLearn({ items }: WorkshopWhatYouLearnProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="relative w-full space-y-10">
      <div className="flex flex-col items-center mb-16 md:mb-20">
        <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">What You&apos;ll Learn</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, index) => {
          const color = CARD_COLORS[index % CARD_COLORS.length];
          const num = String(index + 1).padStart(2, '0');
          const IconComp = item.icon ? (ICON_MAP[item.icon] ?? Star) : Star;

          return (
            <div
              key={index}
              className="group relative p-8 rounded-2xl bg-black border border-white/15 hover:border-white/30 transition-all duration-500 ease-out space-y-4 backdrop-blur-sm overflow-hidden learning-card vertical-float"
              style={{ animationDelay: `${index * 0.2}s` } as React.CSSProperties}
            >
              {/* Unique Glow Trace Effect */}
              <div className="glow-trace" />
              
              {/* Radial Shine Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

              {/* Icon */}
              <div className={`relative z-10 w-11 h-11 rounded-xl ${color.iconBg} ${color.iconText} flex items-center justify-center transition-all duration-500 learning-icon-container`}>
                <IconComp className="w-5 h-5 transition-transform duration-500 group-hover:scale-110" />
              </div>

              {/* Content */}
              <div className="relative z-10 space-y-2">
                {item.title && (
                  <h3 className="text-xl font-black text-white leading-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all duration-500">
                    {item.title}
                  </h3>
                )}

                {item.point && (
                  <p className="text-sm text-white/50 leading-relaxed font-medium group-hover:text-white/70 transition-colors duration-500">
                    {item.point}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .learning-card {
          position: relative;
          z-index: 1;
        }

        .glow-trace {
          position: absolute;
          inset: 0;
          padding: 1px;
          background: conic-gradient(from var(--angle), transparent 70%, #FFFFFF, transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.5s ease;
          pointer-events: none;
        }

        .learning-card:hover .glow-trace {
          opacity: 0.6;
          animation: rotate-gradient 3s linear infinite;
        }

        @property --angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }

        @keyframes rotate-gradient {
          to { --angle: 360deg; }
        }

        .learning-icon-container {
          box-shadow: 0 0 0 rgba(255, 255, 255, 0);
        }

        .learning-card:hover .learning-icon-container {
          animation: icon-float 3s ease-in-out infinite, icon-glow 2s ease-in-out infinite alternate;
        }

        @keyframes icon-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes icon-glow {
          from { box-shadow: 0 0 10px rgba(255, 255, 255, 0); }
          to { box-shadow: 0 0 20px rgba(255, 255, 255, 0.1); }
        }

        .vertical-float {
          animation: float-y 4s ease-in-out infinite;
        }

        .vertical-float:hover {
          animation-play-state: paused;
        }

        @keyframes float-y {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </section>
  );
}
