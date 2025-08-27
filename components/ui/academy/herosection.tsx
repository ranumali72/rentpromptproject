import React from 'react';
import Link from 'next/link';

const HeroSection = () => {
  return (
    <section
      className="w-full min-h-screen px-6 md:px-16 relative bg-background flex items-center"
      style={{
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 pointer-events-none z-0" />
      <div className="relative z-10 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-10 w-full min-h-screen">
          {/* Left: Text */}
          <div className="flex-1 flex flex-col items-start justify-center">
            <div className="w-full max-w-2xl flex flex-col items-start justify-center py-24 md:py-40 gap-4">
              <h1 className="heading-1 mb-2 md:mb-3 text-left text-white">
                Level Up Your Skills. Unlock Your Potential.
              </h1>
              <h2 className="font-semibold mb-4 md:mb-6 animate-fadeIn text-left text-[#AF9CE5]">
                Practical, hands-on learning experiences to help you stay ahead in today’s fast-changing world.
              </h2>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4">
                {/* Filled Button */}
                <a href="#courses">
  <button className="px-6 py-3 rounded-md bg-primary text-white font-semibold hover:bg-primary/90 transition-all duration-300 shadow-md">
    Explore Courses
  </button>
</a>


                {/* Outlined Button */}
                <button
                  className="px-6 py-3 rounded-md border border-secondary text-[#AF9CE5] font-semibold hover:bg-muted-foreground hover:text-black transition-all duration-300"
                >
                  For Business
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
