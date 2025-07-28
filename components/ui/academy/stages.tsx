import React from "react";

const stages = [
  {
    years: "1-3 Yrs",
    title: "of Experience",
    desc: "Stand out early by leveraging AI as your competitive edge.",
  },
  {
    years: "3-9 Yrs",
    title: "of Experience",
    desc: "Lead AI-driven projects and deliver impactful solutions.",
  },
  {
    years: "10+ Yrs",
    title: "of Experience",
    desc: "Manage AI teams and drive organizational transformation.",
  },
];

const StagesSection = () => (
  <section style={{ width: "100%", background: "transparent", color: "white", padding: "0 0 3rem 0" }}>
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ fontSize: "1rem", fontWeight: 600, letterSpacing: "1px", marginBottom: "1.5rem", color: "#AF9CE5" }}>
        AI FOR ALL STAGES
      </div>
      <h2 style={{ fontSize: "2.8rem", fontWeight: 700, marginBottom: "2.5rem", fontFamily: "Gilroy, sans-serif" }}>
        Who is Academy for?
      </h2>
      <div
        className="card-border-enhanced bg-card text-card-foreground"
        style={{
          borderRadius: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0",
          minHeight: "420px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <img
          src="/img/stages-group.png"
          alt="Academy Stages Group"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 1,
            borderRadius: "1.5rem",
            filter: "brightness(0.85) grayscale(0.2)",
          }}
        />
        <div style={{
          display: "flex",
          width: "100%",
          zIndex: 2,
          position: "relative",
        }}>
          {stages.map((stage, idx) => (
            <React.Fragment key={stage.years}>
              <div
                className="bg-card text-card-foreground"
                style={{
                  flex: 1,
                  padding: "3.5rem 2rem 2.5rem 2rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  alignItems: "flex-start",
                  minHeight: "350px",
                  backdropFilter: "blur(0.5px)",
                  position: "relative",
                  borderRight: idx < stages.length - 1 ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
                }}
              >
                <div className="card-title" style={{ fontSize: "2.2rem", marginBottom: "0.5rem" }}>{stage.years}</div>
                <div className="card-subtitle" style={{ fontWeight: 600, fontSize: "1.1rem", marginBottom: "1.2rem" }}>{stage.title}</div>
                <div style={{ fontSize: "1.05rem", color: "hsl(var(--muted-foreground))", fontWeight: 400, lineHeight: 1.5 }}>{stage.desc}</div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default StagesSection;