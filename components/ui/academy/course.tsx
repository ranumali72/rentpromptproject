
import React from "react";

const CourseSection = () => (
  <section id="courses">
  <section className="w-full bg-transparent text-foreground pb-12">
    <div className="max-w-[1400px] mx-auto px-8">
      <div className="subheading-large mt-16 mb-2 tracking-wide uppercase">FIND YOUR NEXT BIG STEP</div>
      <h1 className="heading-1 mb-0">Your Learning, Your Way</h1>
      <div className="mt-10 mb-2">
        <div className="heading-3">Courses</div>
        <div className="subheading mt-1">Deep-dive AI programs to master advanced skills and real projects.</div>
      </div>
      {/* First Course Card */}
      <div
        className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-end min-h-[420px] relative overflow-hidden mt-10"
      >
        <img
          src="/img/ai-fellowship-banner.png"
          alt="AI Generalist Fellowship"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 1,
            borderRadius: "1.25rem",
            filter: "brightness(0.7) grayscale(0.1)",
          }}
        />
        <div className="relative z-10 flex flex-col justify-end items-start p-10 w-[60%]">
          <h2 className="card-title text-3xl md:text-4xl mb-0">AI Generalist Fellowship</h2>
          <div className="card-subtitle text-lg my-5">Master the Fundamentals and Advanced Concepts of AI Through a Hybrid Learning Experience</div>
          <div className="flex gap-10 mb-6">
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="duration">⏱️</span> 6 Months</div>
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="mode">💻</span> Hybrid Mode</div>
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="countries">🌎</span> 8+ Countries</div>
          </div>
        </div>
        <div className="relative z-10 flex flex-col items-end justify-end w-[40%] pr-10 pb-10">
          <div className="flex items-center gap-2 mb-3">
            <img src="/img/mentor1.png" alt="Mentor 1" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
            <img src="/img/mentor2.png" alt="Mentor 2" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
            <img src="/img/mentor3.png" alt="Mentor 3" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
            <span className="bg-primary text-background font-bold rounded-full px-3 py-1 text-base -ml-2">+2</span>
            <span className="text-muted-foreground text-base ml-2">Multiple mentors from<br />Google, Adobe & more</span>
          </div>
          <a
            href="#"
            className="inline-block bg-primary text-primary-foreground font-bold rounded-xl px-8 py-3 text-lg shadow-md mt-2 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Start Learning Today
          </a>
        </div>
      </div>

      {/* Second Course Card */}
      <div
        className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-end min-h-[420px] relative overflow-hidden mt-10"
      >
        <img
          src="/img/ai-product-banner.png"
          alt="AI Product Builder Fellowship"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 1,
            borderRadius: "1.25rem",
            filter: "brightness(0.7) grayscale(0.1)",
          }}
        />
        <div className="relative z-10 flex flex-col justify-end items-start p-10 w-[60%]">
          <h2 className="card-title text-3xl md:text-4xl mb-0">AI Product Builder Fellowship</h2>
          <div className="card-subtitle text-lg my-5">Build and launch real-world AI products with hands-on mentorship and project-based learning.</div>
          <div className="flex gap-10 mb-6">
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="duration">⏱️</span> 4 Months</div>
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="mode">💻</span> Hybrid Mode</div>
            <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="countries">🌎</span> 5+ Countries</div>
          </div>
        </div>
        <div className="relative z-10 flex flex-col items-end justify-end w-[40%] pr-10 pb-10">
          <div className="flex items-center gap-2 mb-3">
            <img src="/img/mentor1.png" alt="Mentor 1" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
            <img src="/img/mentor2.png" alt="Mentor 2" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
            <img src="/img/mentor3.png" alt="Mentor 3" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
            <span className="bg-primary text-background font-bold rounded-full px-3 py-1 text-base -ml-2">+2</span>
            <span className="text-muted-foreground text-base ml-2">Multiple mentors from<br />Google, Adobe & more</span>
          </div>
          <a
            href="#"
            className="inline-block bg-primary text-primary-foreground font-bold rounded-xl px-8 py-3 text-lg shadow-md mt-2 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Start Learning Today
          </a>
        </div>
      </div>
    </div>
  </section>
  </section>
);

export default CourseSection;
