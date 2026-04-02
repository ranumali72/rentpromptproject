import React from "react";

const Card = ({ title, description, action, color }) => {
  return (
    <div className="bg-card card-border  rounded-2xl p-6 hover:border-blue-500 transition-all duration-300">
      <h3 className={`text-sm font-semibold mb-3 ${color}`}>
        {title}
      </h3>

      <p className="text-gray-400 text-sm mb-4 leading-relaxed">
        {description}
      </p>

      <button className="text-secondary-foreground font-medium hover:underline">
        {action} →
      </button>
    </div>
  );
};

const YourMoveSection = () => {
  return (
    <div className="bg-black text-white min-h-screen px-6 md:px-12 py-12">
      
      {/* Top Tag */}
      <p className="text-center text-secondary-foreground text-sm tracking-widest mb-6">
        — YOUR MOVE
      </p>

      {/* Heading */}
      <h1 className="text-center font-bold leading-tight text-3xl md:text-5xl lg:text-6xl max-w-4xl mx-auto">
        The AI economy is being built right now.
        <br />
        <span className="text-primary">
          Are you in it, or watching from outside?
        </span>
      </h1>

      {/* Subtext */}
      <p className="text-center text-gray-400 mt-6 max-w-2xl mx-auto text-sm md:text-base">
        31,000+ creators and builders are already learning, creating, and earning
        in one place. The best time to join was six months ago. The second best
        time is right now.
      </p>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 max-w-5xl mx-auto">
        
        <Card
          title="LEARNER"
          description="Start free. Earn as you learn. Build real things immediately."
          action="Begin your first course"
          color="text-white"
        />

        <Card
          title="CREATOR"
          description="Your work is worth money. It's time to charge for it."
          action="Publish your first asset"
          color="text-white"
        />

        <Card
          title="BUILDER"
          description="One API. Every model. Zero friction. Start now."
          action="Get your API key"
          color="text-white"
        />

        <Card
          title="SELLER"
          description="Global market. Free to list. Cash out in your currency."
          action="List for free"
          color="text-white"
        />

      </div>

      {/* Business Card */}
      <div className="max-w-3xl mx-auto mt-8">
        <Card
          title="BUSINESS"
          description="Every AI tool + verified talent. One invoice. No agencies."
          action="Talk to us"
          color="text-white"
        />
      </div>

      {/* Footer */}
      <p className="text-center text-gray-500 mt-10 text-sm">
        Already have an account?{" "}
        <span className="text-primary cursor-pointer hover:underline">
          Sign in →
        </span>
      </p>
    </div>
  );
};

export default YourMoveSection;