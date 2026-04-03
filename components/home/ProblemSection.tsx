"use client"
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";

const cards = [
  {
    icon: "🛰️",
    title: "Subscription overload is silently bleeding you",
    desc: "Many tools, many bills, many logins — and you still can't do everything you need in one session. You're not buying outcomes. You're spending more time in managing not building and earning.",
    tag: "Average creator maintains 5+ paid subscriptions",
  },
  {
    icon: "🗂️",
    title: "You build everywhere. You own nothing.",
    desc: "Prompts in Notion. Workflows in Make. Assets in Canva. Outputs scattered across four different places. There's no single home for your AI work — no way to monetize it. ",
    tag: "Scattered creation never compounds into income",
  },
  {
    icon: "📉",
    title: "You pay for everything. You actually use very little.",
    desc: "New models ship every other week. You barely explored the one from last month before the next generation launched. You're billed for full access you'll never fully take. Wasted budget, every single month.",
    tag: "Most users utilize less than 30% of what they pay for",
  },
  {
    icon: "🏆",
    title: "Your best creation makes everyone money except you.",
    desc: "You cracked a prompt that produces stunning results every time. You built a workflow that saves 10 hours a week. It sits in a folder. Your best creations are being given away for free.",
    tag: "Skills and creations never become income",
  },
];


export default function ProblemSection() {
  return (
    <section className="w-full bg-gradient-to-b from-black via-[#050816] to-black text-white px-6 md:px-16 py-20">
      <div className="max-w-7xl mx-auto">
        {/* GRID */}
        <BentoGrid className="md:grid-cols-2 md:auto-rows-auto gap-6">
          {cards.map((card, i) => (
            <BentoGridItem
              key={i}
              className="md:col-span-1"
              centered={false}
              icon={
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-500/10 text-primary mb-4">
                  {card.icon}
                </div>
              }
              title={card.title}
              description={card.desc}
              footer={
                <span className="inline-block text-xs px-3 py-1 rounded-md border border-gray-700 text-secondary-foreground">
                  {card.tag}
                </span>
              }
            />
          ))}

          {/* BOTTOM FULL WIDTH CARD */}
          <BentoGridItem
            className="md:col-span-2"
            centered={false}
            title="USD billing and API access — the wall every builder hits when they want to experiment."
            description="International payments, forex markup, and friction make experimentation expensive. Builders face unnecessary barriers before even starting."
            footer={
              <div className="flex flex-wrap gap-2">
                {[
                  "USD-only billing",
                  "International cards required",
                  "Forex markup",
                  "Minimum spend limits",
                  "API experimentation cost",
                ].map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1 rounded-md border border-gray-700 text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            }
          />
        </BentoGrid>
      </div>
    </section>
  );
}
