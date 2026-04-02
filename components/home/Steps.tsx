import React from "react";

const steps = [
  {
    id: "01",
    title: "Sign up in 30 seconds",
    desc: "No credit card. No commitments. Create your free account and receive starter credits instantly.",
    highlight: "→ 30 seconds, no card needed",
  },
  {
    id: "02",
    title: "Load up in your currency",
    desc: "Buy credits via UPI or card. No forex friction. No failed transactions. Works globally.",
    highlight: "→ INR via UPI · USD via card",
  },
  {
    id: "03",
    title: "Create, learn, or ship something",
    desc: "Run models. Compare outputs. Build workflows. Launch prompts or apps—all in one place.",
    highlight: "→ Everything in one place",
  },
  {
    id: "04",
    title: "Earn. Cash out. Repeat.",
    desc: "Earn every time your assets are used. Withdraw anytime with zero commission.",
    highlight: "→ 0% commission. Always.",
  },
];

export default function FourStepsSection() {
  return (
    <section className="w-full text-white px-6 md:px-16 py-20">
      
      {/* HEADER */}
      <div className="max-w-4xl">
        <p className="text-xs tracking-widest text-secondary-foreground uppercase mb-4">
          — Four steps
        </p>

        <h2 className="text-3xl md:text-5xl font-bold leading-tight">
          Zero to <span className="text-primary">your first Joule earned</span> —
          <br className="hidden md:block" />
          faster than you think.
        </h2>

        <p className="text-gray-400 mt-6 max-w-2xl">
          No onboarding maze. No credit card required to start. Thousands of builders are already inside — here's exactly how you go from signup to earning.
        </p>
      </div>

      {/* STEPS GRID */}
      <div className="mt-16 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`relative p-8 bg-card card-border border-gray-800 
              ${index !== steps.length - 1 ? "lg:border-r" : ""}
              ${index < steps.length - 1 ? "border-b lg:border-b-0" : ""}
              transition duration-300`}
            >
              
              {/* BIG NUMBER */}
              <span className="absolute top-6 right-6 text-6xl font-bold text-white/5">
                {step.id}
              </span>

              {/* CONTENT */}
              <h3 className="text-lg font-semibold mb-3">
                {step.title}
              </h3>

              <p className="text-gray-400 text-sm leading-relaxed">
                {step.desc}
              </p>

              <p className="text-secondary-foreground mt-4 text-sm font-medium">
                {step.highlight}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}