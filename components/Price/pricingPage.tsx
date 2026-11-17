"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Check, X, ShoppingCart, BookOpen, Gamepad2, Trophy } from "lucide-react";
import { PricingContactModal } from "@/components/PricingContactModal";
import { Icons } from "@/components/Icons";
import ReferralBanner from "../ui/dashboard/ReferralBanner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { track } from "@/lib/analytics";
import JoulesGuide from "./JoulesGuide";
import { PricingSkeleton } from "@/components/RouteSkeletons";

/* ─── Types ─────────────────────────────────────────────────────────────────── */
interface Plan {
  id: string; packageName: string; numberOfCoins: number;
  discount: number; benefits: string;
  priceInDollars?: string | null; tax: number; rate?: number;
}
interface TopUp extends Plan {}
interface PlanOption {
  price: string;
  originalPrice?: string;
  priceSub: string;
  coins: number;
  plan?: Plan;
}

const pageBg = "#070010";
const rupeesToDollarsRate = 85;
const coinIconUrl = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`;

/* ─── Exact same TopArtwork as TicketPricingCard ────────────────────────────── */
function TopArtwork({ topLine, topBg, isTransparent, isPremium }:
  { topLine: string; topBg: string; isTransparent?: boolean; isPremium?: boolean }) {
  return (
    <div style={{
      position: "absolute", inset: 12, borderRadius: 28,
      boxShadow: `inset 0 0 0 2px ${topLine}`,
      background: isTransparent
        ? "linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))"
        : isPremium
          ? `linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01)),${topBg}`
          : `linear-gradient(180deg,rgba(255,255,255,0.18),rgba(255,255,255,0.04)),${topBg}`,
      pointerEvents: "none",
    }} />
  );
}

/* ─── Exact same Perforation as TicketPricingCard ──────────────────────────── */
function Perforation({ fill, hovered, p }: { fill: string; hovered: boolean; p: any }) {
  return (
    <div style={{ position:"relative", height:30, background:fill, display:"flex", alignItems:"center" }}>
      {/* Left Cutout Solid Mask (covers the card's straight border) */}
      <div style={{
        position: "absolute", left: -17, top: -2, width: 34, height: 34,
        borderRadius: "50%", background: pageBg, zIndex: 2
      }} />
      {/* Left Cutout Inner Curved Border */}
      <div style={{ position: "absolute", left: 0, top: -2, width: 17, height: 34, overflow: "hidden", zIndex: 3 }}>
        <div style={{
          position: "absolute", left: -17, top: 0, width: 34, height: 34, borderRadius: "50%",
          background: "transparent",
          border: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
        }} />
      </div>

      {/* Right Cutout Solid Mask (covers the card's straight border) */}
      <div style={{
        position: "absolute", right: -17, top: -2, width: 34, height: 34,
        borderRadius: "50%", background: pageBg, zIndex: 2
      }} />
      {/* Right Cutout Inner Curved Border */}
      <div style={{ position: "absolute", right: 0, top: -2, width: 17, height: 34, overflow: "hidden", zIndex: 3 }}>
        <div style={{
          position: "absolute", left: 0, top: 0, width: 34, height: 34, borderRadius: "50%",
          background: "transparent",
          border: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
        }} />
      </div>
      <div style={{ width:"100%", display:"flex", justifyContent:"space-between", padding:"0 18px" }}>
        {Array.from({ length: 20 }).map((_,i) => (
          <span key={i} style={{ width:9, height:9, borderRadius:"50%", background:pageBg, flexShrink:0 }} />
        ))}
      </div>
    </div>
  );
}

/* ─── Per-tier config (exact values from TicketPricingCard) ─────────────────── */
const TIER_CFG = {
  free: {
    badgeBg: "#22c55e", badgeText: "#ffffff",
    cardBg: "linear-gradient(135deg, rgba(255, 255, 255, 0.11) 0%, rgba(12, 10, 20, 0.45) 50%, rgba(3, 2, 8, 0.60) 100%)",
    topBg: "rgba(255, 255, 255, 0.03)",
    topLine: "rgba(255, 255, 255, 0.28)",
    topWave: "rgba(255, 255, 255, 0.12)",
    topTint: "rgba(255, 255, 255, 0.08)",
    priceColor: "#ffffff",
    subColor: "rgba(255, 255, 255, 0.7)",
    textColor: "#ffffff",
    mutedColor: "rgba(255, 255, 255, 0.72)",
    buttonBg: "rgba(255, 255, 255, 0.18)",
    buttonText: "#ffffff",
    buttonShadow: "0 10px 20px rgba(255, 255, 255, 0.08)",
    isTransparent: true,
    glowColor: "rgba(255, 255, 255, 0.07)",
    bgOrb: "radial-gradient(circle, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 45%, transparent 70%)",
  },
  starter: {
    badgeBg: "rgba(255, 255, 255, 0.16)", badgeText: "#ffffff",
    cardBg: "linear-gradient(135deg, rgba(255, 255, 255, 0.065) 0%, rgba(12, 10, 20, 0.55) 50%, rgba(3, 2, 8, 0.72) 100%)",
    topBg: "rgba(255, 255, 255, 0.03)",
    topLine: "rgba(255, 255, 255, 0.28)",
    topWave: "rgba(255, 255, 255, 0.12)",
    topTint: "rgba(255, 255, 255, 0.08)",
    priceColor: "#ffffff",
    subColor: "rgba(255, 255, 255, 0.7)",
    textColor: "#ffffff",
    mutedColor: "rgba(255, 255, 255, 0.72)",
    buttonBg: "rgba(255, 255, 255, 0.18)",
    buttonText: "#ffffff",
    buttonShadow: "0 10px 20px rgba(255, 255, 255, 0.08)",
    isTransparent: true,
    glowColor: "rgba(236, 72, 153, 0.09)",
    bgOrb: "radial-gradient(circle, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 45%, transparent 70%)",
  },
  creator: {
    badgeBg: "rgba(255, 255, 255, 0.16)", badgeText: "#ffffff",
    cardBg: "linear-gradient(135deg, rgba(255, 255, 255, 0.065) 0%, rgba(12, 10, 20, 0.55) 50%, rgba(3, 2, 8, 0.72) 100%)",
    topBg: "rgba(255, 255, 255, 0.03)",
    topLine: "rgba(255, 255, 255, 0.28)",
    topWave: "rgba(255, 255, 255, 0.12)",
    topTint: "rgba(255, 255, 255, 0.08)",
    priceColor: "#ffffff",
    subColor: "rgba(255, 255, 255, 0.7)",
    textColor: "#ffffff",
    mutedColor: "rgba(255, 255, 255, 0.72)",
    buttonBg: "rgba(255, 255, 255, 0.18)",
    buttonText: "#ffffff",
    buttonShadow: "0 10px 20px rgba(255, 255, 255, 0.08)",
    isTransparent: true,
    glowColor: "rgba(99, 133, 190, 0.09)",
    bgOrb: "radial-gradient(circle, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 45%, transparent 70%)",
  },
  enterprise: {
    badgeBg: "rgba(255, 255, 255, 0.16)", badgeText: "#ffffff",
    cardBg: "linear-gradient(135deg, rgba(255, 255, 255, 0.065) 0%, rgba(12, 10, 20, 0.55) 50%, rgba(3, 2, 8, 0.72) 100%)",
    topBg: "rgba(255, 255, 255, 0.03)",
    topLine: "rgba(255, 255, 255, 0.28)",
    topWave: "rgba(255, 255, 255, 0.12)",
    topTint: "rgba(255, 255, 255, 0.08)",
    priceColor: "#ffffff",
    subColor: "rgba(255, 255, 255, 0.7)",
    textColor: "#ffffff",
    mutedColor: "rgba(255, 255, 255, 0.72)",
    buttonBg: "rgba(255, 255, 255, 0.18)",
    buttonText: "#ffffff",
    buttonShadow: "0 10px 20px rgba(255, 255, 255, 0.08)",
    isTransparent: true,
    glowColor: "rgba(106, 70, 216, 0.09)",
    bgOrb: "radial-gradient(circle, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 45%, transparent 70%)",
  },
} as const;

type TierKey = keyof typeof TIER_CFG;

/* ─── Single card (exact match to TicketPricingCard's PricingCard) ──────────── */
interface CardProps {
  tierKey: TierKey;
  badge: string;
  price: string;
  originalPrice?: string;
  discount?: number;
  priceSub: string;
  planOptions?: PlanOption[];
  features: { text: string; included: boolean }[];
  onCta: (plan?: Plan) => void;
  ctaLabel: string;
  disabled?: boolean;
  selectedIdx?: number;
  onSelectIdx?: (idx: number) => void;
  /** Override the badge background (e.g. to drop the green "Free" pill for logged-in users). */
  badgeBgOverride?: string;
  /** Show the Free-tier "Explore Features" quick links. Defaults to true only for the free tier. */
  showExploreTabs?: boolean;
}

const renderPriceSub = (text: string, activeDiscount?: number) => {
  if (!text) return " ";
  const match = text.match(/^([\d,]+)\s+Joules(.*)$/i);
  if (match) {
    const [, count] = match;
    return (
      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, flexWrap: "wrap" }}>
        <span style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 20,
          height: 20,
          filter: "drop-shadow(0 1px 3px rgba(0, 0, 0, 0.35))",
        }}>
          <img src={coinIconUrl} alt="Joules" style={{ width: "100%", height: "100%", objectFit: "contain", transform: "rotate(-12deg)" }} />
        </span>
        <span style={{
          fontSize: 18,
          fontWeight: 900,
          color: "#ffd54f",
          textShadow: "0 2px 4px rgba(0, 0, 0, 0.4)",
          letterSpacing: "0.03em",
        }}>{count}</span>

      </span>
    );
  }
  return (
    <span style={{ opacity: 0.7, fontSize: 11.5, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>
      {text}

    </span>
  );
};

const renderFeatureText = (text: string, included: boolean, p: any) => {
  if (!text.includes("Joules") && !text.includes("⚡")) {
    return text;
  }
  const parts = text.split(/(Joules|⚡)/g);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3, verticalAlign: "middle" }}>
      {parts.map((part, index) => {
        if (part === "Joules" || part === "⚡") {
          return (
            <span key={index} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 12,
                height: 12,
                filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.35))",
                transform: "translateY(0.5px)"
              }}>
                <img src={coinIconUrl} alt="Joules" style={{ width: "100%", height: "100%", objectFit: "contain", transform: "rotate(-12deg)" }} />
              </span>
              <span style={{ fontWeight: 600 }}>{part}</span>
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
};

const formatCoins = (n: number): string => {
  if (n >= 1_000_000) return `${parseFloat((n / 1_000_000).toFixed(1))}M`;
  if (n >= 1_000) return `${parseFloat((n / 1_000).toFixed(1))}K`;
  return `${n}`;
};

function PlanToggle({ options, selectedIdx, onSelect, p, hovered }: {
  options: PlanOption[];
  selectedIdx: number;
  onSelect: (idx: number) => void;
  p: typeof TIER_CFG[TierKey];
  hovered: boolean;
}) {
  return (
    <div style={{ position:"relative", height:30, background:"rgba(255,255,255,0.04)", display:"flex", alignItems:"center" }}>
      {/* Left Cutout Solid Mask (covers the card's straight border) */}
      <div style={{
        position: "absolute", left: -17, top: -2, width: 34, height: 34,
        borderRadius: "50%", background: pageBg, zIndex: 2
      }} />
      {/* Left Cutout Inner Curved Border */}
      <div style={{ position: "absolute", left: 0, top: -2, width: 17, height: 34, overflow: "hidden", zIndex: 3 }}>
        <div style={{
          position: "absolute", left: -17, top: 0, width: 34, height: 34, borderRadius: "50%",
          background: "transparent",
          border: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
        }} />
      </div>

      {/* Right Cutout Solid Mask (covers the card's straight border) */}
      <div style={{
        position: "absolute", right: -17, top: -2, width: 34, height: 34,
        borderRadius: "50%", background: pageBg, zIndex: 2
      }} />
      {/* Right Cutout Inner Curved Border */}
      <div style={{ position: "absolute", right: 0, top: -2, width: 17, height: 34, overflow: "hidden", zIndex: 3 }}>
        <div style={{
          position: "absolute", left: 0, top: 0, width: 34, height: 34, borderRadius: "50%",
          background: "transparent",
          border: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
        }} />
      </div>
      {/* Buttons row — replaces the dots */}
      <div style={{ width:"100%", display:"flex", justifyContent:"space-evenly", alignItems:"center", padding:"0 13px", position:"relative", zIndex:1 }}>
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => onSelect(i)}
            style={{
              padding: "1px 4px",
              borderRadius: 999,
              background: selectedIdx === i ? p.buttonBg : "transparent",
              color: "#fff",
              border: selectedIdx === i ? "none" : "1px solid rgba(255,255,255,0.18)",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 800,
              lineHeight: 1.2,
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
              flexShrink: 1,
              minWidth: 0,
              boxShadow: selectedIdx === i ? "0 2px 6px rgba(0,0,0,0.3)" : "none",
              letterSpacing: "0.02em",
            }}
          >
            <span style={{ display:"inline-flex", alignItems:"center", gap:3 }}>
              {formatCoins(opt.coins)}
              <img src={coinIconUrl} alt="J" style={{ width:10, height:10, objectFit:"contain", transform:"rotate(-12deg)", display:"block" }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PricingTicketCard({
  tierKey,
  badge,
  price,
  originalPrice,
  discount,
  priceSub,
  planOptions,
  features,
  onCta,
  ctaLabel,
  disabled,
  selectedIdx: propSelectedIdx,
  onSelectIdx,
  badgeBgOverride,
  showExploreTabs: showExploreTabsProp,
}: CardProps) {
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  const [localSelectedIdx, setLocalSelectedIdx] = useState(() => planOptions && planOptions.length > 1 ? planOptions.length - 1 : 0);
  const [freeTabIdx, setFreeTabIdx] = useState(-1); // Start with none highlighted
  const p = TIER_CFG[tierKey];
  const badgeBg = badgeBgOverride ?? p.badgeBg;
  const showExploreTabs = showExploreTabsProp ?? (tierKey === "free");
  const LAYERS = 10;

  const selectedIdx = propSelectedIdx !== undefined && propSelectedIdx !== -1 ? propSelectedIdx : localSelectedIdx;
  const setSelectedIdx = onSelectIdx !== undefined ? onSelectIdx : setLocalSelectedIdx;

  // Use selected plan option if available, else fall back to static props
  const currentOpt = planOptions && planOptions.length > 0 ? planOptions[selectedIdx] : null;
  const activePrice = currentOpt ? currentOpt.price : price;
  const activeOriginalPrice = currentOpt ? currentOpt.originalPrice : originalPrice;
  const activePriceSub = currentOpt ? currentOpt.priceSub : priceSub;
  const displayPrice = activePrice.endsWith(".00") ? activePrice.slice(0, -3) : activePrice;
  const displayOriginalPrice = activeOriginalPrice && activeOriginalPrice.endsWith(".00") ? activeOriginalPrice.slice(0, -3) : activeOriginalPrice;
  const displayJoules = useMemo(() => {
    const match = activePriceSub.match(/^([\d,]+)\s+Joules(.*)$/i);
    return match ? match[1] : activePriceSub;
  }, [activePriceSub]);

  const activeDiscount = useMemo(() => {
    if (currentOpt && currentOpt.plan) {
      const p = currentOpt.plan;
      if (p.discount !== undefined && p.discount !== null && p.discount > 0) {
        return p.discount;
      }
      if (p.packageName.toLowerCase().startsWith("enterprise")) {
        return 15;
      }
      return 0;
    }
    return discount;
  }, [currentOpt, discount]);

  return (
    <div style={{ position:"relative", width:"100%", maxWidth:"100%" }}>



      {/* Shine border ring */}
      <div style={{
        position:"absolute", inset:-1, borderRadius:35, overflow:"hidden", zIndex:0, pointerEvents:"none",
        opacity: hovered ? 0.55 : 0,
        transition: "opacity 0.4s ease",
      }}>
        {hovered && (
          <div className="shine-spin" style={{
            position:"absolute", top:"50%", left:"50%", width:"220%", height:"220%",
            background:`conic-gradient(from 0deg,transparent 0%,transparent 68%,${p.badgeText} 74%,rgba(255,255,255,0.95) 78%,${p.badgeText} 82%,transparent 88%,transparent 100%)`,
          }} />
        )}
      </div>

      {/* Card face */}
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        style={{
          position:"relative", zIndex:1, width:"100%",
          borderRadius:34, overflow:"visible",
          background: p.cardBg,
          boxShadow: hovered
            ? `0 20px 45px rgba(0,0,0,0.52), inset 0 0 16px rgba(255, 255, 255, 0.18)`
            : `0 14px 32px rgba(0,0,0,0.42), inset 0 0 8px rgba(255, 255, 255, 0.08)`,
          backdropFilter: "blur(30px)",
          WebkitBackdropFilter: "blur(30px)",
          transition:"transform .25s ease, box-shadow .25s ease",
          transform: hovered && !isMobile
            ? "translateY(var(--card-hover-y, -10px)) translateX(var(--card-hover-x, -5px))"
            : "translateY(0) translateX(0)",
        }}>

        {/* Top-right corner radial glow (inspired by UnfairAdvantageSection corner glow) */}
        <div style={{
          position: "absolute",
          inset: 0,
          borderRadius: 34,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 0,
        }}>
          <div style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(to right, ${p.glowColor} 0%, transparent 55%)`,
            opacity: hovered ? 1.0 : 0.75,
            transition: "opacity 0.3s ease",
          }} />
        </div>

        {/* Floating Tier Badge (Half inside, half outside) */}
        <div style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 20,
        }}>
          <span style={{
            display:"inline-block",
            padding: "6px 14px",
            borderRadius:999,
            background: badgeBg.includes("gradient") ? badgeBg : `linear-gradient(${badgeBg}, ${badgeBg}), #070010`, // Handles both solid and gradient backgrounds while blocking border underneath
            color: p.badgeText,
            fontSize: 12,
            lineHeight:1,
            fontWeight:800,
            border: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`, // Matches the card's border hover effect
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)", // Adds a slight pop to the floating badge
            transition: "all 0.3s ease", // Smooth transition for the border hover
          }}>{badge}</span>
        </div>

        {/* Shine glare mask container inside the card */}
        <div style={{ position:"absolute", inset:0, borderRadius:34, overflow:"hidden", pointerEvents:"none", zIndex:5 }}>
          <div className="shimmer-card-glare" style={{
            animation: hovered ? "shimmer-sweep 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards" : "none"
          }} />
        </div>

        {/* Top section */}
        <div style={{
          position:"relative", minHeight: 198, padding:"20px 20px 5px",
          borderRadius:"34px 34px 0 0", overflow:"hidden",
          background: "linear-gradient(180deg,rgba(255,255,255,0.10),rgba(255,255,255,0.04))",
          borderTop: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          borderLeft: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          borderRight: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}>
          {/* TopArtwork removed as per user request to keep the card design simple */}
          {activeDiscount !== undefined && activeDiscount > 0 && (
            <svg width="34" height="45" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{
              position: "absolute",
              top: 15,
              right: 18,
              zIndex: 10,
              filter: hovered ? "drop-shadow(0 5px 8px rgba(0,0,0,0.55))" : "drop-shadow(0 3px 5px rgba(0,0,0,0.4))",
              transition: "filter 0.3s ease",
              animation: hovered ? "tag-swing 1.5s ease-in-out infinite" : "tag-swing 3s ease-in-out infinite",
              transformOrigin: "15px 2px",
              pointerEvents: "none",
            }}>
              {/* The Tag Body with cutout hole using evenodd (No thread!) */}
              <path 
                d="M 15 2 L 3 10 L 3 36 C 3 38, 5 39, 6 39 L 24 39 C 25 39, 27 38, 27 36 L 27 10 Z M 15 11 A 1.5 1.5 0 1 1 15 8 A 1.5 1.5 0 0 1 15 11"
                fill={`url(#tagGradient-${tierKey})`}
                fillRule="evenodd"
              />

              {/* Text inside the tag */}
              <text x="15" y="22.5" textAnchor="middle" fill="#ffffff" style={{ fontFamily: "Inter, sans-serif" }}>
                <tspan x="15" dy="0" fontSize="8.5px" fontWeight="900" letterSpacing="-0.02em">{activeDiscount}%</tspan>
                <tspan x="15" dy="7.5px" fontSize="5.5px" fontWeight="800" letterSpacing="0.04em">OFF</tspan>
              </text>
            </svg>
          )}
          <div style={{ position:"relative", zIndex:1, textAlign:"center", marginTop: 0 }}>
            <div style={{ marginTop:0 }}>
              {/* DOLLAR PRICE (Now on top) */}
              <div style={{
                marginTop: 0,
                fontSize: 28,
                lineHeight: 1.0,
                color: p.priceColor,
                fontWeight: 800,
                position: "relative",
                display: "flex",
                alignItems: "baseline",
                justifyContent: "center",
                gap: 5,
              }}>
                <span>{displayPrice}</span>
                {displayOriginalPrice && (
                  <>
                    <span style={{ fontSize: 13, color: "#ffffff", opacity: 0.45, fontWeight: 500 }}>/</span>
                    <span style={{
                      fontSize: 13,
                      color: "#ffffff",
                      textDecoration: "line-through",
                      fontWeight: 500,
                      opacity: 0.65,
                    }}>{displayOriginalPrice}</span>
                  </>
                )}
              </div>


              {/* JOULES COUNT (Now below) */}
              <div style={{
                display:"flex",
                alignItems:"center",
                justifyContent:"center",
                gap: 5,
                marginTop: 6,
                position: "relative",
                top: 5,
                marginLeft: -7,
                height: 48,
              }}>
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 38,
                  height: 38,
                  filter: "drop-shadow(0 2px 5px rgba(0, 0, 0, 0.45))",
                  flexShrink: 0,
                }}>
                  <img src={coinIconUrl} alt="Joules" style={{ width: "100%", height: "100%", objectFit: "contain", transform: "rotate(-12deg)" }} />
                </span>
                <span style={{
                  fontSize: 46,
                  lineHeight:1, fontWeight:900, letterSpacing:"-0.02em", color:"#ffd54f",
                  textShadow: hovered ? `0 0 12px rgba(255, 213, 79, 0.45)` : "0 2px 4px rgba(0, 0, 0, 0.4)",
                  transition: "text-shadow 0.3s ease",
                  flexShrink: 1, minWidth: 0,
                  textAlign: "center"
                }}>{displayJoules}</span>
              </div>
              
              {planOptions && planOptions.length > 1 && (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 2, // Reduced to prevent card expansion
                  position: "relative",
                  top: 14, // Visually shifts the toggles down further by 3px
                  width: "106%", // Make toggles visually wider
                  marginLeft: "-3%", // Re-center the wider container
                  padding: "0", // Remove padding to maximize button width
                  boxSizing: "border-box"
                }}>
                  <span style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    color: "rgba(255, 255, 255, 0.45)",
                    marginBottom: 4,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase"
                  }}>
                    Flexible Plans
                  </span>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    width: "100%",
                    boxSizing: "border-box",
                    position: "relative",
                    top: 9, // Shift only the buttons down further, leaving the text label in place
                  }}>
                    {planOptions.map((opt, i) => (
                      <button
                        key={i}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIdx(i);
                        }}
                        style={{
                          flex: 1,
                          height: 28,
                          borderRadius: 999,
                          background: selectedIdx === i ? p.buttonBg : "rgba(255, 255, 255, 0.04)",
                          color: selectedIdx === i ? "#fff" : "rgba(255, 255, 255, 0.55)",
                          border: selectedIdx === i ? `1px solid ${p.topLine}` : "1px solid rgba(255,255,255,0.06)",
                          cursor: "pointer",
                          fontSize: 10,
                          fontWeight: 800,
                          lineHeight: 1,
                          transition: "all 0.2s ease",
                          textAlign: "center",
                          boxShadow: selectedIdx === i ? "0 2px 6px rgba(0,0,0,0.3)" : "none",
                          padding: "0 2px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
                          {formatCoins(opt.coins)}
                          <img src={coinIconUrl} alt="J" style={{ width: 9, height: 9, objectFit: "contain", transform: "rotate(-12deg)", display: "block" }} />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* NO CARD REQUIRED & TOGGLES (Only for Free Card) */}
              {showExploreTabs && (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 2,
                  position: "relative",
                  top: 14, // Matches the alignment of the Flexible Plans block
                  width: "106%", // Make toggles visually wider
                  marginLeft: "-3%", // Re-center the wider container
                  padding: "0",
                  boxSizing: "border-box"
                }}>
                  <span style={{ 
                    fontSize: 9.5, 
                    fontWeight: 800, 
                    color: "rgba(255, 255, 255, 0.45)", 
                    marginBottom: 4, // Matches the spacing of Flexible Plans
                    letterSpacing: "0.05em",
                    textTransform: "uppercase"
                  }}>
                    Explore Features
                  </span>
                  
                  {/* 4 Toggle Buttons */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    width: "100%",
                    boxSizing: "border-box",
                    position: "relative",
                    top: 9, // Shift only the buttons down
                  }}>
                    {[{Icon: ShoppingCart, id: "Marketplace", href: "/marketplace"}, {Icon: BookOpen, id: "Blogs", href: "/blog"}, {Icon: Gamepad2, id: "AI Games", href: "/ai-games"}, {Icon: Trophy, id: "Bounty", href: "/bounties"}].map((item, idx) => {
                      const isActive = freeTabIdx === idx;
                      return (
                      <button
                        key={idx}
                        onMouseEnter={() => setFreeTabIdx(idx)}
                        onMouseLeave={() => setFreeTabIdx(-1)}
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.href = item.href;
                        }}
                        style={{
                          flex: 1, // Stretches to fill space exactly like the paid cards
                          height: 28,
                          position: "relative", // Ensures the absolute tooltip aligns to the button
                          borderRadius: 999,
                          background: isActive ? p.buttonBg : "rgba(255, 255, 255, 0.04)",
                          color: isActive ? "#ffffff" : "rgba(255, 255, 255, 0.55)",
                          border: isActive ? `1px solid ${p.topLine}` : "1px solid rgba(255,255,255,0.1)",
                          cursor: "pointer",
                          boxShadow: isActive ? "0 2px 6px rgba(0,0,0,0.3)" : "none",
                          padding: "0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          pointerEvents: "auto",
                          transition: "all 0.2s ease" // Smooth hover transition
                        }}
                      >
                        <item.Icon size={13} strokeWidth={isActive ? 3 : 2.5} opacity={isActive ? 1 : 0.7} />
                        
                        {/* Instant Custom Tooltip */}
                        <div style={{
                          position: "absolute",
                          bottom: "100%",
                          left: "50%",
                          transform: isActive ? "translate(-50%, -6px)" : "translate(-50%, 2px)",
                          opacity: isActive ? 1 : 0,
                          pointerEvents: "none",
                          background: `linear-gradient(rgba(255,255,255,0.16), rgba(255,255,255,0.16)), #070010`,
                          color: p.badgeText,    // Matched to the tag text
                          padding: "4px 8px",
                          borderRadius: 6,
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: "0.02em",
                          whiteSpace: "nowrap",
                          border: `1px solid ${p.topLine}`, // Match border to card theme
                          boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                          transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                          zIndex: 50
                        }}>
                          {item.id}
                        </div>
                      </button>
                    )})}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Plan Toggle or Perforation */}
        <Perforation fill="rgba(255,255,255,0.04)" hovered={hovered} p={p} />

        {/* Bottom section */}
        <div style={{
          background: "linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))",
          borderRadius:"0 0 34px 34px",
          padding:"10px 20px 12px",
          minHeight:195,
          display:"flex", flexDirection:"column",
          borderBottom: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          borderLeft: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          borderRight: `1px solid ${hovered ? p.badgeText : "rgba(255, 255, 255, 0.18)"}`,
          transition: "border-color .25s ease",
        }}>
          <ul style={{ listStyle:"none", margin:0, padding:0, display:"flex", flexDirection:"column", gap:7, flex:1 }}>
            {features.map((f,i) => (
              <li key={i} style={{ display:"flex", alignItems:"flex-start", gap:8 }}>
                <span style={{
                  width:18, height:18, borderRadius:"999px",
                  display:"inline-flex", alignItems:"center", justifyContent:"center",
                  background: "transparent",
                  border: f.included ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(239, 68, 68, 0.4)",
                  flexShrink:0,
                  boxShadow: "none",
                  transition: "box-shadow 0.3s ease",
                  marginTop: 1,
                }}>
                  {f.included
                    ? <Check size={9} strokeWidth={3} color="#10b981" />
                    : <X size={9} strokeWidth={3} color="#ef4444" />}
                </span>
                <span className="card-feature-text" style={{
                  fontFamily: '"Inter", sans-serif',
                  fontSize:11.5, lineHeight:1.45, fontWeight:400, letterSpacing: "0.01em",
                  color: f.included ? p.textColor : p.mutedColor,
                }}>{renderFeatureText(f.text, f.included, p)}</span>
              </li>
            ))}
          </ul>

          <a onClick={e => { e.preventDefault(); if (!disabled) onCta(currentOpt?.plan); }} href="#"
            style={{
              margin:"10px auto 0", minWidth:172, minHeight:46,
              padding:"0 20px", borderRadius:999,
              display:"inline-flex", alignItems:"center", justifyContent:"center", gap:12,
              textDecoration:"none",
              background: `radial-gradient(ellipse at top right, ${p.glowColor.replace(/0\.0[79]/, "0.15")}, transparent 70%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%), ${p.cardBg}`, // Added subtle white wash to lighten the black
              backdropFilter: "blur(30px)",
              WebkitBackdropFilter: "blur(30px)",
              border: `1px solid rgba(255, 255, 255, 0.08)`, // Neutral border with no color glow
              color: "#fff",
              fontSize: 15, fontWeight: 800, // Increased font size slightly
              boxShadow: hovered ? `inset 0 0 12px rgba(255, 255, 255, 0.15)` : `inset 0 0 8px rgba(255, 255, 255, 0.08)`, // Removed outer drop shadow glow
              transition:"transform .18s ease, box-shadow .18s ease, filter .18s ease",
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.6 : 1,
            }}
            onMouseEnter={e => { if (!disabled) { e.currentTarget.style.transform="translateY(-2px) scale(1.02)"; e.currentTarget.style.filter="brightness(1.1)"; }}}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0) scale(1)"; e.currentTarget.style.filter="brightness(1)"; }}
          >
            {disabled ? "Loading..." : ctaLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────────────────────────── */
const PricingPage: React.FC = () => {
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { user, isLoadingUser: userLoading } = useUser();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);


  // States for dynamic compare table integration
  const [starterIdx, setStarterIdx] = useState<number>(-1);
  const [creatorIdx, setCreatorIdx] = useState<number>(-1);
  const [enterpriseIdx, setEnterpriseIdx] = useState<number>(-1);

  // States and refs for mobile carousel swiper
  const [activeCardIdx, setActiveCardIdx] = useState(1);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scrollToCard = (idx: number) => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardElements = container.children;
    if (cardElements[idx]) {
      // Use scrollLeft directly to avoid browser window vertical jumping / scrolling.
      const card = cardElements[idx] as HTMLElement;
      const targetScrollLeft = card.offsetLeft - (container.clientWidth / 2) + (card.clientWidth / 2);
      container.scrollTo({
        left: targetScrollLeft,
        behavior: "smooth"
      });
      setActiveCardIdx(idx);
    }
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardElements = container.children;
    let closestIdx = 0;
    let minDiff = Infinity;
    const containerCenter = container.getBoundingClientRect().left + container.clientWidth / 2;

    for (let i = 0; i < cardElements.length; i++) {
      const card = cardElements[i] as HTMLElement;
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;
      const diff = Math.abs(cardCenter - containerCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    setActiveCardIdx(closestIdx);
  };

  useEffect(() => {
    if (!loading && scrollRef.current) {
      setTimeout(() => {
        scrollToCard(1);
      }, 300);
    }
  }, [loading]);


  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/prices?limit=100`);
        const data = await res.json();
        if (!data) { setLoading(false); return; }
        // Keep all plans (both topup and subscription) for tier matching
        const allPlans = data.docs || [];
        const order: Record<string, number> = { free:0, starter:1, "starter tier":1, creator:2, "creator tier":2, enterprise:3 };
        setPlans(allPlans.sort((a: any, b: any) =>
          (order[a.packageName?.toLowerCase()] ?? 99) - (order[b.packageName?.toLowerCase()] ?? 99)
        ));
        setLoading(false);
      } catch { setLoading(false); }
    };
    fetchPrices();
  }, []);

  const getPlanDiscount = (plan: Plan | TopUp) => {
    // Use DB discount if set, otherwise default 15% ONLY for Enterprise plan, 0% for other plans
    if (plan.discount !== undefined && plan.discount !== null && plan.discount > 0) {
      return plan.discount;
    }
    if (plan.packageName.toLowerCase().startsWith("enterprise")) {
      return 15;
    }
    return 0;
  };

  const handlePayClick = (plan: Plan | TopUp) => {
    if (!user) { openModal("signin"); return; }
    track('PLAN_SELECTED', { plan_id: plan.id, plan_name: plan.packageName, price: plan.numberOfCoins });
    const base = plan.numberOfCoins;
    const discountPercent = getPlanDiscount(plan);
    const disc = (base * discountPercent) / 100;
    const final = base - disc;
    const tax = ((plan.tax || 0) / 100) * final;
    const params = new URLSearchParams({
      packageId:plan.id, packageName:plan.packageName,
      packageAmount:final.toFixed(2), packageTax:tax.toFixed(2),
      totalPaidAmount:(final+tax).toFixed(2),
      receivedCoins:plan.numberOfCoins.toString(),
      userName:(user as any).name || (user as any).user_name || "",
      userEmail:user.email || "",
      originalAmount:base.toFixed(2),
      discountPercentage:discountPercent.toString(),
      discountAmount:disc.toFixed(2),
    });
    router.push(`/checkout?${params.toString()}`);
  };

  const calcPrice = (plan: Plan) => {
    const discountPercent = getPlanDiscount(plan);
    if (plan.priceInDollars) {
      const b = parseFloat(plan.priceInDollars);
      return b - (b * discountPercent) / 100;
    }
    const ratePerCoin = plan.rate || 1;
    const totalRupees = plan.numberOfCoins * ratePerCoin;
    const discountedRupees = totalRupees - (totalRupees * discountPercent) / 100;
    return discountedRupees / rupeesToDollarsRate;
  };

  const calcOriginalPrice = (plan: Plan) => {
    if (plan.priceInDollars) return parseFloat(plan.priceInDollars);
    const ratePerCoin = plan.rate || 1;
    return (plan.numberOfCoins * ratePerCoin) / rupeesToDollarsRate;
  };

  const formatBenefits = (benefits: string) =>
    benefits ? benefits.split('",').filter(b => b.trim()).map(b => ({ text:b.replace(/"/g,"").trim(), included:true })) : [];

  // Match plans by name prefix (e.g. 'starter' matches 'Starter Tier', 'Starter' etc.)
  const getLastByTier = (keyword: string) => {
    const matched = plans.filter((p: Plan) => p.packageName.toLowerCase().startsWith(keyword.toLowerCase()));
    return matched[matched.length - 1];
  };
  const getAllByTier = (keyword: string): Plan[] =>
    plans
      .filter((p: Plan) => p.packageName.toLowerCase().startsWith(keyword.toLowerCase()))
      .sort((a: Plan, b: Plan) => a.numberOfCoins - b.numberOfCoins);
  const buildPlanOptions = (planArr: Plan[]): PlanOption[] =>
    planArr.map(plan => {
      const orig = calcOriginalPrice(plan)?.toFixed(2);
      const curr = calcPrice(plan).toFixed(2);
      return {
        price: `$${curr}`,
        originalPrice: orig && orig !== curr ? `$${orig}` : undefined,
        priceSub: `${plan.numberOfCoins.toLocaleString()} Joules`,
        coins: plan.numberOfCoins,
        plan,
      };
    });
  // The "Free" card maps to the smallest purchasable plan (10 Joules). There is no
  // dedicated "free" price package, so fall back to the 10-Joule Starter plan.
  const freeTier       = getLastByTier("free")
    ?? getAllByTier("starter").find(p => p.numberOfCoins === 10)
    ?? getAllByTier("starter")[0];
  const starterTier    = getLastByTier("starter");
  const creatorTier    = getLastByTier("creator");
  const enterpriseTier = getLastByTier("enterprise");

  const starterOptions    = useMemo(() => buildPlanOptions(getAllByTier("starter")), [plans]);
  const creatorOptions    = useMemo(() => buildPlanOptions(getAllByTier("creator")), [plans]);
  const enterpriseOptions  = useMemo(() => buildPlanOptions(getAllByTier("enterprise")), [plans]);

  useEffect(() => {
    if (starterOptions.length > 0 && starterIdx === -1) {
      setStarterIdx(starterOptions.length - 1);
    }
  }, [starterOptions, starterIdx]);

  useEffect(() => {
    if (creatorOptions.length > 0 && creatorIdx === -1) {
      setCreatorIdx(creatorOptions.length - 1);
    }
  }, [creatorOptions, creatorIdx]);

  useEffect(() => {
    if (enterpriseOptions.length > 0 && enterpriseIdx === -1) {
      setEnterpriseIdx(enterpriseOptions.length - 1);
    }
  }, [enterpriseOptions, enterpriseIdx]);

  const activeStarterCoins = starterIdx !== -1 && starterOptions[starterIdx]
    ? starterOptions[starterIdx].coins
    : (starterOptions[starterOptions.length - 1]?.coins ?? 500);

  const activeCreatorCoins = creatorIdx !== -1 && creatorOptions[creatorIdx]
    ? creatorOptions[creatorIdx].coins
    : (creatorOptions[creatorOptions.length - 1]?.coins ?? 5000);

  const activeEnterpriseCoins = enterpriseIdx !== -1 && enterpriseOptions[enterpriseIdx]
    ? enterpriseOptions[enterpriseIdx].coins
    : (enterpriseOptions[enterpriseOptions.length - 1]?.coins ?? 50000);

  const freeFeatures = [
    { text: "10 FREE Joules on signup", included: true },
    { text: "List prompts and assets", included: true },
    { text: "List public AI apps", included: true },
    { text: "Apply unlimited bounties", included: true },
    { text: "Ad-free experience", included: true },
    { text: "Access to all AI models", included: false },
    { text: "Priority listing & featured", included: false },
    { text: "Advanced analytics dashboard", included: false },
    { text: "API access for integrations", included: false },
  ];

  // Logged-in users have already claimed the signup bonus, so swap that line for
  // "Community Support" and present the card as a normal purchasable plan.
  const freeFeaturesLoggedIn = freeFeatures.map(f =>
    /on signup/i.test(f.text) ? { text: "Community Support", included: true } : f
  );

  const makeFeatures = (plan: Plan, extras: { text:string; included:boolean }[] = []) =>
    [...formatBenefits(plan.benefits), ...extras].slice(0, 10);

  const enterpriseFeatures = [
    { text: "AI Consulting Services", included: true },
    { text: "Branding Assets Creation", included: true },
    { text: "Lead Generations", included: true },
    { text: "AI App APIs and UI Integrations", included: true },
    { text: "Unlimited Private AI Apps", included: true },
    { text: "Custom AI Models and Apps", included: true },
    { text: "Fine Tune Your Models", included: true },
    { text: "Business Process Automation", included: true },
    { text: "Dedicated Support", included: true },
  ];

  // While the plans load, show the same skeleton the route's loading.tsx uses.
  // The full-screen logo overlay that used to sit here blurred the whole page
  // and read as the page being broken rather than loading.
  if (loading) return <PricingSkeleton />;

  return (
    <>
      <style>{`
        @keyframes shine-rotate {
          from { transform: translate(-50%,-50%) rotate(0deg); }
          to   { transform: translate(-50%,-50%) rotate(360deg); }
        }
        .shine-spin { animation: shine-rotate 4s linear infinite; transform-origin: 0 0; }
        @keyframes tag-swing {
          0% { transform: rotate(-4deg); }
          50% { transform: rotate(4deg); }
          100% { transform: rotate(-4deg); }
        }
        @keyframes shimmer-sweep {
          0% { transform: translateX(-150%) skewX(-25deg); }
          100% { transform: translateX(150%) skewX(-25deg); }
        }
        @keyframes orb-pulse-free {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.82; }
          50% { transform: scale(1.1) translate(-6px, 6px); opacity: 0.95; }
        }
        @keyframes orb-pulse-starter {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.82; }
          50% { transform: scale(1.12) translate(6px, -6px); opacity: 0.98; }
        }
        @keyframes orb-pulse-creator {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.82; }
          50% { transform: scale(1.1) translate(-4px, -8px); opacity: 0.98; }
        }
        @keyframes orb-pulse-enterprise {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.82; }
          50% { transform: scale(1.12) translate(8px, 6px); opacity: 0.98; }
        }
        .shimmer-card-glare {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.0) 20%,
            rgba(255, 255, 255, 0.28) 45%,
            rgba(255, 255, 255, 0.45) 50%,
            rgba(255, 255, 255, 0.28) 55%,
            rgba(255, 255, 255, 0.0) 80%,
            transparent 100%
          );
          transform: translateX(-150%) skewX(-25deg);
          pointer-events: none;
          z-index: 2;
        }
        .pricing-guide-shell {
          max-width: 1360px;
          margin: 0 auto;
          padding: 0 32px 80px;
          position: relative;
          overflow: hidden;
          border-radius: 32px;
        }
        .pricing-guide-frame {
          background: transparent;
          border: none;
          border-radius: 28px;
          padding: 0;
          box-shadow: none;
        }
        .pricing-guide-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .pricing-guide-note {
          display: inline-flex;
          align-items: center;
          border-radius: 999px;
          padding: 10px 16px;
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.74);
          background: rgba(255,255,255,0.04);
          font-size: 13px;
          font-weight: 700;
        }
        .pricing-guide-toggle {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .pricing-guide-toggle span {
          padding: 9px 16px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
          color: rgba(255,255,255,0.58);
        }
        .pricing-guide-toggle .is-active {
          background: #6385be;
          color: #fff;
          box-shadow: 0 8px 18px rgba(99,133,190,0.24);
        }
        .pricing-guide-section {
          margin-top: 22px;
          border: none;
          border-radius: 0;
          overflow: visible;
          background: transparent;
        }
        .pricing-guide-title {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 4px 12px;
          font-size: 14.5px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.75);
          border-bottom: none;
          background: transparent;
        }
        .pricing-guide-content {
          overflow-x: auto;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 22px;
          background: rgba(255,255,255,0.03);
          margin-top: 8px;
        }
        .pricing-guide-content table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 0;
          min-width: 920px;
          background: transparent;
          table-layout: fixed;
        }
        .pricing-guide-content thead th {
          padding: 14px 12px;
          text-align: center;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.7);
          background: rgba(255,255,255,0.02);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          vertical-align: top;
        }
        .pricing-guide-content thead th:first-child,
        .pricing-guide-content thead th:nth-child(2) {
          text-align: left;
        }
        .pricing-guide-content thead th:first-child,
        .pricing-guide-content tbody td:first-child {
          width: 28%;
        }
        .pricing-guide-content thead th:nth-child(2),
        .pricing-guide-content tbody td:nth-child(2) {
          width: 12%;
        }
        .pricing-guide-content thead th:nth-child(2) {
          text-align: center;
          padding-left: 0;
          padding-right: 0;
        }
        .pricing-guide-content thead th:nth-child(3),
        .pricing-guide-content thead th:nth-child(4),
        .pricing-guide-content thead th:nth-child(5),
        .pricing-guide-content thead th:nth-child(6),
        .pricing-guide-content tbody td:nth-child(3),
        .pricing-guide-content tbody td:nth-child(4),
        .pricing-guide-content tbody td:nth-child(5),
        .pricing-guide-content tbody td:nth-child(6) {
          width: 15%;
        }
        .pricing-guide-content thead .th-free,
        .pricing-guide-content thead .th-s,
        .pricing-guide-content thead .th-c,
        .pricing-guide-content thead .th-e {
          color: #ffffff;
          background: rgba(255,255,255,0.02);
        }
        .pricing-guide-content thead .th-free,
        .pricing-guide-content thead .th-s,
        .pricing-guide-content thead .th-c,
        .pricing-guide-content thead th:first-child,
        .pricing-guide-content thead th:nth-child(2) {
          font-size: 12px;
          line-height: 1.2;
        }
        .pricing-guide-content tbody td {
          padding: 12px;
          text-align: center;
          color: rgba(255,255,255,0.68);
          vertical-align: middle;
          font-size: 12.5px;
          background: transparent;
          background-clip: padding-box;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .pricing-guide-content tbody td:first-child {
          text-align: left;
          color: #ffffff;
          font-weight: 700;
        }
        .pricing-guide-content tbody td:nth-child(2) {
          text-align: center;
          color: rgba(255,255,255,0.58);
        }
        .pricing-guide-content thead th:nth-child(3),
        .pricing-guide-content tbody td:nth-child(3) {
          color: rgba(255,255,255,0.78);
          border-left: 1px solid rgba(255,255,255,0.06);
        }
        .pricing-guide-content thead th:nth-child(4),
        .pricing-guide-content tbody td:nth-child(4) {
          color: rgba(255,255,255,0.78);
          border-left: 1px solid rgba(255,255,255,0.06);
        }
        .pricing-guide-content thead th:nth-child(5),
        .pricing-guide-content tbody td:nth-child(5) {
          color: rgba(255,255,255,0.78);
          border-left: 1px solid rgba(255,255,255,0.06);
        }
        .pricing-guide-content thead th:nth-child(6),
        .pricing-guide-content tbody td:nth-child(6) {
          color: rgba(255,255,255,0.78);
          border-left: 1px solid rgba(255,255,255,0.06);
          border-right: 1px solid rgba(255,255,255,0.06);
        }
        .pricing-guide-content tbody td:nth-child(3) {
          background: transparent;
        }
        .pricing-guide-content tbody td:nth-child(4) {
          background: transparent;
        }
        .pricing-guide-content tbody td:nth-child(5) {
          background: transparent;
        }
        .pricing-guide-content tbody td:nth-child(6) {
          background: transparent;
        }
        .pricing-guide-content thead th:nth-child(3),
        .pricing-guide-content thead th:nth-child(4),
        .pricing-guide-content thead th:nth-child(5),
        .pricing-guide-content thead th:nth-child(6) {
          border-radius: 0;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          padding-top: 14px;
          padding-bottom: 14px;
        }
        .pricing-guide-content .sub {
          display: block;
          margin-top: 4px;
          color: rgba(255,255,255,0.36);
          font-size: 10.5px;
          font-weight: 500;
        }
        .pricing-guide-content tbody td:nth-child(3) .sub { color: rgba(255,250,246,0.72); }
        .pricing-guide-content tbody td:nth-child(4) .sub { color: rgba(125,68,103,0.82); }
        .pricing-guide-content tbody td:nth-child(5) .sub { color: rgba(243,248,255,0.82); }
        .pricing-guide-content tbody td:nth-child(6) .sub { color: rgba(73,54,140,0.72); }
        .pricing-guide-content .cost {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 4px 10px;
          background: rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.8);
          font-size: 11px;
          font-weight: 700;
        }
        .pricing-guide-content .free-tag { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.75); }
        .pricing-guide-content .earn-tag { background: rgba(255, 228, 181, 0.14); color: #f5b348; }
        .pricing-guide-content .vf,
        .pricing-guide-content .vs,
        .pricing-guide-content .vc,
        .pricing-guide-content .ve { color: rgba(255,255,255,0.82); font-weight: 800; }
        .pricing-guide-content .dash {
          display: inline-flex; align-items: center; justify-content: center;
          width: 20px; height: 20px; border-radius: 50%;
          background: rgba(255,255,255,0.07);
          color: rgba(255,255,255,0.9); font-size: 13px; font-weight: 900;
          line-height: 1;
        }
        .pricing-guide-content .formula,
        .pricing-guide-content .note {
          margin: 18px;
          border-radius: 18px;
          padding: 14px 16px;
          font-size: 12.5px;
          line-height: 1.7;
        }
        .pricing-guide-content .formula {
          background: rgba(99,133,190,0.08);
          border: 1px dashed rgba(99,133,190,0.24);
          color: rgba(255,255,255,0.72);
        }
        .pricing-guide-content .note {
          background: rgba(106,70,216,0.08);
          border: 1px solid rgba(106,70,216,0.18);
          color: rgba(255,255,255,0.72);
        }
        .pricing-guide-content .formula strong,
        .pricing-guide-content .note strong {
          color: #ffffff;
        }
        .pricing-guide-content .earn-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          padding: 0 18px 18px;
        }
        .pricing-guide-content .earn-card {
          border-radius: 18px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          padding: 16px;
          box-shadow: none;
        }
        .pricing-guide-content .earn-card h4 {
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 10px;
          color: #6385be;
        }
        .pricing-guide-content .earn-card ul {
          list-style: none;
          font-size: 12px;
          color: rgba(255,255,255,0.7);
          line-height: 1.9;
          padding: 0;
          margin: 0;
        }
        .pricing-guide-content .earn-card ul li::before {
          content: "";
        }
        .coin-inline {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 11px;
          height: 11px;
          margin: 0 2px;
          vertical-align: -1px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35));
          transform: translateY(1px);
        }
        .coin-inline img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transform: rotate(-12deg);
          display: inline-block;
        }
        .pricing-guide-content .plan-count {
          display: block;
          margin-top: 8px;
          font-size: 16px;
          line-height: 1.1;
          font-weight: 800;
          color: rgba(255,255,255,0.96);
        }
        .plan-count .coin-inline {
          width: 15px;
          height: 15px;
          margin-left: 4px;
          margin-right: 0;
          transform: translateY(2px);
        }
        .pricing-guide-content .th-suffix {
          display: inline-block;
          font-size: 11px;
          opacity: 0.6;
          font-weight: 600;
          margin-left: 4px;
          vertical-align: middle;
        }

        .pricing-cards-shell {
          position: relative;
          z-index: 1;
          max-width: 1300px;
          margin: 0 auto;
          padding: 0 32px 80px;
        }
        .pricing-cards-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
          align-items: start;
        }
        .pricing-hero {
          position: relative;
          z-index: 1;
          text-align: center;
          padding: 80px 24px 40px;
        }
        .plans-heading {
          position: relative;
          z-index: 1;
          text-align: center;
          padding-top: 15px;
          margin-bottom: 40px;
        }
        .referral-banner-shell {
          position: relative;
          z-index: 1;
          max-width: 960px;
          margin: 0 auto 40px;
          padding: 0 24px;
        }
        .business-contact-shell {
          position: relative;
          z-index: 1;
          max-width: 960px;
          margin: 0 auto;
          padding: 0 24px 80px;
        }
        .business-contact-card {
          background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%);
          border: 1px solid rgba(255,255,255,0.08);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-radius: 24px;
          padding: 48px 0;
          text-align: center;
          position: relative;
          overflow: hidden;
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.4), inset 0 0 12px rgba(255,255,255,0.02);
        }
        :root {
          --card-3d-x: 2px;
          --card-3d-y: 3px;
          --card-hover-x: -5px;
          --card-hover-y: -10px;
        }
        .card-feature-text {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        /* Swiper Styles */
        .mobile-swiper-container {
          display: flex;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
          -webkit-overflow-scrolling: touch;
          padding-left: 10vw;
          padding-right: 10vw;
          gap: 21px;
          position: relative;
          z-index: 10;
          padding-top: 20px;
          padding-bottom: 30px;
        }
        .mobile-swiper-container::-webkit-scrollbar {
          display: none;
        }
        .mobile-swiper-card-wrapper {
          flex: 0 0 80vw;
          scroll-snap-align: center;
          position: relative;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        .mobile-swiper-card-wrapper.inactive {
          transform: scale(1);
          opacity: 1;
        }
        
        .pricing-cards-desktop-wrapper {
          display: block;
        }
        .pricing-cards-mobile-wrapper {
          display: none;
        }

        @media (max-width: 1200px) {
          .pricing-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px;
          }
          .pricing-cards-shell {
            padding: 0 24px 60px;
          }
        }
        @media (max-width: 768px) {
          :root {
            --card-3d-x: 0px;
            --card-3d-y: 1.5px;
            --card-hover-x: 0px;
            --card-hover-y: -6px;
          }
          .pricing-cards-desktop-wrapper {
            display: none !important;
          }
          .pricing-cards-mobile-wrapper {
            display: block !important;
          }
          .card-feature-text {
            white-space: normal;
            word-break: break-word;
          }
          .pricing-cards-grid {
            grid-template-columns: repeat(1, minmax(0, 1fr));
            gap: 40px;
            max-width: 420px;
            width: 100%;
            margin: 0 auto;
          }
          .pricing-cards-shell {
            padding: 0 12px 60px;
          }
          .pricing-hero {
            padding: 100px 14px 24px;
          }
          .plans-heading {
            margin-bottom: 32px;
            padding-top: 12px;
          }
          .referral-banner-shell {
            padding: 0 12px;
          }
          .business-contact-shell {
            padding: 0 12px 60px;
            max-width: 100% !important;
            margin: 0 !important;
          }
          .business-contact-card {
            padding: 36px 0;
          }
          .pricing-guide-shell {
            padding: 0 12px 60px;
            max-width: 100% !important;
            margin: 0 !important;
          }
          .pricing-guide-content .earn-grid {
            grid-template-columns: repeat(1, minmax(0, 1fr));
            gap: 12px;
          }
        }
      `}</style>

      <div style={{ background:pageBg, minHeight:"100vh", fontFamily:"'Inter','Outfit',sans-serif", position:"relative", overflow:"hidden", isolation:"isolate", zIndex:0 }}>

        {/* Global SVG gradients for corner tags */}
        <svg style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }} aria-hidden="true">
          <defs>
            <linearGradient id="tagGradient-free" x1="3" y1="2" x2="27" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="tagGradient-starter" x1="3" y1="2" x2="27" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="tagGradient-creator" x1="3" y1="2" x2="27" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="tagGradient-enterprise" x1="3" y1="2" x2="27" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
          </defs>
        </svg>

        {/* Large ambient glowing lights in the background of the page */}
        <div style={{
          position: "absolute",
          top: "-5%",
          left: "-10%",
          width: "40vw",
          height: "40vw",
          background: "radial-gradient(circle, rgba(99,133,190,0.05) 0%, transparent 70%)",
          filter: "blur(100px)",
          pointerEvents: "none",
          zIndex: 0
        }} />
        <div style={{
          position: "absolute",
          top: "25%",
          right: "-10%",
          width: "35vw",
          height: "35vw",
          background: "radial-gradient(circle, rgba(236,72,153,0.04) 0%, transparent 70%)",
          filter: "blur(100px)",
          pointerEvents: "none",
          zIndex: 0
        }} />
        <div style={{
          position: "absolute",
          bottom: "10%",
          left: "-10%",
          width: "38vw",
          height: "38vw",
          background: "radial-gradient(circle, rgba(106,70,216,0.04) 0%, transparent 70%)",
          filter: "blur(100px)",
          pointerEvents: "none",
          zIndex: 0
        }} />

        {/* Hero */}
        <div className="pricing-hero">
          <h1 style={{ margin:0, color:"#fff", fontSize:"clamp(2.4rem,5vw,3.8rem)", fontWeight:900, lineHeight:1.1, textShadow: "0 0 30px rgba(255,255,255,0.1)" }}>
            Start Free Today
          </h1>
          <p style={{ margin:"12px 0 0", color:"rgba(255,255,255,0.5)", fontSize:16, fontWeight:500 }}>
            Pay as you go later
          </p>
        </div>

        {/* Referral Banner */}
        <div className="referral-banner-shell">
          <ReferralBanner
            ctaText={user ? "Start Referring" : "Sign In to Refer"}
            onCtaClick={() => user ? router.push("/dashboard/refer-and-earn") : openModal("signin")}
          />
        </div>

        {/* Plans Heading */}
        <div className="plans-heading">
          <h2 style={{ color: "#fff", fontSize: "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 800, margin: 0, textShadow: "0 0 20px rgba(255,255,255,0.05)" }}>
            Choose The Plan
          </h2>
        </div>

        {/* 4 Cards - Desktop Wrapper */}
        <div className="pricing-cards-desktop-wrapper pricing-cards-shell">
          <div className="pricing-cards-grid">

            {/* FREE */}
            <PricingTicketCard
              tierKey="free"
              badge={user ? "Starter" : "Free"}
              price={user && freeTier ? `$${calcPrice(freeTier).toFixed(2)}` : "$0"}
              priceSub="10 Joules"
              features={user ? freeFeaturesLoggedIn : freeFeatures}
              ctaLabel={user ? "Buy now" : "Signup"}
              badgeBgOverride={user ? "rgba(255, 255, 255, 0.16)" : undefined}
              onCta={(plan) => {
                if (!user) { router.push("/sign-up?from=/pricing"); return; }
                const t = plan || freeTier;
                if (t) handlePayClick(t);
              }}
              disabled={userLoading}
            />

            {/* STARTER */}
            <PricingTicketCard
              tierKey="starter" badge="Starter"
              price={starterTier ? `$${calcPrice(starterTier).toFixed(2)}` : "$5.00"}
              originalPrice={starterTier ? (() => { const orig = calcOriginalPrice(starterTier)!.toFixed(2); const curr = calcPrice(starterTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$5.88"}
              priceSub={starterTier ? `${starterTier.numberOfCoins.toLocaleString()} Joules` : "500 Joules"}
              planOptions={starterOptions.length > 1 ? starterOptions : undefined}
              selectedIdx={starterIdx}
              onSelectIdx={setStarterIdx}
              features={[
                { text: "List Unlimited Prompts/Assets", included: true },
                { text: "List Unlimited AI Apps (Rapps)", included: true },
                { text: "Create Unlimited Private AI Apps", included: true },
                { text: "Create and Apply Unlimited Bounties", included: true },
                { text: "Access Unlimited Models", included: true },
                { text: "Community Support", included: true },
                { text: "Priority listing & featured", included: false },
                { text: "Advanced analytics dashboard", included: false },
                { text: "API access for integrations", included: false },
              ]}
              ctaLabel="Buy now"
              onCta={(plan) => { const t = plan || starterTier; if (t) handlePayClick(t); else openModal("signin"); }}
              disabled={userLoading}
            />

            {/* CREATOR */}
            <PricingTicketCard
              tierKey="creator" badge="Creator"
              price={creatorTier ? `$${calcPrice(creatorTier).toFixed(2)}` : "$50.00"}
              originalPrice={creatorTier ? (() => { const orig = calcOriginalPrice(creatorTier)!.toFixed(2); const curr = calcPrice(creatorTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$58.82"}
              priceSub={creatorTier ? `${creatorTier.numberOfCoins.toLocaleString()} Joules` : "5000 Joules"}
              planOptions={creatorOptions.length > 1 ? creatorOptions : undefined}
              selectedIdx={creatorIdx}
              onSelectIdx={setCreatorIdx}
              features={[
                { text: "Everything in Starter Tier", included: true },
                { text: "Priority Listing & Featured Spots", included: true },
                { text: "Advanced Analytics Dashboard", included: true },
                { text: "API Access for Integrations", included: true },
                { text: "Priority Community Support", included: true },
                { text: "Custom Branding Options", included: true },
                { text: "Bulk Operations & Automation", included: true },
                { text: "Custom AI models & fine-tuning", included: false },
                { text: "Dedicated support & SLA", included: false },
              ]}
              ctaLabel="Buy now"
              onCta={(plan) => { const t = plan || creatorTier; if (t) handlePayClick(t); else openModal("signin"); }}
              disabled={userLoading}
            />

            {/* ENTERPRISE */}
            <PricingTicketCard
              tierKey="enterprise" badge="Enterprise"
              price={enterpriseTier ? `$${calcPrice(enterpriseTier).toFixed(2)}` : "$500.00"}
              originalPrice={enterpriseTier ? (() => { const orig = calcOriginalPrice(enterpriseTier)!.toFixed(2); const curr = calcPrice(enterpriseTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$588.24"}
              discount={enterpriseTier ? getPlanDiscount(enterpriseTier) : 15}
              priceSub={enterpriseTier ? `${enterpriseTier.numberOfCoins.toLocaleString()} Joules` : "50000 Joules"}
              planOptions={enterpriseOptions.length > 1 ? enterpriseOptions : undefined}
              selectedIdx={enterpriseIdx}
              onSelectIdx={setEnterpriseIdx}
              features={enterpriseFeatures}
              ctaLabel="Buy now"
              onCta={(plan) => { const t = plan || enterpriseTier; if (t) handlePayClick(t); else openModal("signin"); }}
              disabled={userLoading}
            />
          </div>
        </div>

        {/* 4 Cards - Mobile Swiper Wrapper */}
        <div className="pricing-cards-mobile-wrapper" style={{ position: "relative", width: "100%", overflow: "hidden", paddingBottom: 24 }}>
          {/* Floating Left Arrow */}
          {activeCardIdx > 0 && (
            <button 
              onClick={() => scrollToCard(activeCardIdx - 1)}
              style={{
                position: "absolute",
                left: "4vw",
                top: 233, // Aligns perfectly with the ticket notch (20px padding + 198px card top + 15px half notch)
                transform: "translateY(-50%)",
                zIndex: 30,
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.22)", // Stronger whiting effect
                border: "1px solid rgba(255, 255, 255, 0.45)", // Stronger white edge
                color: "#ffffff", // White icon
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                boxShadow: "0 4px 12px rgba(255, 255, 255, 0.15)", // Stronger whiting glow
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          {/* Floating Right Arrow */}
          {activeCardIdx < 3 && (
            <button 
              onClick={() => scrollToCard(activeCardIdx + 1)}
              style={{
                position: "absolute",
                right: "4vw",
                top: 233, // Aligns perfectly with the ticket notch
                transform: "translateY(-50%)",
                zIndex: 30,
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.22)", // Stronger whiting effect
                border: "1px solid rgba(255, 255, 255, 0.45)", // Stronger white edge
                color: "#ffffff", // White icon
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                boxShadow: "0 4px 12px rgba(255, 255, 255, 0.15)", // Stronger whiting glow
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          {/* Swiper Scroll Container */}
          <div 
            ref={scrollRef} 
            onScroll={handleScroll}
            className="mobile-swiper-container"
          >
            {/* Card 0: FREE */}
            <div className={`mobile-swiper-card-wrapper ${activeCardIdx !== 0 ? "inactive" : ""}`}>
              <PricingTicketCard
                tierKey="free"
                badge={user ? "Starter" : "Free"}
                price={user && freeTier ? `$${calcPrice(freeTier).toFixed(2)}` : "$0"}
                priceSub="10 Joules"
                features={user ? freeFeaturesLoggedIn : freeFeatures}
                ctaLabel={user ? "Buy now" : "Signup"}
                badgeBgOverride={user ? "rgba(255, 255, 255, 0.16)" : undefined}
                onCta={(plan) => {
                  if (!user) { router.push("/sign-up?from=/pricing"); return; }
                  const t = plan || freeTier;
                  if (t) handlePayClick(t);
                }}
                disabled={userLoading}
              />
            </div>

            {/* Card 1: STARTER */}
            <div className={`mobile-swiper-card-wrapper ${activeCardIdx !== 1 ? "inactive" : ""}`}>
              <PricingTicketCard
                tierKey="starter" badge="Starter"
                price={starterTier ? `$${calcPrice(starterTier).toFixed(2)}` : "$5.00"}
                originalPrice={starterTier ? (() => { const orig = calcOriginalPrice(starterTier)!.toFixed(2); const curr = calcPrice(starterTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$5.88"}
                priceSub={starterTier ? `${starterTier.numberOfCoins.toLocaleString()} Joules` : "500 Joules"}
                planOptions={starterOptions.length > 1 ? starterOptions : undefined}
                selectedIdx={starterIdx}
                onSelectIdx={setStarterIdx}
                features={[
                  { text: "List Unlimited Prompts/Assets", included: true },
                  { text: "List Unlimited AI Apps (Rapps)", included: true },
                  { text: "Create Unlimited Private AI Apps", included: true },
                  { text: "Create and Apply Unlimited Bounties", included: true },
                  { text: "Access Unlimited Models", included: true },
                  { text: "Community Support", included: true },
                  { text: "Priority listing & featured", included: false },
                  { text: "Advanced analytics dashboard", included: false },
                  { text: "API access for integrations", included: false },
                ]}
                ctaLabel="Buy now"
                onCta={(plan) => { const t = plan || starterTier; if (t) handlePayClick(t); else openModal("signin"); }}
                disabled={userLoading}
              />
            </div>

            {/* Card 2: CREATOR */}
            <div className={`mobile-swiper-card-wrapper ${activeCardIdx !== 2 ? "inactive" : ""}`}>
              <PricingTicketCard
                tierKey="creator" badge="Creator"
                price={creatorTier ? `$${calcPrice(creatorTier).toFixed(2)}` : "$50.00"}
                originalPrice={creatorTier ? (() => { const orig = calcOriginalPrice(creatorTier)!.toFixed(2); const curr = calcPrice(creatorTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$58.82"}
                priceSub={creatorTier ? `${creatorTier.numberOfCoins.toLocaleString()} Joules` : "5000 Joules"}
                planOptions={creatorOptions.length > 1 ? creatorOptions : undefined}
                selectedIdx={creatorIdx}
                onSelectIdx={setCreatorIdx}
                features={[
                  { text: "Everything in Starter Tier", included: true },
                  { text: "Priority Listing & Featured Spots", included: true },
                  { text: "Advanced Analytics Dashboard", included: true },
                  { text: "API Access for Integrations", included: true },
                  { text: "Priority Community Support", included: true },
                  { text: "Custom Branding Options", included: true },
                  { text: "Bulk Operations & Automation", included: true },
                  { text: "Custom AI models & fine-tuning", included: false },
                  { text: "Dedicated support & SLA", included: false },
                ]}
                ctaLabel="Buy now"
                onCta={(plan) => { const t = plan || creatorTier; if (t) handlePayClick(t); else openModal("signin"); }}
                disabled={userLoading}
              />
            </div>

            {/* Card 3: ENTERPRISE */}
            <div className={`mobile-swiper-card-wrapper ${activeCardIdx !== 3 ? "inactive" : ""}`}>
              <PricingTicketCard
                tierKey="enterprise" badge="Enterprise"
                price={enterpriseTier ? `$${calcPrice(enterpriseTier).toFixed(2)}` : "$500.00"}
                originalPrice={enterpriseTier ? (() => { const orig = calcOriginalPrice(enterpriseTier)!.toFixed(2); const curr = calcPrice(enterpriseTier).toFixed(2); return orig !== curr ? `$${orig}` : undefined; })() : "$588.24"}
                discount={enterpriseTier ? getPlanDiscount(enterpriseTier) : 15}
                priceSub={enterpriseTier ? `${enterpriseTier.numberOfCoins.toLocaleString()} Joules` : "50000 Joules"}
                planOptions={enterpriseOptions.length > 1 ? enterpriseOptions : undefined}
                selectedIdx={enterpriseIdx}
                onSelectIdx={setEnterpriseIdx}
                features={enterpriseFeatures}
                ctaLabel="Buy now"
                onCta={(plan) => { const t = plan || enterpriseTier; if (t) handlePayClick(t); else openModal("signin"); }}
                disabled={userLoading}
              />
            </div>
          </div>

          {/* Swiper Pagination Dots */}
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToCard(i)}
                style={{
                  width: activeCardIdx === i ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  background: activeCardIdx === i ? "#fff" : "rgba(255, 255, 255, 0.3)",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>

        <div className="pricing-guide-shell" style={{ position:"relative", zIndex: isGuideModalOpen ? 999999 : 1 }}>
          <div className="pricing-guide-frame" style={{ position: "relative" }}>
            
            {/* Glowing background orbs for Compare Plans section */}
            <div style={{
              position: "absolute",
              top: "15%",
              left: "5%",
              width: "380px",
              height: "380px",
              background: "radial-gradient(circle, rgba(99,133,190,0.07) 0%, transparent 70%)",
              filter: "blur(80px)",
              borderRadius: "50%",
              zIndex: -1,
              pointerEvents: "none"
            }} />
            <div style={{
              position: "absolute",
              bottom: "15%",
              right: "5%",
              width: "380px",
              height: "380px",
              background: "radial-gradient(circle, rgba(106,70,216,0.06) 0%, transparent 70%)",
              filter: "blur(80px)",
              borderRadius: "50%",
              zIndex: -1,
              pointerEvents: "none"
            }} />

            <div className="plans-heading">
              <h2 style={{ color: "#fff", fontSize: "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 800, margin: 0, textShadow: "0 0 20px rgba(255,255,255,0.05)" }}>
                Compare Plans
              </h2>
            </div>

            <JoulesGuide
              starterCoins={activeStarterCoins}
              creatorCoins={activeCreatorCoins}
              enterpriseCoins={activeEnterpriseCoins}
              onModalOpenChange={setIsGuideModalOpen}
            />
          </div>
        </div>

        {/* Business Contact */}
        <div className="business-contact-shell" style={{ position: "relative", zIndex: isGuideModalOpen ? 0 : 1 }}>
          <div className="business-contact-card">
            {/* Top-right corner radial glow matching other cards */}
            <div style={{
              position: "absolute",
              inset: 0,
              borderRadius: 24,
              overflow: "hidden",
              pointerEvents: "none",
              zIndex: 0,
            }}>
              <div style={{
                position: "absolute",
                inset: 0,
                background: "radial-gradient(circle at top right, rgba(106, 70, 216, 0.16), transparent 38%)",
              }} />
            </div>
            <div style={{ position:"relative", zIndex: 1 }}>
              <h2 style={{ color:"#fff", fontSize:"clamp(1.6rem,3vw,2.2rem)", fontWeight:800, margin:"0 0 12px", textShadow: "0 0 15px rgba(255,255,255,0.1)" }}>
                For Business Inquiries
              </h2>
              <p style={{ color:"rgba(255,255,255,0.6)", fontSize:15, maxWidth:520, margin:"0 auto 28px", fontWeight: 500 }}>
                Need a custom solution? Contact our team to discuss enterprise plans and special pricing.
              </p>
              <button onClick={() => setIsContactModalOpen(true)} style={{
                background:"linear-gradient(90deg,#5346FF,#9D39FF)", color:"#fff",
                fontWeight:800, fontSize:15, padding:"13px 36px", borderRadius:12,
                border:"none", cursor:"pointer", boxShadow:"0 6px 24px rgba(83,70,255,0.4)",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(83,70,255,0.6)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(83,70,255,0.4)"; }}
              >Write to us</button>
            </div>
          </div>
        </div>

      </div>

      <PricingContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </>
  );
};

export default PricingPage;
