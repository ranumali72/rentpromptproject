
"use client";
import React, { useEffect, useState } from "react";


const quotes = [
  {
    text: (
      <>
        Learning is the best<br />investment you can make.
      </>
    ),
    author: "Mark Zuckerberg",
    title: "Founder, Meta",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%202-73c62c947720.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,30,80,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        AI is like fire. It can cook your food, or it can<br />burn down your house.
      </>
    ),
    author: "Sam Altman",
    title: "Founder, OpenAI",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%201-3e73f4b15b9e.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: "AI is the most powerful technology force of our time. It's enabling breakthroughs in every industry, from healthcare to transportation to finance.",
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/3-1f8aeeef22a5.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        Skills open doors.<br />Mastery opens every door.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/3-1f8aeeef22a5.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        Success is built on continuous learning.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/3-1f8aeeef22a5.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        Don't wait for opportunities<br/>prepare for them.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/3-1f8aeeef22a5.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
       Small daily improvements lead to big changes.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/3-1f8aeeef22a5.webp",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
];

const QuoteSection = () => {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const quote = quotes[current];

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 my-8">
      <div className="card-border-enhanced bg-card text-card-foreground rounded-3xl flex flex-col md:flex-row items-stretch justify-between p-0 mx-auto max-w-[1200px] min-h-[300px] md:min-h-[440px] md:h-[440px] relative shadow-lg overflow-hidden">
      {/* Left: Quote */}
      <div className="flex flex-col justify-center px-6 py-8 md:px-14 md:py-14 flex-1 md:flex-[1.5]">
        <div className="heading-1 mb-6 md:mb-9 text-xl md:text-4xl lg:text-[2.6rem] leading-tight md:leading-[1.15] min-h-[80px] md:min-h-[120px] flex flex-col justify-center">
          <p className="relative">
            <span className="text-primary text-3xl md:text-5xl lg:text-[3.2rem] mr-1 md:mr-2">"</span>
            {quote.text}
            <span className="text-primary text-3xl md:text-5xl lg:text-[3.2rem] ml-1 md:ml-2">"</span>
          </p>
        </div>
        <div className="mt-4 md:mt-6">
          <div className="card-title mb-1 text-lg md:text-xl">{quote.author}</div>
          <div className="card-subtitle text-muted-foreground text-sm md:text-base lg:text-[1.05rem]">{quote.title}</div>
        </div>
      </div>
      
      {/* Right: Gradient and Image */}
      <div 
        className="flex-1 flex items-center justify-center relative transition-all duration-500 ease-out min-h-[200px] md:min-h-full"
        style={{ background: quote.gradient }}
      >
        <div className="w-48 h-48 md:w-[260px] md:h-[260px] rounded-2xl bg-black/10 flex items-center justify-center shadow-[0_2px_32px_0_rgba(86,39,255,0.2)] relative transition-all duration-500 ease-out">
          <img
            src={quote.img}
            alt={quote.author}
            className="w-20 h-20 md:w-[120px] md:h-[120px] object-cover rounded-xl border-2 border-primary transition-all duration-500 ease-out"
            style={{ filter: "brightness(0.95) grayscale(0.1)" }}
          />
          <div className="card-title absolute top-3 left-4 text-sm md:text-lg shadow-[0_2px_8px_rgba(24,24,27,1)]">
            {quote.author}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default QuoteSection;
