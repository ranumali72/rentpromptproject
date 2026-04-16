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
      <div className="space-y-4">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground tracking-tight">
          What You&apos;ll Learn
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-green-500 to-transparent rounded-full" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, index) => {
          const color = CARD_COLORS[index % CARD_COLORS.length];
          const num = String(index + 1).padStart(2, '0');
          const IconComp = item.icon ? (ICON_MAP[item.icon] ?? Star) : Star;

          return (
            <div
              key={index}
              className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.06] hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/40 transition-all duration-300 ease-out space-y-3 backdrop-blur-sm overflow-hidden"
            >

              {/* Icon */}
              <div className={`w-9 h-9 rounded-xl ${color.iconBg} ${color.iconText} ${color.iconHover} flex items-center justify-center transition-all duration-300`}>
                <IconComp className="w-4 h-4" />
              </div>

              {/* Title */}
              {item.title && (
                <h3 className="text-xl font-black text-white leading-tight">
                  {item.title}
                </h3>
              )}

              {/* Description */}
              {item.point && (
                <p className="text-sm text-white/55 leading-relaxed font-medium">
                  {item.point}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
