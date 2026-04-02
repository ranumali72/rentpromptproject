import React from "react";

const capabilities = [
  {
    id: "01",
    title: "Community",
    desc: "Prompt battles, remix challenges, and a live leaderboard of the world's best AI creators. Compete on the merit of your work. Earn Joules for winning. Build your reputation in public. The best ideas rise. The sharpest creators get paid. Your name is your brand here.",
    tags: ["Battles", "Remixes", "Leaderboard"],
    cta: "Explore Community →",
  },
  {
    id: "02",
    title: "Generate",
    desc: "Access GPT-4o, Claude, Gemini, Flux, Sora, Wan2.2 and more from a single interface. Compare outputs side by side. Switch models mid-experiment. Pay only for what you run — in Joules, starting at fractions of a cent. No minimums, no monthly commitment, zero waste.",
    tags: ["Text", "Image", "Video", "Audio"],
    cta: "Start Generating →",
  },
  {
    id: "03",
    title: "Marketplace",
    desc: "Browse 1,847+ prompts, AI apps, agents, workflows, and datasets. Find what you need in seconds. Or list your own — agentic listing writes your page automatically — and earn Joules every time someone runs it. Live in under 2 minutes. Free to list. Forever.",
    tags: ["Prompts", "AI Apps", "Agents"],
    cta: "Visit Marketplace →",
  },
  {
    id: "04",
    title: "AI Games",
    desc: "Play, build and monetize AI-powered games. Compete in challenges and earn rewards.",
    tags: ["Challenges", "Leaderboards", "Rewards"],
    cta: "Play Games →",
  },
  {
    id: "05",
    title: "Academy",
    desc: "Free and premium AI courses, live instructor-led workshops, and cohort programs designed to take you from zero to job-ready or product-ready. Complete any module, earn Joules — spend them on the exact models you just learned about, on the same platform, the same day. Your education pays for your experimentation.",
    tags: ["Courses", "Workshops", "Cohorts"],
    cta: "Start Learning →",
  },
  {
    id: "06",
    title: "AI Studio",
    desc: "The Studio is where creators become builders and builders become product owners. Wrap your best prompts and agents into full AI apps with the no-code builder. Collaborate with 1,170+ verified builders on enterprise bounties that pay real money. Publish instantly to the marketplace and start earning from the very first use — before you close the tab. No infrastructure to manage. No Stripe to configure. No pitch deck. Just ship.",
    tags: ["No-code", "Agents", "Deploy", "API"],
    cta: "Open Studio →",
    full: true, // special layout
  },
];

export default function CapabilitiesGrid() {
  return (
    <section className="w-full text-white px-6 md:px-16 py-20">
      
      {/* HEADER */}
      <div className="grid md:grid-cols-2 gap-10 max-w-6xl">
        <div>
          <p className="text-xs tracking-widest text-secondary-foreground uppercase mb-4">
            — Six Capabilities
          </p>

          <h2 className="text-3xl md:text-5xl font-bold leading-tight">
            One account that{" "}
            <span className="text-primary">replaces</span> every tool you're
            currently paying for separately.
          </h2>
        </div>

        <p className="text-gray-400 max-w-lg">
          A unified platform for learning, creating, building, selling and collaborating — all in one place.
        </p>
      </div>

      {/* GRID */}
      <div className="mt-16 card-border bg-card rounded-2xl overflow-hidden">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          
          {capabilities.map((item, index) => {
            const isLastColumn = (index + 1) % 3 === 0;
            const isLastRow = index >= 3;

            return (
              <div
                key={item.id}
                className={`
                  relative p-8 bg-[#070b14] border-gray-800
                  ${!isLastColumn ? "lg:border-r" : ""}
                  ${!isLastRow ? "border-b" : ""}
                  transition duration-300
                `}
              >
                {/* NUMBER */}
                <span className="absolute top-6 right-6 text-6xl font-bold text-white/5">
                  {item.id}
                </span>

                {/* TITLE */}
                <h3 className="text-lg text-primary font-semibold mb-3">
                  {item.title}
                </h3>

                {/* DESC */}
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  {item.desc}
                </p>

                {/* TAGS */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {item.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-full border border-gray-700 text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <button className="text-secondary-foreground text-sm font-medium hover:underline">
                  {item.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}