'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';

interface WorkshopCTAProps {
  onEnroll: () => void;
  title?: string;
  description?: string;
}

const WorkshopCTA = ({ 
  onEnroll, 
  title = "Ready to Build Your First Game?", 
  description = "Join the next cohort and start your journey with AI. Limited seats available — early enrollees get bonus AI tool access." 
}: WorkshopCTAProps) => {
  return (
    <section className="relative z-10 py-16 md:py-24 bg-background">
      {/* Section Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-border/60 to-transparent mb-16 md:mb-24" />
      
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="relative rounded-3xl p-10 md:p-16 text-center overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-1000"
             style={{
               background: 'linear-gradient(135deg, #2d1b69, #7c4dff, #4d7cff, #2d1b69)',
               backgroundSize: '300% 300%',
               animation: 'gradShift 8s ease infinite'
             }}>
          
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-white/5 blur-[60px] -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-blue-500/10 blur-[70px] translate-x-1/3 translate-y-1/3 pointer-events-none" />
          
          <div className="relative z-10 space-y-6 md:space-y-8">
            <h2 className="font-display font-bold text-3xl md:text-5xl lg:text-6xl text-white leading-tight">
              {title.split('<br>').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < title.split('<br>').length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>
            
            <p className="text-base md:text-lg lg:text-xl max-w-lg mx-auto text-[#f5f0ff]/70 leading-relaxed">
              {description}
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <button 
                onClick={onEnroll}
                className="group relative inline-flex items-center gap-2.5 px-8 py-4 font-bold text-lg rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(255,255,255,0.2)]"
                style={{
                  backgroundColor: '#f5f0ff',
                  color: '#2d1b69'
                }}
              >
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                Reserve Your Spot
              </button>
            </div>
            
            <p className="text-xs text-[#f5f0ff]/40 font-medium">
              No payment required to reserve. Cancel anytime before start date.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes gradShift {
          0% { background-position: 0% 50% }
          50% { background-position: 100% 50% }
          100% { background-position: 0% 50% }
        }
        .font-display {
          font-family: 'Syne', sans-serif;
        }
      `}</style>
    </section>
  );
};

export default WorkshopCTA;
