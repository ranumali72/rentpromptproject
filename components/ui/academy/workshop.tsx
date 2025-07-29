
import React from "react";

const workshopData = [
  {
    category: "Workshops",
    description: "Interactive AI sessions for hands-on tool mastery and applications.",
    cards: [
      {
        title: "2 Day Gen-AI Mastermind",
        desc: "Build your own AI-driven apps, create stunning visuals, and automate workflows.",
        img: "/img/workshop-maze.png",
        duration: "16 hours",
        mode: "Hybrid Mode",
        countries: "32+ Countries",
      },
      {
        title: "14 Day Gen-AI Bootcamp",
        desc: "Build your own AI-driven apps, create stunning visuals, and automate workflows.",
        img: "/img/workshop-labyrinth.png",
        duration: "14 Days",
        mode: "Hybrid Mode",
        countries: "32+ Countries",
      },
    ],
  },
  {
    category: "Self-Paced",
    description: "Learn AI fundamentals and tools at your own speed, anytime",
    cards: [
      {
        title: "AI Fundamentals",
        desc: "Master the basics of AI and build a strong foundation for advanced learning.",
        img: "/img/self-paced-pyramid.png",
        duration: "8 hours",
        mode: "Self-Paced",
        countries: "20+ Countries",
      },
      {
        title: "AI Product Launchpad",
        desc: "Learn to launch your own AI products with step-by-step guidance and real projects.",
        img: "/img/self-paced-cube.png",
        duration: "10 hours",
        mode: "Self-Paced",
        countries: "20+ Countries",
      },
    ],
  },
];

const WorkshopSection = () => (
  <section style={{ width: "100%", background: "transparent", color: "white", padding: "4rem 0 3rem 0" }}>
    <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
      {workshopData.map((cat, i) => (
        <div key={cat.category} style={{ marginBottom: i === 0 ? "3.5rem" : 0 }}>
          <h2 className="heading-2" style={{ margin: 0, fontWeight: 700, fontFamily: "Gilroy, sans-serif", color: "hsl(var(--foreground))" }}>{cat.category}</h2>
          <div style={{ fontSize: "1.1rem", color: "#bdbdbd", margin: "0.5rem 0 2.5rem 0", fontWeight: 400 }}>{cat.description}</div>
          <div style={{ display: "flex", gap: "2.5rem", flexWrap: "wrap" }}>
            {cat.cards.map((card, idx) => (
              <div
                key={card.title}
                className="card-border-enhanced bg-card text-card-foreground"
                style={{
                  borderRadius: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  minHeight: "320px",
                  minWidth: "420px",
                  flex: "1 1 420px",
                  maxWidth: "calc(50% - 1.25rem)",
                  position: "relative",
                  overflow: "hidden",
                  marginBottom: "2.5rem",
                }}
              >
                <img
                  src={card.img}
                  alt={card.title}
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
                <div style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  alignItems: "flex-start",
                  padding: "2.2rem 2.2rem 2.2rem 2.2rem",
                  width: "100%",
                }}>
                  <h3 className="card-title" style={{ fontSize: "2rem", margin: 0, fontFamily: "serif, Gilroy, sans-serif" }}>{card.title}</h3>
                  <div className="card-subtitle" style={{ fontSize: "1.05rem", margin: "1.1rem 0 1.5rem 0", fontWeight: 400, lineHeight: 1.5 }}>{card.desc}</div>
                  <div style={{ display: "flex", gap: "2rem", marginTop: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1rem", color: "#e0e0e0" }}>
                      <span role="img" aria-label="duration">⏱️</span> {card.duration}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1rem", color: "#e0e0e0" }}>
                      <span role="img" aria-label="mode">💻</span> {card.mode}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1rem", color: "#e0e0e0" }}>
                      <span role="img" aria-label="countries">🌎</span> {card.countries}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default WorkshopSection;
