import React from 'react';

const HeroSection = () => {
  return (
    <section
      className="w-full min-h-screen px-6 md:px-16 relative bg-background flex items-center"
      style={{
        //backgroundImage: 'url(/1.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-black/60 pointer-events-none z-0" />
      <div className="relative z-10 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-10 w-full min-h-screen">
          {/* Left: Text Content */}
          <div className="flex-1 flex flex-col items-start justify-center">
            <div className="w-full max-w-2xl flex flex-col items-start justify-center py-24 md:py-40 gap-2 md:gap-3">
              <h1 className="heading-1 mb-2 md:mb-3 text-left" style={{ color: 'white' }}>Level Up Your Skills. Unlock Your Potential.</h1>
              <h2 className="font-semibold mb-1 md:mb-2 animate-fadeIn text-left" style={{ color: '#AF9CE5' }}>Practical, hands-on learning experiences to help you stay ahead in today’s fast-changing world.</h2>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
