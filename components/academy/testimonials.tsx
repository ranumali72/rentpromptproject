"use client";

import React from "react";

const testimonials = [
  {
    name: "DIPTI PAWAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `RentPrompts provided me with hands-on experience in AI, enhancing my skills in prompt engineering and AI research. The supportive team and real-world projects helped me grow in problem-solving and teamwork. This internship boosted my confidence and prepared me for future opportunities in AI. I highly recommend it to anyone passionate about AI and technology!`,
  },
  {
    name: "KRATIKA YADAV",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-kratika.png`,
    text: `RentPrompts provided the perfect platform to explore, innovate, and master generative AI in a real-world setting. The mentorship and hands-on projects enhanced my skills in prompt engineering, AI-driven applications, and problem-solving. The supportive environment helped me grow both technically and creatively. I highly recommend this internship to anyone passionate about AI and innovation!`,
  },
  {
    name: "PRIYA PATIDAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-priya.png`,
    text: `RentPrompts has empowered me with cutting-edge AI skills, paving the way for my future in AI innovation! The hands-on experience in prompt engineering, research, and AI content optimization expanded my technical expertise. Collaborating with industry experts in a dynamic environment strengthened my problem-solving and research capabilities. I highly recommend this internship to anyone eager to dive into AI and innovation!`,
  },
  {
    name: "PURVI CHELAWAT",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-purvi.png`,
    text: `RentPrompts provided an incredible learning journey, blending creativity, problem-solving, and hands-on AI experience. Working on real-world projects like the Email Generator RAP and Stanza Studio sharpened my skills in prompt engineering and AI research. The supportive mentorship and innovative environment boosted my confidence and career growth. I highly recommend this internship to anyone eager to explore AI-driven solutions!`,
  },
  {
    name: "AYUSHI GURJAR",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-ayushi.png`,
    text: `RentPrompts has been an enriching journey where I gained hands-on experience with NestJS, Payload CMS, and AI model integration. The supportive and collaborative culture empowered my leadership and technical skills. Real-world challenges enhanced my problem-solving abilities and career growth. I felt truly valued as part of the team. "a RARE space where ideas ignite — RentPrompts fuels innovation and growth."`,
  },
  {
    name: "SHRAJIK PATIL",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-shrajik.png`,
    text: `I joined RentPrompts in May 2024 to explore AI-driven solutions and cutting-edge prompt engineering. The opportunity to work with LangChain and contribute to impactful projects in a supportive environment was truly exciting. Collaborating with talented individuals helped me grow both technically and professionally. RentPrompts has been a game-changer in my AI journey!`,
  },
  {
    name: "Alex G",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `I’ve taken plenty of courses, but this one gave me actionable skills I use every day.`,
  },
  {
    name: "Priya S",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `The real-life examples made the lessons click instantly.`,
  },
  {
    name: "Chris M",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/testimonial-dipti.png`,
    text: `I landed a new job just weeks after finishing the course.`,
  },
];

const TestimonialsSection = () => (
  <section className="w-full bg-transparent py-16 pb-12">
    {/* Top Heading Area */}
    <div className="max-w-[1400px] mx-auto px-6">
      <div className="subheading-large mb-2 tracking-wide uppercase">HEAR IT FROM THEM</div>
      <div className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-4 mb-10">
        <h2 className="heading-2 text-secondary-foreground">Ambitious people</h2>
        <span className="rounded-full bg-primary shadow-[0_0_32px_8px_rgba(182,227,107,0.27)] w-8 h-8 flex items-center justify-center text-xl">💚</span>
        <h2 className="heading-2 text-secondary-foreground">Academy</h2>
      </div>
    
      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {testimonials.map((t) => (
          <div key={t.name} className="border border-border/80 hover:border-border bg-card text-card-foreground rounded-xl p-6 flex flex-col gap-4 shadow-md min-h-[120px] transition-all duration-300">
            <div className="flex items-center gap-3 mb-2">
              <img src={t.img} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary bg-card" />
              <span className="text-lg font-bold text-secondary-foreground uppercase tracking-wide">{t.name}</span>
            </div>
            <div className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">
              <span className="text-2xl text-primary font-bold mr-2 align-top">"</span>
              {t.text}
              <span className="text-2xl text-primary font-bold ml-1 align-bottom">"</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
