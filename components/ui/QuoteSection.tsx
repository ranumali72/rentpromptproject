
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
    img: "/img/mark-zuck-quote.png",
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
    img: "/img/sam-altman-quote.png",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        AI is the most powerful technology force of our time. It&apos;s enabling breakthroughs in<br />every industry, from healthcare to transportation to finance.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "/img/jensen-huang-quote.png",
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
    img: "/img/jensen-huang-quote.png",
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
    img: "/img/jensen-huang-quote.png",
    color: "#b39dfa",
    gradient: "linear-gradient(90deg, rgba(40,80,30,0.0) 0%, #5627FF 100%)",
    border: "2px solid #b39dfa",
  },
  {
    text: (
      <>
        Don’t wait for opportunities<br/>prepare for them.
      </>
    ),
    author: "Jensen Huang",
    title: "Founder, NVIDIA",
    img: "/img/jensen-huang-quote.png",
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
    img: "/img/jensen-huang-quote.png",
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
    <div
      className="card-border-enhanced bg-card text-card-foreground"
      style={{
        borderRadius: "1.5rem",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "space-between",
        padding: "0",
        margin: "2rem auto",
        maxWidth: "1200px",
        minHeight: "440px",
        height: "440px",
        position: "relative",
        boxShadow: "var(--shadow-lg)",
        overflow: "hidden",
      }}
    >
      {/* Left: Quote */}
      <div className="flex flex-col justify-center px-14 py-14" style={{ flex: 1.5, height: "100%" }}>
        <div className="heading-1 mb-9" style={{ fontSize: "2.6rem", lineHeight: 1.15, minHeight: "120px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <span className="text-primary" style={{ fontSize: "3.2rem", marginRight: "0.7rem", verticalAlign: "top" }}>“</span>
          {quote.text}
        </div>
        <div className="mt-6">
          <div className="card-title mb-1">{quote.author}</div>
          <div className="card-subtitle text-muted-foreground" style={{ fontSize: "1.05rem" }}>{quote.title}</div>
        </div>
      </div>
      {/* Right: Gradient and Image */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: quote.gradient,
          minHeight: "100%",
          height: "100%",
          position: "relative",
          transition: "background 0.5s cubic-bezier(.4,0,.2,1)",
        }}
      >
        <div
          style={{
            width: 260,
            height: 260,
            borderRadius: "1.2rem",
            background: "rgba(40,30,80,0.10)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 32px 0 #5627FF33",
            position: "relative",
            transition: "border 0.5s cubic-bezier(.4,0,.2,1)",
          }}
        >
          <img
            src={quote.img}
            alt={quote.author}
            style={{
              width: 120,
              height: 120,
              objectFit: "cover",
              borderRadius: "0.7rem",
              filter: "brightness(0.95) grayscale(0.1)",
              border: "2px solid hsl(var(--primary))",
              transition: "border 0.5s cubic-bezier(.4,0,.2,1)",
            }}
          />
          <div
            className="card-title"
            style={{
              position: "absolute",
              top: 12,
              left: 16,
              fontSize: "1.1rem",
              textShadow: "0 2px 8px #18181b",
            }}
          >
            {quote.author}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteSection;
