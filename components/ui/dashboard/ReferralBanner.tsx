"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Gift, Sparkles, Zap } from "lucide-react";
import Image from "next/image";

interface BannerConfig {
  referrerRewardCalcType: "fixed" | "percentage";
  baseReward: number;
  referrerRewardPercentage: number;
  refereeBonusCalcType: "fixed" | "percentage";
  refereeBonusPercentage: number;
  refereeBonusFixedAmount: number;
  refereeBonusType: "first_purchase" | "every_purchase" | "first_n_purchases";
  refereeBonusMaxCount: number;
}

const DEFAULT_CONFIG: BannerConfig = {
  referrerRewardCalcType: "fixed",
  baseReward: 25,
  referrerRewardPercentage: 10,
  refereeBonusCalcType: "percentage",
  refereeBonusPercentage: 10,
  refereeBonusFixedAmount: 25,
  refereeBonusType: "first_purchase",
  refereeBonusMaxCount: 1,
};

interface ReferralBannerProps {
  ctaText?: string;
  onCtaClick?: () => void;
  className?: string;
}

export default function ReferralBanner({
  ctaText = "Start Referring",
  onCtaClick,
  className,
}: ReferralBannerProps) {
  const [config, setConfig] = useState<BannerConfig>(DEFAULT_CONFIG);
  const [hov, setHov] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/referral-stats`,
          { method: "GET", credentials: "include" }
        );
        if (res.ok) {
          const { data } = await res.json();
          if (data?.currentConfig) {
            setConfig({
              referrerRewardCalcType: data.currentConfig.referrerRewardCalcType || "fixed",
              baseReward: data.currentConfig.baseReward || DEFAULT_CONFIG.baseReward,
              referrerRewardPercentage: data.currentConfig.referrerRewardPercentage || DEFAULT_CONFIG.referrerRewardPercentage,
              refereeBonusCalcType: data.currentConfig.refereeBonusCalcType || "percentage",
              refereeBonusPercentage: data.currentConfig.refereeBonusPercentage || DEFAULT_CONFIG.refereeBonusPercentage,
              refereeBonusFixedAmount: data.currentConfig.refereeBonusFixedAmount || DEFAULT_CONFIG.refereeBonusFixedAmount,
              refereeBonusType: data.currentConfig.refereeBonusType || DEFAULT_CONFIG.refereeBonusType,
              refereeBonusMaxCount: data.currentConfig.refereeBonusMaxCount || DEFAULT_CONFIG.refereeBonusMaxCount,
            });
          }
        }
      } catch {
        // use defaults silently
      }
    };
    fetchConfig();
  }, []);

  const referrerRewardText =
    config.referrerRewardCalcType === "percentage"
      ? `${config.referrerRewardPercentage}%`
      : `${config.baseReward}`;

  const refereeBonusText =
    config.refereeBonusCalcType === "percentage"
      ? `${config.refereeBonusPercentage}% Bonus`
      : `${config.refereeBonusFixedAmount} joules Bonus`;

  let bonusDurationText = "their first purchase";
  if (config.refereeBonusType === "every_purchase") {
    bonusDurationText = "every purchase";
  } else if (config.refereeBonusType === "first_n_purchases") {
    const c = config.refereeBonusMaxCount;
    bonusDurationText = c === 1 ? "their first purchase" : `their first ${c} purchases`;
  }

  // Callers (e.g. the pricing page) can override the action; the dashboard passes
  // nothing, so default to the Refer & Earn page instead of doing nothing.
  const handleClick = () => {
    if (onCtaClick) onCtaClick();
    else router.push("/dashboard/refer-and-earn");
  };

  return (
    <div
      className={`${className || ""} referral-banner-container`}
      onClick={handleClick}
    >
      <style>{`
        .referral-banner-container {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          background-color: #070010;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 20px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.05);
          transform: none;
          transition: all 0.3s ease;
          cursor: pointer;
          margin-bottom: 24px;
          font-family: 'Inter','Outfit',sans-serif;
          min-height: 90px;
        }
        .referral-banner-container:hover {
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 20px 40px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.15);
          transform: translateY(-2px);
        }
        
        .referral-banner-bg {
          position: absolute;
          top: 0; right: 0; bottom: 0;
          width: 60%;
          z-index: 0;
          mask-image: linear-gradient(to right, transparent 0%, black 20%);
          -webkit-mask-image: linear-gradient(to right, transparent 0%, black 20%);
          pointer-events: none;
          opacity: 0.8;
          transition: all 0.3s ease;
        }
        
        .referral-banner-bg img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center left;
        }
        
        .referral-banner-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          padding: 10px 24px;
          gap: 12px;
          flex-wrap: wrap;
          width: 100%;
          height: 100%;
        }
        
        .referral-banner-text-block {
          display: flex;
          align-items: flex-start;
          flex-direction: column;
          gap: 8px;
          flex: 1;
          min-width: 280px;
          max-width: 60%;
        }
        
        .referral-banner-sparkles-icon {
          width: 16px !important;
          height: 16px !important;
          color: #a78bfa;
        }
        
        .referral-banner-title {
          font-size: 18px;
          font-weight: 800;
          color: #fff;
        }
        
        .referral-banner-desc {
          font-size: 14px;
          color: rgba(255,255,255,0.7);
          margin: 0;
          line-height: 1.4;
        }
        
        .referral-banner-coin-icon {
          object-fit: contain;
          display: inline;
          width: 14px !important;
          height: 14px !important;
        }
        
        .referral-banner-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(90deg, #5346FF, #9D39FF);
          color: #fff;
          font-weight: 700;
          font-size: 13px;
          padding: 8px 18px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 16px rgba(83,70,255,0.4);
          transition: filter .18s, transform .18s;
          margin-top: 0;
        }
        .referral-banner-btn:hover {
          filter: brightness(1.1);
          transform: translateY(-1px);
        }
        
        .referral-banner-arrow-icon {
          width: 15px !important;
          height: 15px !important;
        }
        
        .referral-banner-br {
          display: block;
        }
        
        @media (max-width: 767px) {
          .referral-banner-container {
            min-height: 120px;
          }
          .referral-banner-bg {
            width: 44%;
            opacity: 1;
            mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.9) 15%, black 100%);
            -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.9) 15%, black 100%);
          }
          .referral-banner-bg img {
            object-position: right center;
          }
          .referral-banner-content {
            padding: 12px 14px;
            gap: 8px;
          }
          .referral-banner-text-block {
            min-width: unset;
            max-width: 58%;
            gap: 4px;
          }
          .referral-banner-sparkles-icon {
            width: 13px !important;
            height: 13px !important;
          }
          .referral-banner-title {
            font-size: 13.5px;
          }
          .referral-banner-desc {
            font-size: 10.5px;
            line-height: 1.3;
          }
          .referral-banner-coin-icon {
            width: 11px !important;
            height: 11px !important;
          }
          .referral-banner-btn {
            font-size: 11.5px;
            padding: 5px 12px;
            border-radius: 10px;
            margin-top: 4px;
          }
          .referral-banner-arrow-icon {
            width: 12px !important;
            height: 12px !important;
          }
          .referral-banner-br {
            display: none;
          }
        }
      `}</style>

      {/* Background Image */}
      <div className="referral-banner-bg">
        <img 
          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/referral-banner-fb025cc1d175.webp`} 
          alt="Refer and Earn" 
        />
      </div>

      {/* Glow blobs - original subtle blue/purple glows */}
      <div style={{
        position: "absolute", top: -40, left: -40,
        width: 180, height: 180, borderRadius: "50%",
        background: "rgba(83,70,255,0.15)", filter: "blur(60px)",
        pointerEvents: "none",
        zIndex: 0
      }} />
      <div style={{
        position: "absolute", bottom: -40, left: 60,
        width: 140, height: 140, borderRadius: "50%",
        background: "rgba(157,57,255,0.12)", filter: "blur(50px)",
        pointerEvents: "none",
        zIndex: 0
      }} />

      <div className="referral-banner-content">
        {/* Left — text */}
        <div className="referral-banner-text-block">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <Sparkles size={16} className="referral-banner-sparkles-icon" />
              <span className="referral-banner-title">
                Refer &amp; Earn Rewards
              </span>
            </div>
            <p className="referral-banner-desc">
              Invite friends and earn{" "}
              <span style={{ color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                {referrerRewardText}
                {config.referrerRewardCalcType === "fixed" && (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="J" width={14} height={14}
                    className="referral-banner-coin-icon"
                  />
                )}
                {config.referrerRewardCalcType === "percentage" ? " of purchase" : " Joules"}
              </span>
              <br className="referral-banner-br" />
              for every successful referral!
              <br className="referral-banner-br" />
              Your friends get a{" "}
              <span style={{ color: "#a78bfa", fontWeight: 600 }}>{refereeBonusText}</span>{" "}
              on {bonusDurationText} too.
            </p>
          </div>
          
          {/* CTA button */}
          <button
            onClick={e => { e.stopPropagation(); handleClick(); }}
            className="referral-banner-btn"
          >
            {ctaText}
            <ArrowRight size={15} className="referral-banner-arrow-icon" />
          </button>
        </div>
      </div>
    </div>
  );
}
