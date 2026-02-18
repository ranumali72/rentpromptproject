"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Gift, ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";

// Config type for the banner
interface BannerConfig {
  referrerRewardCalcType: 'fixed' | 'percentage';
  baseReward: number;
  referrerRewardPercentage: number;
  refereeBonusCalcType: 'fixed' | 'percentage';
  refereeBonusPercentage: number;
  refereeBonusFixedAmount: number;
  refereeBonusType: 'first_purchase' | 'every_purchase' | 'first_n_purchases';
  refereeBonusMaxCount: number;
}

const DEFAULT_CONFIG: BannerConfig = {
  referrerRewardCalcType: 'fixed',
  baseReward: 25,
  referrerRewardPercentage: 10,
  refereeBonusCalcType: 'percentage',
  refereeBonusPercentage: 10,
  refereeBonusFixedAmount: 25,
  refereeBonusType: 'first_purchase',
  refereeBonusMaxCount: 1,
};

interface ReferralBannerProps {
  ctaText?: string;
  onCtaClick?: () => void;
  className?: string;
}

export default function ReferralBanner({ ctaText = "Start Referring", onCtaClick, className }: ReferralBannerProps) {
  const [config, setConfig] = useState<BannerConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    // Fetch referral config for dynamic display
    const fetchConfig = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/referral-stats`, {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
          const { data } = await res.json();
          if (data?.currentConfig) {
            setConfig({
              referrerRewardCalcType: data.currentConfig.referrerRewardCalcType || 'fixed',
              baseReward: data.currentConfig.baseReward || DEFAULT_CONFIG.baseReward,
              referrerRewardPercentage: data.currentConfig.referrerRewardPercentage || DEFAULT_CONFIG.referrerRewardPercentage,
              refereeBonusCalcType: data.currentConfig.refereeBonusCalcType || 'percentage',
              refereeBonusPercentage: data.currentConfig.refereeBonusPercentage || DEFAULT_CONFIG.refereeBonusPercentage,
              refereeBonusFixedAmount: data.currentConfig.refereeBonusFixedAmount || DEFAULT_CONFIG.refereeBonusFixedAmount,
              refereeBonusType: data.currentConfig.refereeBonusType || DEFAULT_CONFIG.refereeBonusType,
              refereeBonusMaxCount: data.currentConfig.refereeBonusMaxCount || DEFAULT_CONFIG.refereeBonusMaxCount,
            });
          }
        }
      } catch (error) {
        // Silently fail, will use defaults
        console.error("Failed to fetch referral config for banner", error);
      }
    };
    
    fetchConfig();
  }, []);

  // Build display text based on calc types
  const referrerRewardText = config.referrerRewardCalcType === 'percentage'
    ? `${config.referrerRewardPercentage}%`
    : `${config.baseReward}`;
  
  const refereeBonusText = config.refereeBonusCalcType === 'percentage'
    ? `${config.refereeBonusPercentage}% Bonus`
    : `${config.refereeBonusFixedAmount} joules Bonus`;

  // Determine bonus duration text
  let bonusDurationText = 'their first purchase';
  if (config.refereeBonusType === 'every_purchase') {
    bonusDurationText = 'every purchase';
  } else if (config.refereeBonusType === 'first_n_purchases') {
    const count = config.refereeBonusMaxCount;
    bonusDurationText = count === 1 ? 'their first purchase' : `their first ${count} purchases`;
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-background p-4 md:p-6 shadow-lg mb-6">
      {/* Background Decor */}
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4 w-full md:w-auto">
          <div className="hidden md:flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/40">
            <Gift className="h-6 w-6" />
          </div>
          <div className="space-y-1 text-center md:text-left flex-1 min-w-0">
            <h3 className="text-lg font-bold tracking-tight text-white flex items-center justify-center md:justify-start gap-2">
              <Sparkles className="h-4 w-4 text-yellow-400 shrink-0" />
              Refer & Earn Rewards
            </h3>
            <p className="text-muted-foreground text-sm w-full whitespace-normal">
              Invite friends and earn <span className="text-white font-bold inline-flex items-center gap-1">
                {referrerRewardText}
                {config.referrerRewardCalcType === 'fixed' && (
                  <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="object-contain" />
                )}
                {config.referrerRewardCalcType === 'percentage' ? ' of purchase' : ' Credits'}
              </span> for every successful referral! Your friends get a <span className="text-indigo-300 font-semibold">{refereeBonusText}</span> on {bonusDurationText} too.
            </p>
          </div>
        </div>

        {onCtaClick ? (
          <Button 
            onClick={onCtaClick}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 font-semibold group whitespace-nowrap"
          >
            {ctaText}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        ) : (
          <Link href="/dashboard/refer-and-earn" prefetch>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 font-semibold group whitespace-nowrap">
              {ctaText}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
