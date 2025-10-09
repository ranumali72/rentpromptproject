import React from 'react';
import Link from 'next/link';

const HeroSection = () => {
  return (
    <section
      className="w-full min-h-screen relative bg-background flex items-center justify-center pt-32 md:pt-40"
      style={{
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 pointer-events-none z-0" />
      <div className="relative z-10 w-[1400px] max-w-[95%] px-6">
        <div className="flex flex-col md:flex-row items-start justify-start gap-10 w-full">
          <div className="flex-1 flex flex-col items-start justify-center">
            <div className="w-full max-w-2xl flex flex-col items-start justify-center py-12 md:py-20 gap-4">
              <h1 className="heading-1 mb-2 md:mb-3 text-left text-secondary-foreground">
                Level Up Your Skills. Unlock Your Potential.
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6 animate-fadeIn text-left text-white">
                Practical, hands-on learning experiences to help you stay ahead in today's fast-changing world.
              </h2>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4">
                {/* Filled Button */}
                <Link href="#courses">
                  <button className="px-6 py-3 rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all duration-300 shadow-md">
                    Explore Courses
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
