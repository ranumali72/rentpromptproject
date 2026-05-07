'use client';
import React, { useState, useEffect, useRef } from "react";
// import React from 'react';
import { ArrowRight } from 'lucide-react';
import WorkshopQueryModal from "./WorkshopQueryModal";

interface WorkshopCTAProps {
  onEnroll: () => void;
  title?: string;
  description?: string;
}


const WorkshopCTA = ({ 
  onEnroll,     
  title = "Ready to Build Your First Game?", 
  description = "Join the next cohort and start your journey with AI. Limited seats available — early enrollees get bonus AI tool access." ,
}: WorkshopCTAProps) => {

   const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);

  return (
    <section className="relative z-10 bg-background ">
      <div className="  max-w-[1400px] mx-auto px-4 sm:px-6 ">
        <div className="relative rounded-3xl py-8 md:py-10 px-6 md:px-12 text-left sm:text-center overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-1000"
             style={{
               background: 'linear-gradient(135deg, #2d1b69, #7c4dff, #4d7cff, #2d1b69)',
               backgroundSize: '300% 300%',
               animation: 'gradShift 8s ease infinite'
             }}>
          
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-white/5 blur-[60px] -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-blue-500/10 blur-[70px] translate-x-1/3 translate-y-1/3 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-start sm:items-center gap-4 md:gap-5">
            <h2 className="font-display font-black text-[31px] md:text-[43px] lg:text-[50px] text-white tracking-tight leading-tight">
              {title.split('<br>').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < title.split('<br>').length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>
            
            <p className="text-base md:text-lg lg:text-xl max-w-lg sm:mx-auto text-[#f5f0ff]/70 leading-relaxed">
              {description}
            </p>



            
            {/* <div className="flex flex-wrap gap-4 justify-center pt-4">
              <button 
                onClick={onEnroll}
                className="group relative z-30 pointer-events-auto inline-flex items-center gap-2.5 px-8 py-4 font-bold text-lg rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(255,255,255,0.2)]"
                style={{
                  backgroundColor: '#f5f0ff',
                  color: '#2d1b69'
                }}
              >
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                Reserve Your Spot
              </button>
            </div> */}
            <div className="flex flex-wrap gap-4 justify-start sm:justify-center pt-4">
                     <a
                  href="/ai-academy#workshops"
                  // className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all text-sm sm:text-base font-semibold"
                >          
              <button 
                className="group relative z-30 pointer-events-auto inline-flex items-center gap-2.5 px-8 py-4 font-bold text-lg rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(255,255,255,0.2)]"
                style={{
                  backgroundColor: '#f5f0ff',
                  color: '#2d1b69'
                }}
              >
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                Browse Workshops
              </button>
              </a>
            </div>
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
