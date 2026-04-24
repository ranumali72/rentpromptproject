import React from 'react';
import Link from 'next/link';
import { Button } from '../ui/button';

const HeroSection = () => {
  return (
    <section
      className="w-full min-h-screen relative  flex items-center justify-center pt-32 md:pt-40"
      style={{
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}

      <div className="absolute inset-0 pointer-events-none z-0" />   
        
      <div className="relative z-10 w-[1400px] max-w-[95%]">
        <div className="flex flex-col md:flex-row items-start justify-start gap-10 w-full">
          <div className="flex-1 flex flex-col items-start justify-center">
            <div className="w-full max-w-2xl flex flex-col items-start justify-center py-12 md:py-20 gap-4">
              <h1 className="heading-1 text-left text-[2rem] md:text-6xl lg:text-7xl text-secondary-foreground">
                Break Barriers. <br/>Become Billionaire.
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6 animate-fadeIn text-left text-white">
                Stop Learning About AI. Start Building with AI
              </h2>

              {/* Content Section */}
              <div className="w-full max-w-2xl mb-6 md:mb-8">
                <p className="text-base md:text-lg text-gray-300 leading-relaxed text-left">
                  RentPrompts Academy is designed for creators, professionals, and beginners who want to move beyond theory and actually build with AI. Whether you want to learn AI free, master tools, or enroll in the best AI online courses, our academy helps you turn knowledge into real-world impact.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-row items-center justify-center gap-4">                
                <Link prefetch={true} href="#courses">
                  <Button
                      variant="gradient" size="lg"
                        className=" transition-all duration-200 ease-in-out transform hover:-translate-y-1"
                      >
                        Explore Courses
                      </Button>
                </Link> 
                {/* <Link href={"#business"}>
                      <Button
                      variant="outline"
                      size="lg"
                        className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
                      >
                        For Business
                        <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                      </Button>
                  </Link> */}
              </div>
            </div>
          </div>
        </div>
          
      </div>
    </section>
  );
};

export default HeroSection;
