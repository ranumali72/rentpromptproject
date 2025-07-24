import React from 'react';

const HeroSection = () => {
  return (
    <section
      className="w-full min-h-[70vh] px-6 md:px-16 py-12 gap-10 relative bg-background"
      style={{
        //backgroundImage: 'url(/1.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-black/60 pointer-events-none z-0" />
      <div className="relative z-10 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-10 w-full">
          {/* Left: Text Content */}
          <div className="flex-1 flex flex-col items-start justify-center">
            <div className="w-full max-w-2xl flex flex-col items-start justify-center pt-20 pb-10 md:pt-40 md:pb-20 gap-2 md:gap-3">
              <h1 className="heading-1 mb-2 md:mb-3 text-left" style={{ color: '#AF9CE5' }}>Where RARE minds shape the future of AI</h1>
              <h2 className="font-semibold mb-1 md:mb-2 animate-fadeIn text-left" style={{ color: '#AF9CE5' }}>Learn and Earn with Generative AI….</h2>
              <ul className="mb-0 md:mb-2 pl-5 list-disc text-base md:text-lg text-muted-foreground text-left">
                <li style={{ color: '#a7a1b6' }}>Responsible, Affordable, Relevant, Easy learning, monetizing and building careers</li>
              </ul>
            </div>
            <div className="w-full h-8 md:h-14" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
