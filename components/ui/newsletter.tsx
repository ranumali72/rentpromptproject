
import React from "react";

const NewsletterSection = () => (
  <section className="w-full bg-transparent text-foreground pb-12">
    <div className="max-w-[1400px] mx-auto px-8">
      <div
        className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-stretch min-h-[340px] relative overflow-hidden mt-10 shadow-lg"
      >
        {/* Left: Text and Form */}
        <div className="flex-1.2 flex flex-col justify-center p-10 z-10">
          <h2 className="card-title text-3xl md:text-4xl mb-5 leading-snug">
            Join thousands already learning smarter with<br />Our Outskill Newsletter
          </h2>
          <div className="card-subtitle text-lg mb-8 leading-relaxed">
            Subscribe to Outskill with AI and get practical insights, industry trends,<br />
            and hands-on tools that make learning a habit--not a hassle.
          </div>
          <form className="flex max-w-[420px] w-full">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-5 py-3 rounded-l-full text-base outline-none bg-background text-foreground font-sans shadow-sm border-2 border-border border-r-0"
              required
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground font-bold text-base px-8 py-3 rounded-r-full shadow-md border-2 border-border border-l-0 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Subscribe
            </button>
          </form>
        </div>
        {/* Right: Image */}
        <div className="flex-1 flex items-center justify-center relative min-w-0">
          <img
            src="/img/newsletter-cube.png"
            alt="Newsletter Cube"
            className="w-full max-w-[400px] h-auto rounded-2xl object-cover z-0"
            style={{ filter: "brightness(0.95) drop-shadow(0 0 32px #5627FF)" }}
          />
        </div>
      </div>
    </div>
  </section>
);

export default NewsletterSection;
