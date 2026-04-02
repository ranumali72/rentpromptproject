import React from "react";

const roles = [
  { name: "Creator", icon: "🎨" },
  { name: "Builder", icon: "⚙️" },
  { name: "Digital Seller", icon: "📦" },
  { name: "Business", icon: "🏢" },
  { name: "Learner", icon: "🎓" },
];

const earningsData = [
  {
    title: "Cinematic Portrait Prompt Pack",
    subtitle: "Used 342 times · Running on Flux",
    amount: "+₹8,640",
  },
  {
    title: "Marketing Copy Agent",
    subtitle: "24 active users · Monthly recurring",
    amount: "+₹4,200",
  },
  {
    title: "Prompt Battle — 1st Place",
    subtitle: "Community vote · This week",
    amount: "+500 J",
  },
];

export default function DiffPeople() {

  return (
    <section className="w-full min-h-screen  text-white px-6 md:px-16 py-16">
      
      {/* TOP TEXT */}
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs tracking-widest text-secondary-foreground uppercase mb-4">
          — Built for five different people
        </p>

        <h1 className="text-3xl md:text-5xl font-bold leading-tight">
          Tell us who you are.
        </h1>

        <h2 className="text-3xl md:text-5xl font-bold text-primary mt-2">
          We'll show you exactly what you unlock.
        </h2>

        <p className="text-gray-400 mt-6">
          One platform. Five very different reasons to be here. Find yourself —
          then take your first step.
        </p>

        {/* ROLE SELECTOR */}
        {/* <div className="flex flex-wrap justify-center gap-3 mt-8">
          {roles.map((role) => (
            <button
              key={role.name}
              onClick={() => setActive(role.name)}
              className={`px-5 py-2 rounded-full border transition-all duration-300 text-sm
              ${
                active === role.name
                  ? "bg-blue-500 text-black border-blue-500"
                  : "border-gray-700 text-gray-300 hover:border-blue-400"
              }`}
            >
              {role.icon} {role.name}
            </button>
          ))}
        </div> */}

      </div>

      {/* MAIN GRID */}
      <div className="grid md:grid-cols-2 gap-10 mt-16 items-center">
        
        {/* LEFT CONTENT */}
        <div>
          <p className="text-primary text-sm uppercase mb-3">
            For users
          </p>

          <h3 className="text-3xl md:text-4xl font-bold leading-snug">
            You create great AI work. It’s time that work created income —
            <span className="text-primary"> on autopilot.</span>
          </h3>

          <p className="text-secondary-foreground mt-4">
            Every prompt, every workflow, every great output you've made is
            potential recurring income you're currently leaving on the table.
          </p>

          <p className="text-gray-400 mt-4">
            You spend hours crafting prompts that produce stunning results.
            You've built workflows that save time. Now monetize them.
          </p>

          {/* BULLETS */}
          <ul className="mt-6 space-y-3 text-gray-300 text-sm">
            <li>• List prompts, apps, agents & workflows</li>
            <li>• Earn every time someone uses them</li>
            <li>• Access all major AI models in one place</li>
            <li>• Build reputation with challenges</li>
            <li>• 0% commission on your earnings</li>
          </ul>

          {/* CTA */}
          <div className="flex gap-4 mt-8 flex-wrap">
            <button className="bg-gradient-to-tr from-violet-500 to-primary hover:bg-blue-700 px-6 py-3 rounded-lg font-medium">
              List your first asset free →
            </button>

            <button className="border border-gray-600 px-6 py-3 rounded-lg hover:border-blue-400">
              See what earns most
            </button>
          </div>
        </div>

        {/* RIGHT CARD */}
        <div className="card-border bg-card  rounded-2xl p-6 shadow-xl">
          <p className="text-secondary-foreground  text-sm mb-4">
            YOUR EARNINGS THIS MONTH
          </p>

          <div className="space-y-4">
            {earningsData.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center card-border bg-card p-4 rounded-xl border "
              >
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-secondary-foreground  text-xs">
                    {item.subtitle}
                  </p>
                </div>

                <span className="text-secondary-foreground font-semibold">
                  {item.amount}
                </span>
              </div>
            ))}
          </div>

          {/* TOTAL */}
          <div className="mt-6 flex justify-between items-center">
            <p className="text-gray-400">Total earned</p>
            <p className="text-2xl font-bold text-secondary-foreground ">₹13,840</p>
          </div>
        </div>
      </div>
    </section>
  );
}