"use client";

import React from "react";
import Image from "next/image";
const NewsletterSection = () => (
  <section id="newsletter" className="w-full bg-transparent text-foreground pb-12">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
      <div
        className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex flex-col md:flex-row items-stretch min-h-[340px] relative overflow-hidden mt-10 shadow-lg"
      >
        {/* Left: Text and Form */}
        <div className="flex-1 flex flex-col justify-center p-6 sm:p-8 md:p-10 z-10">
          <h2 className="card-title text-2xl sm:text-3xl md:text-4xl mb-4 md:mb-5 leading-snug">
           Stay Ahead of the Curve
          </h2>
          <div className="card-subtitle text-base sm:text-lg mb-6 md:mb-8 leading-relaxed">
            Get weekly tips, resources, and insights from experts to keep your skills sharp and your opportunities growing.
          </div>
          
          <form className="flex flex-col sm:flex-row max-w-[420px] w-full gap-3 sm:gap-0">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 sm:px-5 py-3 rounded-full sm:rounded-l-full sm:rounded-r-none text-sm sm:text-base outline-none bg-background text-foreground font-sans shadow-sm border-2 border-border sm:border-r-0"
              required
            />
            
            <button
              type="submit"
              className="bg-primary text-primary-foreground font-bold text-sm sm:text-base px-6 sm:px-8 py-3 rounded-full sm:rounded-r-full sm:rounded-l-none shadow-md border-2 border-border sm:border-l-0 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Subscribe
            </button>
          </form>
        </div>
        {/* Right: Image - Hidden on mobile */}
        <div className="hidden md:flex flex-1 items-center justify-center relative min-w-0">
          <div className="w-full max-w-[400px] h-auto relative rounded-2xl z-0" style={{ filter: "brightness(0.95) drop-shadow(0 0 32px #5627FF)" }}>
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/newsletter-cube.png`}
    alt="Newsletter Cube"
    className="object-cover rounded-2xl"
    fill
    onError={(e) => { 
      (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
    }}
  />
</div>
        </div>
      </div>
    </div>
  </section>
);

export default NewsletterSection;
