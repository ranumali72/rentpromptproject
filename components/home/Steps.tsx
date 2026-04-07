"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { BentoGridItem } from "../ui/bento-grid";

// ── Step data (content from user's component, colors from HTML) ──
const STEPS = [
  {
    id: "01",
    color: "#7c3aed",
    light: "#a78bfa",
    tag: "STEP 01 · SIGNUP",
    label: "01 Sign up",
    title: "Sign up in 30 seconds",
    desc: "No credit card. No commitments. Create your free account and receive starter Joules instantly.",
    highlight: "→ 30 seconds, no card needed",
    icon: "user" as const,
  },
  {
    id: "02",
    color: "#0ea5e9",
    light: "#7dd3fc",
    tag: "STEP 02 · LOAD UP",
    label: "02 Load up",
    title: "Load up in your currency",
    desc: "Buy Joules in INR via UPI or in USD via card. No international card required. Your Joule balance works across the platform and doesn't expire.",
    highlight: "→ INR via UPI · USD via card",
    icon: "wallet" as const,
  },
  {
    id: "03",
    color: "#10b981",
    light: "#6ee7b7",
    tag: "STEP 03 · CREATE",
    label: "03 Create",
    title: "Create, learn, or ship something",
    desc: "Run any model. Compare outputs. Take a free course. List your prompts or agents. Post or crack a bounty. Build a no-code AI app.",
    highlight: "→ Everything in one place",
    icon: "rocket" as const,
  },
  {
    id: "04",
    color: "#f59e0b",
    light: "#fde68a",
    tag: "STEP 04 · EARN",
    label: "04 Earn",
    title: "Earn. Cash out. Repeat.",
    desc: "Your assets earn Joules every time they're used. Win a battle, crack a bounty or play games — earn Joules. Withdraw to your bank anytime, in your currency.",
    highlight: "0% commission on rewards. Always.",
    icon: "coin" as const,
  },
];

type IconType = "user" | "wallet" | "rocket" | "coin";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
  life: number;
}

export default function FourStepsSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState(0);
  const currentRef = useRef(0);
  const animTRef = useRef(0);
  const floatTRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const platformX = useCallback((i: number, w: number) => w * 0.12 + i * ((w * 0.78) / 3), []);
  const platformY = useCallback((i: number) => 500 * 0.42 + [0, 20, -10, 10][i], []);

  const spawnParticles = useCallback(
    (step: number, w: number) => {
      const s = STEPS[step];
      const cx = platformX(step, w);
      for (let i = 0; i < 18; i++) {
        particlesRef.current.push({
          x: cx,
          y: platformY(step) - 20,
          vx: (Math.random() - 0.5) * 3,
          vy: -(Math.random() * 4 + 1),
          alpha: 1,
          size: Math.random() * 4 + 2,
          color: s.color,
          life: 1,
        });
      }
    },
    [platformX, platformY]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const H = 500;

    function resize() {
      canvas!.width = canvas!.offsetWidth * devicePixelRatio;
      canvas!.height = H * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    }
    resize();

    const W = () => canvas!.offsetWidth;

    // ── Stars ──
    const STARS: { x: number; y: number; r: number; a: number; s: number }[] = [];
    for (let i = 0; i < 80; i++) {
      STARS.push({
        x: Math.random(),
        y: Math.random() * 0.6,
        r: Math.random() * 1.2 + 0.3,
        a: Math.random(),
        s: Math.random() * 2 + 1,
      });
    }

    function drawBG() {
      // Clear the canvas to be transparent
      ctx.clearRect(0, 0, W(), H);
    }

    function drawStars(t: number) {
      ctx.save();
      STARS.forEach((s) => {
        const alpha = 0.08 + Math.abs(Math.sin(t * 0.01 * s.s + s.a)) * 0.25;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x * W(), s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "#e0e7ff";
        ctx.fill();
      });
      ctx.restore();
    }

    function drawGround() {
      const grd = ctx.createLinearGradient(0, H * 0.62, 0, H);
      grd.addColorStop(0, "rgba(10, 12, 26, 0.4)");
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.fillRect(0, H * 0.62, W(), H);

      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 20; i++) {
        const x = i * (W() / 19);
        ctx.beginPath();
        ctx.moveTo(x, H * 0.6);
        ctx.lineTo(W() / 2, H * 0.92);
        ctx.stroke();
      }
      for (let j = 0; j < 8; j++) {
        const y = H * 0.62 + j * ((H - H * 0.62) / 7);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W(), y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawPlatform(
      x: number,
      y: number,
      w: number,
      d: number,
      h: number,
      col: string,
      lit: string,
      active: boolean
    ) {
      const hw = w / 2,
        hd = d / 2;
      ctx.beginPath();
      ctx.moveTo(x, y - h);
      ctx.lineTo(x + hw, y - h + hd * 0.5);
      ctx.lineTo(x, y - h + hd);
      ctx.lineTo(x - hw, y - h + hd * 0.5);
      ctx.closePath();
      ctx.fillStyle = active ? lit : col;
      ctx.globalAlpha = active ? 0.95 : 0.35;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + hw, y - h + hd * 0.5);
      ctx.lineTo(x + hw, y + hd * 0.5);
      ctx.lineTo(x, y + hd);
      ctx.lineTo(x, y - h + hd);
      ctx.closePath();
      ctx.fillStyle = active ? col : "#0a0c18";
      ctx.globalAlpha = active ? 0.7 : 0.25;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x - hw, y - h + hd * 0.5);
      ctx.lineTo(x - hw, y + hd * 0.5);
      ctx.lineTo(x, y + hd);
      ctx.lineTo(x, y - h + hd);
      ctx.closePath();
      ctx.fillStyle = "#050608";
      ctx.globalAlpha = active ? 0.5 : 0.2;
      ctx.fill();

      ctx.globalAlpha = 1;
    }

    function drawIcon(type: IconType, x: number, y: number, color: string, light: string, t: number) {
      const bob = Math.sin(t * 0.04) * 6;
      const iy = y - 80 + bob;
      ctx.save();
      ctx.globalAlpha = 0.95;

      if (type === "user") {
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(x, iy - 24, 16, 0, Math.PI * 2);
        ctx.fillStyle = light;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, iy + 8, 14, 20, 0, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        const aw = Math.sin(t * 0.06) * 18;
        ctx.beginPath();
        ctx.moveTo(x - 14, iy + 2);
        ctx.quadraticCurveTo(x - 28, iy - 10 + aw, x - 22, iy - 22);
        ctx.strokeStyle = light;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 14, iy + 2);
        ctx.quadraticCurveTo(x + 28, iy - 10 - aw, x + 22, iy - 22);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(x - 5, iy - 26, 3, 0, Math.PI * 2);
        ctx.arc(x + 5, iy - 26, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#050608";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, iy - 20, 6, 0.2, Math.PI - 0.2);
        ctx.strokeStyle = "#050608";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        (ctx as any).roundRect(x + 18, iy - 46, 38, 22, 8);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("FREE!", x + 24, iy - 31);
      }

      if (type === "wallet") {
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        (ctx as any).roundRect(x - 32, iy - 20, 64, 44, 10);
        ctx.fillStyle = "#0a1828";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(x - 32, iy - 8, 64, 10);
        ctx.globalAlpha = 0.95;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        (ctx as any).roundRect(x - 22, iy + 2, 16, 12, 3);
        ctx.fillStyle = light;
        ctx.fill();
        ctx.shadowBlur = 0;
        const or = 42,
          oa = t * 0.05;
        const ox = x + Math.cos(oa) * or;
        const oy = iy + 10 + Math.sin(oa) * or * 0.4;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ox, oy, 12, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("UPI", ox, oy + 3);
        ctx.shadowBlur = 0;
        ctx.fillStyle = light;
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("₹ → $", x, iy + 34);
      }

      if (type === "rocket") {
        const rx = x,
          ry = iy;
        const flame = Math.sin(t * 0.08) * 4;
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(rx - 8, ry + 24);
        ctx.quadraticCurveTo(rx, ry + 38 + flame, rx + 8, ry + 24);
        ctx.fillStyle = "#f97316";
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(rx, ry - 40);
        ctx.quadraticCurveTo(rx + 18, ry - 10, rx + 14, ry + 24);
        ctx.lineTo(rx - 14, ry + 24);
        ctx.quadraticCurveTo(rx - 18, ry - 10, rx, ry - 40);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(rx, ry - 10, 8, 0, Math.PI * 2);
        ctx.fillStyle = light;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rx + 14, ry + 16);
        ctx.lineTo(rx + 26, ry + 28);
        ctx.lineTo(rx + 14, ry + 26);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rx - 14, ry + 16);
        ctx.lineTo(rx - 26, ry + 28);
        ctx.lineTo(rx - 14, ry + 26);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        for (let i = 0; i < 4; i++) {
          const sa = t * 0.1 + i * 1.57,
            sr = 16 + i * 5;
          ctx.beginPath();
          ctx.arc(rx + Math.cos(sa) * sr, ry + 32 + Math.sin(sa) * 8, 2, 0, Math.PI * 2);
          ctx.fillStyle = "#fde68a";
          ctx.globalAlpha = 0.7;
          ctx.fill();
        }
        ctx.globalAlpha = 0.95;
      }

      if (type === "coin") {
        for (let i = 3; i >= 0; i--) {
          const cy2 = iy + i * 7;
          ctx.shadowColor = color;
          ctx.shadowBlur = i === 0 ? 20 : 4;
          ctx.beginPath();
          ctx.ellipse(x, cy2, 30, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = i === 0 ? light : color;
          ctx.globalAlpha = 1 - i * 0.15;
          ctx.fill();
          if (i === 0) {
            ctx.fillStyle = "#050608";
            ctx.font = "bold 16px monospace";
            ctx.textAlign = "center";
            ctx.fillText("$", x, cy2 + 5);
          }
        }
        ctx.globalAlpha = 0.95;
        ctx.shadowBlur = 0;
        const rpCount = 5;
        for (let i = 0; i < rpCount; i++) {
          const pt = ((t * 0.03 + i / rpCount) % 1);
          const px2 = x + Math.sin(i * 2.4) * 30;
          const py2 = iy - pt * 70;
          ctx.globalAlpha = (1 - pt) * 0.8;
          ctx.fillStyle = light;
          ctx.font = `bold ${8 + i * 2}px monospace`;
          ctx.textAlign = "center";
          ctx.fillText("$", px2, py2);
        }
        ctx.globalAlpha = 0.95;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(x, iy - 54, 14, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "16px serif";
        ctx.textAlign = "center";
        ctx.fillText("🏆", x, iy - 48);
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }

    function drawPath(x1: number, y1: number, x2: number, y2: number, color: string, t: number) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -t * 0.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 15);
      ctx.bezierCurveTo(x1 + (x2 - x1) * 0.4, y1 + 40, x2 - (x2 - x1) * 0.4, y2 + 40, x2, y2 + 15);
      ctx.stroke();
      ctx.restore();
    }

    function drawStepLabel(x: number, y: number, h: number, n: number, color: string, active: boolean) {
      ctx.save();
      ctx.globalAlpha = active ? 1 : 0.45;
      ctx.font = `700 10px sans-serif`;
      ctx.textAlign = "center";
      // draw below platform base, clear of gradient shading
      const labelY = y + h / 2 + 22;
      // subtle pill bg
      const txt = `STEP 0${n}`;
      const tw = ctx.measureText(txt).width;
      ctx.globalAlpha = active ? 0.18 : 0.08;
      ctx.fillStyle = color;
      (ctx as any).roundRect(x - tw / 2 - 8, labelY - 13, tw + 16, 18, 5);
      ctx.fill();
      ctx.globalAlpha = active ? 1 : 0.4;
      ctx.fillStyle = active ? color : "#6b7280";
      ctx.fillText(txt, x, labelY);
      ctx.restore();
    }

    const pw = 110, pd = 50, ph = 46;

    function draw() {
      ctx.clearRect(0, 0, W(), H);
      drawBG();
      drawStars(animTRef.current);
      drawGround();
      floatTRef.current++;

      for (let i = 0; i < 3; i++) {
        const x1 = platformX(i, W()), y1 = platformY(i);
        const x2 = platformX(i + 1, W()), y2 = platformY(i + 1);
        const active = i <= currentRef.current - 1;
        drawPath(x1, y1, x2, y2, active ? STEPS[i].color : "#1e2d45", animTRef.current);
      }

      for (let i = 0; i < 4; i++) {
        const x = platformX(i, W()), y = platformY(i);
        const active = i === currentRef.current;
        const done = i < currentRef.current;
        const s = STEPS[i];

        if (active) {
          ctx.save();
          ctx.globalAlpha = 0.15;
          const grd = ctx.createRadialGradient(x, y + 20, 0, x, y + 20, 80);
          grd.addColorStop(0, s.color);
          grd.addColorStop(1, "transparent");
          ctx.fillStyle = grd;
          ctx.fillRect(x - 80, y - 20, 160, 100);
          ctx.restore();
        }

        drawPlatform(
          x, y, pw, pd, ph,
          done ? s.color : active ? s.color : "#0f1220",
          active ? s.light : s.color,
          active || done
        );

        drawStepLabel(x, y, ph, i + 1, s.color, active || done);

        if (active) {
          drawIcon(s.icon, x, y, s.color, s.light, floatTRef.current);
        } else if (done) {
          ctx.save();
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(x, y - ph - 16, 10, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x - 4, y - ph - 16);
          ctx.lineTo(x - 1, y - ph - 12);
          ctx.lineTo(x + 5, y - ph - 20);
          ctx.stroke();
          ctx.restore();
        }
      }

      // particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life -= 0.02;
        p.alpha = p.life;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
        return p.life > 0;
      });

      animTRef.current++;
      rafRef.current = requestAnimationFrame(draw);
    }

    const handleResize = () => { resize(); };
    window.addEventListener("resize", handleResize);
    draw();

    autoTimerRef.current = setInterval(() => {
      const next = (currentRef.current + 1) % 4;
      spawnParticles(next, canvas!.offsetWidth);
      currentRef.current = next;
      setCurrent(next);
    }, 3000);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", handleResize);
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [platformX, platformY, spawnParticles]);

  const handlePillClick = (i: number) => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    spawnParticles(i, canvasRef.current?.offsetWidth ?? 600);
    currentRef.current = i;
    setCurrent(i);
    // restart auto-advance
    autoTimerRef.current = setInterval(() => {
      const next = (currentRef.current + 1) % 4;
      spawnParticles(next, canvasRef.current?.offsetWidth ?? 600);
      currentRef.current = next;
      setCurrent(next);
    }, 3000);
  };

  const s = STEPS[current];

  return (
    <section className="w-full bg-[#070010] text-white px-6 md:px-16 py-12">

      {/* HEADER */}
      <div className="max-w-4xl">
       <h2 className="text-3xl md:text-5xl font-bold leading-tight">
          Zero to <span className="text-violet-400">your first Joule earned</span> —
          <br className="hidden md:block" />
          faster than you think.
        </h2>

        <p className="text-gray-400 mt-6 max-w-2xl">
          No credit card required to start. Thousands of builders are already inside — here&apos;s exactly how
          you go from signup to earning on day one.
        </p>
      </div>

      {/* 3D CANVAS SECTION */}
      <div className="mt-0 md:mt-2 rounded-2xl overflow-hidden relative">
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "500px", display: "block" }}
        />

        {/* OVERLAY — pills + centered info card */}
        <div
          className="absolute bottom-0 left-0 right-0 px-6 pt-16"
          style={{ 
            background: "linear-gradient(to top, #070010 55%, transparent)",
            paddingBottom: '0px'
          }}
        >
          {/* Step pills — centered */}
          <div className="flex justify-center gap-2 flex-wrap mb-5 translate-y-4">
            {STEPS.map((step, i) => (
              <button
                key={step.id}
                onClick={() => handlePillClick(i)}
                className="px-3.5 py-1.5 rounded-full text-[11px] font-medium border transition-all duration-200 cursor-pointer"
                style={{
                  borderColor: step.color,
                  color: current === i ? "#fff" : step.color,
                  background: "transparent",
                  boxShadow:
                    current === i
                      ? `0 0 0 1px ${step.color} inset, 0 0 18px ${step.color}33`
                      : "none",
                }}
              >
                {step.label}
              </button>
            ))}
          </div>

          {/* Info card — centered, full readable width */}
          <BentoGridItem
            centered={false}
            style={{ marginTop: '45px' }}
            className="mx-auto max-w-3xl h-[150px] md:h-[130px] py-4 md:py-6"
            header={
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full h-full">
                {/* Color accent bar */}
                <div
                  className="hidden sm:block w-1 self-stretch rounded-full flex-shrink-0 min-h-[50px] md:min-h-[60px]"
                  style={{ background: s.color }}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className="text-[10px] tracking-[0.2em] mb-1 font-semibold uppercase"
                    style={{ color: s.color }}
                  >
                    {s.tag}
                  </p>
                  <h3 className="text-white font-bold text-base leading-snug mb-1">
                    {s.title}
                  </h3>
                  <p className="text-gray-400 text-[13px] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
                <span
                  className="flex-shrink-0 self-start sm:self-center inline-block text-[11px] px-3 py-1.5 rounded-full border whitespace-nowrap font-medium"
                  style={{
                    borderColor: s.color + "55",
                    color: s.color,
                    background: s.color + "15",
                  }}
                >
                  {s.highlight}
                </span>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
