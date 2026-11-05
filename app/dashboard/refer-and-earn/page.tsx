"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Calculator, Copy, Share2, Users, Wallet, Gift, Loader2, Trophy, Clock, BadgeCheck, Check, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import Image from "next/image";
import { cn } from "@/lib/utils";
import TopHeader from "@/components/ui/topheader";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

// Type definitions for config from backend
interface Milestone {
  referralCount: number;
  bonusAmount: number;
}

interface ReferralConfig {
  campaignName: string;
  // Referrer reward settings
  referrerRewardCalcType: 'fixed' | 'percentage';
  baseReward: number;
  referrerRewardPercentage: number;
  minimumPurchase: number;
  // Referee bonus settings
  refereeBonusEnabled: boolean;
  refereeBonusCalcType: 'fixed' | 'percentage';
  refereeBonusPercentage: number;
  refereeBonusFixedAmount: number;
  refereeBonusType: 'first_purchase' | 'every_purchase' | 'first_n_purchases';
  refereeBonusMaxCount: number;
  refereeBonusMinPurchase: number;
  // Milestones
  milestonesEnabled: boolean;
  milestones: Milestone[];
}

interface NextMilestone {
  current: number;
  target: number;
  bonus: number;
  percentage: number;
}

interface ReferralStats {
  referralCode: string;
  totalReferred: number;    // verified only (for milestone)
  totalReferrals: number;   // all including pending
  totalEarned: number;
  referralLink: string;
  config: ReferralConfig | null;
  nextMilestone: NextMilestone | null;
  /** This partner's referral offer (admin-configured), on top of the global programme; null when none. */
  referralOffer: {
    refereeBonus: number;
    referrerBonus: number;
    endsAt: string | null;
    remaining: number | null;
  } | null;
}

// Default config in case API doesn't return one
const DEFAULT_CONFIG: ReferralConfig = {
  campaignName: "Referral Program",
  referrerRewardCalcType: 'fixed',
  baseReward: 25,
  referrerRewardPercentage: 10,
  minimumPurchase: 50,
  refereeBonusEnabled: true,
  refereeBonusCalcType: 'percentage',
  refereeBonusPercentage: 10,
  refereeBonusFixedAmount: 25,
  refereeBonusType: 'first_purchase',
  refereeBonusMaxCount: 1,
  refereeBonusMinPurchase: 20,
  milestonesEnabled: true,
  milestones: [
    { referralCount: 3, bonusAmount: 25 },
    { referralCount: 5, bonusAmount: 50 },
    { referralCount: 10, bonusAmount: 100 },
  ],
};

function StatsCard({ title, value, icon: Icon, className, suffix = "", showCoin = false }: any) {
    return (
       <Card className={cn("border bg-card", className)}>
          <CardContent className="p-6 flex items-center justify-between">
             <div>
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <div className="text-3xl font-bold mt-1 text-muted-foreground tracking-tight flex items-center gap-1">
                  {value}
                  {showCoin ? (
                    <Image 
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="J" 
                      width={20} 
                      height={20} 
                      className="object-contain"
                    />
                  ) : <span className="text-xl opactiy-50 font-normal">{suffix}</span>}
                </div>
             </div>
             <div className="p-3 rounded-xl bg-background/20 backdrop-blur-sm">
                <Icon className="h-6 w-6 opacity-90" />
             </div>
          </CardContent>
       </Card>
    )
}

export default function ReferAndEarnPage() {
   const { user, isLoadingUser } = useUser();
   const router = useRouter();
   const { openModal } = useAuthModal();
  const [stats, setStats] = useState<ReferralStats>({
    referralCode: "LOADING...",
    totalReferred: 0,
    totalReferrals: 0,
    totalEarned: 0,
    referralLink: "",
    config: null,
    nextMilestone: null,
    referralOffer: null,
  });
  const [loadingCode, setLoadingCode] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // My Referrals state
  interface ReferralItem {
    id: string;
    name: string;
    joinedAt: string;
    hasPurchased: boolean;
    purchaseCount: number;
    earned: number;
    isVerified: boolean;
  }
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [loadingReferrals, setLoadingReferrals] = useState(true);

  // Get config with fallback to defaults
  const config = stats.config || DEFAULT_CONFIG;

    useEffect(() => {
      if (!isLoadingUser && !user) {
        openModal('signin');
      }
    }, [user, isLoadingUser, openModal]);

  useEffect(() => {
    const fetchReferralData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/referral-stats`, {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
           const { data } = await res.json();
           const code = data.referralCode || "Generate";
           setStats({
              referralCode: code,
              totalReferred: data.referralCounts || 0,
              totalReferrals: data.totalReferrals ?? data.referralCounts ?? 0,
              totalEarned: data.referralTotalEarned || 0,
              referralLink: code !== "Generate" ? `${window.location.origin}/sign-up?ref=${code}` : "",
              config: data.currentConfig || null,
              nextMilestone: data.nextMilestone || null,
              referralOffer: data.referralOffer || null,
           });
        }
      } catch (error) {
        console.error("Failed to fetch referral stats", error);
      } finally {
        setLoadingCode(false);
      }
    };
    
    fetchReferralData();
  }, []);

  // Fetch my referrals list
  useEffect(() => {
    const fetchMyReferrals = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/my-referrals`, {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
          const { data } = await res.json();
          setReferrals(data?.referrals || []);
        }
      } catch (error) {
        console.error("Failed to fetch referrals list", error);
      } finally {
        setLoadingReferrals(false);
      }
    };
    
    fetchMyReferrals();
  }, []);

  const generateCode = async () => {
      setIsGenerating(true);
      try {
        const res = await fetch("/api/generate-referral", { method: "POST" });
        if (res.ok) {
           const data = await res.json();
           setStats((prev) => ({ 
             ...prev, 
             referralCode: data.referralCode,
             referralLink: `${window.location.origin}/sign-up?ref=${data.referralCode}`
           }));
           toast.success("Referral code generated!");
        } else {
           toast.error("Failed to generate code");
        }
      } catch (e) {
         toast.error("Error generating code");
      } finally {
         setIsGenerating(false);
      }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text || text === "Generate") return;
    navigator.clipboard.writeText(text);
    track('REFERRAL_LINK_COPIED', { copied: label });
    toast.success(`${label} copied to clipboard!`);
  };

  const shareLink = async () => {
    // Build share message based on calc type
    const referrerRewardText = config.referrerRewardCalcType === 'percentage'
      ? `${config.referrerRewardPercentage}% bonus`
      : `${config.baseReward} bonus credits`;
      
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join RentPrompts & Earn!",
          text: `Use my referral code to get ${referrerRewardText} instantly on RentPrompts!`,
          url: stats.referralLink,
        });
      } catch (err) {
        // ignore
      }
    } else {
      copyToClipboard(stats.referralLink, "Link");
    }
  };

  // Get the max milestone for progress calculation
  const maxMilestoneCount = config.milestones.length > 0 
    ? config.milestones[config.milestones.length - 1].referralCount 
    : 10;

  if (isLoadingUser) {
    return (
        <div className="min-h-screen flex flex-col w-full">
            <TopHeader user={null} title="Refer & Earn" buttonName="Refer & Earn" />
            <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="min-h-screen flex flex-col w-full">
            <TopHeader user={null} title="Refer & Earn" buttonName="Refer & Earn" />
            <div className="flex-1" />
        </div>
    );
  }

  return (
   <>
   <TopHeader user={user} title="Refer & Earn" buttonName="Refer & Earn" />
    <div className="w-full h-full flex flex-col">
       
        <div className="flex-1 p-4 md:p-8 space-y-8 pb-32">
           
           {/* Header Section */}
           <div className="flex flex-col gap-2">
             <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground break-words">Refer & Earn</h1>
             <p className="text-muted-foreground break-words whitespace-normal text-sm md:text-base">
               Invite friends, earn Joules, and help them get started with a bonus.
             </p>
           </div>
 
           <Separator className="my-2" />
 
           {/* Hero / Main Action Area */}
           <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2  border-indigo-500/20 shadow-lg relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                 
                 <div className="p-4">
                    <CardTitle className="flex flex-wrap items-center gap-2 text-2xl">
                       <Gift className="h-6 w-6 text-indigo-400 shrink-0" />
                       <span>Invite Friends & Earn</span>
                    </CardTitle>
                     <CardDescription className="text-base text-gray-400 break-words whitespace-normal mt-2">
                          {/* Referee bonus display - fixed or percentage */}
                          Give friends a <span className="text-white font-bold">
                            {config.refereeBonusCalcType === 'percentage' 
                              ? `${config.refereeBonusPercentage}% Bonus`
                              : `${config.refereeBonusFixedAmount} Joule Bonus`}
                          </span> on {config.refereeBonusType === 'every_purchase' ? 'every purchase' : config.refereeBonusType === 'first_n_purchases' ? `their first ${config.refereeBonusMaxCount} purchases` : 'their first purchase'} of minimum {config.refereeBonusMinPurchase} Joules, and earn {' '}
                          {/* Referrer reward display - fixed or percentage */}
                          <span className="text-white font-bold inline-flex items-center gap-1">
                            {config.referrerRewardCalcType === 'percentage'
                              ? `${config.referrerRewardPercentage}%`
                              : config.baseReward}
                            {config.referrerRewardCalcType === 'fixed' && (
                              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={16} height={16} className="object-contain" />
                            )} credit
                          </span> for yourself!
                      </CardDescription>
                  </div>
                  <CardContent className="space-y-8 relative z-10">
                     <div className="p-5 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                        <div className="text-center md:text-left w-full md:w-auto">
                           <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1.5">Your Referral Code</p>
                           <div className="text-2xl  tracking-widest text-foreground break-all min-h-[44px] flex items-center justify-center md:justify-start">
                             {loadingCode ? <Loader2 className="h-7 w-7 animate-spin text-indigo-500"/> : (
                                 stats.referralCode === "Generate" ? (
                                     <Button size="sm" onClick={generateCode} disabled={isGenerating} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md hover:shadow-lg transition-all">
                                         {isGenerating ? <Loader2 className="h-4 w-4 animate-spin"/> : "Generate Code"}
                                     </Button>
                                 ) : stats.referralCode
                             )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-center">
                           <Button 
                              variant="outline" 
                              className="flex-1 md:flex-none gap-2 border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-400 min-w-[130px] h-10 transition-colors"
                              onClick={() => copyToClipboard(stats.referralCode, "Referral Code")}
                              disabled={stats.referralCode === "Generate"}
                           >
                              <Copy className="h-4 w-4" /> Copy Code
                           </Button>
                           <Button 
                              variant="outline" 
                              className="flex-1 md:flex-none gap-2 border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-400 min-w-[130px] h-10 transition-colors"
                              onClick={() => copyToClipboard(stats.referralLink, "Referral Link")}
                             disabled={stats.referralCode === "Generate"}
                           >
                              <Copy className="h-4 w-4" /> Copy Link
                           </Button>
                           <Button 
                              className="flex-1 md:flex-none gap-2 bg-primary hover:bg-primary/80 text-white border-0 shadow-lg shadow-indigo-500/20 min-w-[130px] h-10 transition-all active:scale-95"
                               onClick={shareLink}
                              disabled={stats.referralCode === "Generate"}
                           >
                              <Share2 className="h-4 w-4" /> Share Link
                           </Button>
                        </div>
                     </div>
                     
                     {stats.referralOffer && (
                        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm">
                           <p className="font-semibold text-emerald-500">🎁 Special offer on your code</p>
                           <ul className="text-muted-foreground mt-1 space-y-1">
                              {stats.referralOffer.refereeBonus > 0 && (
                                 <li>
                                    Every friend who joins with your code gets{' '}
                                    <span className="font-bold text-foreground">{stats.referralOffer.refereeBonus} extra Joules</span>{' '}
                                    when they verify their account.
                                 </li>
                              )}
                              {stats.referralOffer.referrerBonus > 0 && (
                                 <li>
                                    You get{' '}
                                    <span className="font-bold text-foreground">{stats.referralOffer.referrerBonus} Joules</span>{' '}
                                    for each of them.
                                 </li>
                              )}
                              <li className="text-xs">
                                 On top of the regular referral rewards below
                                 {stats.referralOffer.remaining !== null ? ` · ${stats.referralOffer.remaining} spots left` : ''}
                                 {stats.referralOffer.endsAt
                                    ? ` · ends ${new Date(stats.referralOffer.endsAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
                                    : ''}
                                 .
                              </li>
                           </ul>
                        </div>
                     )}

                     {/* Milestone Timeline - Dynamic */}
                     {config.milestonesEnabled && config.milestones.length > 0 && (
                     <div className="space-y-6 pt-2">
                         <div className="flex flex-wrap items-center justify-between gap-y-2">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Trophy className="h-4 w-4 text-purple-400" />
                                Milestone Progress
                            </h3>
                            <span className={cn(
                                "text-xs font-medium transition-colors",
                                stats.totalReferred >= maxMilestoneCount ? "text-emerald-400 font-bold" : "text-muted-foreground"
                            )}>
                                {stats.totalReferred >= maxMilestoneCount 
                                    ? "Max Milestones Unlocked! 🎉" 
                                    : `${stats.totalReferred} / ${maxMilestoneCount} Referrals to max bonus`
                                }
                            </span>
                         </div>
                         
                         <div className="pt-4 pb-8 md:px-6">
                             <div className="relative">
                                 {/* Progress Bar Background */}
                                 <div className="absolute top-1/2 left-6 right-6 h-1.5 bg-secondary/40 -translate-y-1/2 rounded-full overflow-hidden">
                                     <div className="w-full h-full opacity-0" />
                                 </div>
                                 
                                 {/* Active Progress Bar - Dynamic calculation */}
                                 {(() => {
                                     const count = stats.totalReferred;
                                     const milestones = [0, ...config.milestones.map(m => m.referralCount)];
                                     const totalSegments = milestones.length - 1;
                                     
                                     let width = '0%';
                                     
                                     // Find which segment we're in
                                     for (let i = 0; i < milestones.length - 1; i++) {
                                       const start = milestones[i];
                                       const end = milestones[i + 1];
                                       const segmentWidth = 100 / totalSegments;
                                       
                                       if (count <= start) {
                                         width = `${i * segmentWidth}%`;
                                         break;
                                       } else if (count < end) {
                                         const progress = (count - start) / (end - start);
                                         width = `${(i + progress) * segmentWidth}%`;
                                         break;
                                       } else if (i === milestones.length - 2) {
                                         width = '100%';
                                       }
                                     }
   
                                     return (
                                         <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1.5 pointer-events-none">
                                              <div 
                                                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                                                  style={{ width }}
                                              >
                                                 <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] flex items-center justify-center">
                                                     <div className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-pulse" />
                                                 </div>
                                              </div>
                                         </div>
                                     )
                                 })()}
   
                                 <div className="relative flex justify-between items-center z-10 w-full">
                                     {/* Start */}
                                     <TimelineStep 
                                        count={0} 
                                        current={stats.totalReferred} 
                                        reward={0} 
                                        label="Start"
                                        description="Start your earning journey!"
                                     />
                                     
                                     {/* Dynamic Milestones */}
                                     {config.milestones.map((milestone, index) => (
                                       <TimelineStep 
                                          key={milestone.referralCount}
                                          count={milestone.referralCount} 
                                          current={stats.totalReferred} 
                                          reward={milestone.bonusAmount} 
                                          label={`${milestone.referralCount} Refs`}
                                          isLast={index === config.milestones.length - 1}
                                          shouldPulse={
                                            index === 0 
                                              ? stats.totalReferred > 0 && stats.totalReferred < milestone.referralCount
                                              : stats.totalReferred >= config.milestones[index - 1].referralCount && stats.totalReferred < milestone.referralCount
                                          }
                                          description={
                                              <span className="inline-flex items-center gap-1">
                                                  Unlock +{milestone.bonusAmount} <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={12} height={12} className="object-contain" /> Bonus after {milestone.referralCount} verified referrals!
                                              </span>
                                          }
                                       />
                                     ))}
                                 </div>
                             </div>
                         </div>
                     </div>
                     )}

                     <div className="flex pb-2 flex-wrap items-center justify-center gap-3 text-xs md:text-sm text-muted-foreground pt-2">
                     </div>
                  </CardContent>
               </Card>
  
               {/* Stats Column */}
               <div className="space-y-4">
                  <StatsCard 
                     title="Total Earnings" 
                     value={stats.totalEarned} 
                     icon={Wallet} 
                     showCoin
                     className="text-emerald-400 bg-emerald-950/10 border-emerald-500/20"
                  />
                  <StatsCard 
                   title="Total Referred" 
                   value={stats.totalReferrals} 
                   icon={Users} 
                   className="text-muted-foreground bg-muted/10 border-border/30"
                />
                <StatsCard 
                   title="Verified Referred" 
                   value={stats.totalReferred} 
                   icon={Users} 
                   className="text-blue-400 bg-blue-950/10 border-blue-500/20"
                />
                
             </div>
          </div>

          {/* My Referrals Section */}
          <div className="rounded-xl card-border bg-card p-4 md:p-6">
             <div className="mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                   <UserCheck className="h-5 w-5 text-indigo-400" />
                   My Referrals
                </h3>
                <p className="text-sm text-muted-foreground mt-1 break-words whitespace-normal">
                   Track your referred friends and earnings from each
                </p>
             </div>
             <div>
                {loadingReferrals ? (
                   // Loading skeleton with table structure
                   <div className="space-y-3">
                      {/* Row skeletons */}
                      {[1, 2, 3].map((i) => (
                         <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border/30 bg-muted/30">
                            <div className="flex items-center gap-3">
                               <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                               <div className="space-y-2">
                                  <div className="h-4 w-28 bg-muted rounded animate-pulse" />
                                  <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                               </div>
                            </div>
                            <div className="flex items-center gap-6">
                               <div className="h-7 w-10 bg-muted rounded-full animate-pulse" />
                               <div className="h-5 w-14 bg-muted rounded animate-pulse" />
                            </div>
                         </div>
                      ))}
                   </div>
                ) : referrals.length === 0 ? (
                   // Empty state
                   <div className="text-center py-12 px-4">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-500/10 flex items-center justify-center">
                         <Users className="h-8 w-8 text-indigo-400/50" />
                      </div>
                      <h4 className="text-base font-semibold text-muted-foreground mb-2">No referrals yet</h4>
                      <p className="text-sm text-muted-foreground/70 max-w-xs mx-auto">
                         Share your referral code with friends to start earning rewards!
                      </p>
                   </div>
                ) : (
                   <>
                      {/* Desktop Table View */}
                      <div className="hidden md:block overflow-x-auto">
                         <table className="w-full">
                            <thead>
                               <tr className="border-b border-border/50">
                                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Friend</th>
                                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined</th>
                                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                                  <th className="text-center py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Purchases</th>
                                  <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Earned</th>
                               </tr>
                            </thead>
                            <tbody>
                               {referrals.map((ref, idx) => (
                                  <tr key={ref.id} className={cn(
                                     "transition-colors hover:bg-muted/20",
                                     idx !== referrals.length - 1 && "border-b border-border/30",
                                     idx % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                                  )}>
                                     <td className="py-3 px-4">
                                        <div className="flex items-center gap-3">
                                           <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                                              {ref.name[0]?.toUpperCase() || "?"}
                                           </div>
                                           <span className="font-medium text-foreground">{ref.name}</span>
                                        </div>
                                     </td>
                                     <td className="py-3 px-4 text-sm text-muted-foreground">
                                        {new Date(ref.joinedAt).toLocaleDateString('en-US', {
                                           month: 'short',
                                           day: 'numeric',
                                           year: 'numeric'
                                        })}
                                     </td>
                                           <td className="py-3 px-4">
                                               {ref.isVerified ? (
                                                   <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20">
                                                       Verified
                                                   </Badge>
                                               ) : (
                                                   <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20">
                                                       Pending
                                                   </Badge>
                                               )}
                                           </td>
                                     <td className="py-3 px-4 text-center">
                                        <span className={cn(
                                           "inline-flex items-center justify-center h-7 min-w-[28px] px-2 rounded-full text-sm font-semibold",
                                           ref.purchaseCount > 0 
                                              ? "bg-emerald-500/10 text-emerald-400"
                                              : "bg-muted/50 text-muted-foreground"
                                        )}>
                                           {ref.purchaseCount}
                                        </span>
                                     </td>
                                     <td className="py-3 px-4 text-right">
                                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                                           {ref.earned}
                                           <Image 
                                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                              alt="J"
                                              width={14}
                                              height={14}
                                              className="object-contain"
                                           />
                                        </span>
                                     </td>
                                  </tr>
                               ))}
                            </tbody>
                         </table>
                      </div>
                      
                      {/* Mobile Card View */}
                      <div className="md:hidden space-y-3">
                         {referrals.map((ref) => (
                            <div key={ref.id} className="p-4 rounded-xl bg-muted/20 border border-border/30 space-y-3">
                               <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                     <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                                        {ref.name[0]?.toUpperCase() || "?"}
                                     </div>
                                     <div>
                                        <p className="font-medium text-foreground">{ref.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                           Joined {new Date(ref.joinedAt).toLocaleDateString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                              year: 'numeric'
                                           })}
                                        </p>
                                     </div>
                                  </div>
                                  <div className="flex flex-col items-end gap-1">
                                    <span className={cn(
                                       "inline-flex items-center justify-center h-6 min-w-[26px] px-2 rounded-full text-xs font-bold",
                                       ref.purchaseCount > 0 
                                          ? "bg-emerald-500/10 text-emerald-400"
                                          : "bg-muted/50 text-muted-foreground"
                                    )}>
                                       {ref.purchaseCount} Orders
                                    </span>
                                    {ref.isVerified ? (
                                         <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Verified</span>
                                     ) : (
                                         <span className="text-[10px] text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20">Pending</span>
                                     )}
                                  </div>
                               </div>
                               <div className="flex items-center justify-between pt-2 border-t border-border/30">
                                  <span className="text-xs text-muted-foreground">Your Earnings</span>
                                  <span className="inline-flex items-center gap-1 font-bold text-foreground">
                                     {ref.earned}
                                     <Image 
                                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                        alt="J"
                                        width={14}
                                        height={14}
                                        className="object-contain"
                                     />
                                  </span>
                               </div>
                            </div>
                         ))}
                      </div>
                   </>
                )}
             </div>
          </div>

          {/* Steps / Info */}
          <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <h3 className="text-lg font-bold flex items-center gap-2">
                     How it works
                 </h3>
                 <div className="space-y-8 relative pl-2">
                    <div className="absolute left-[23px] top-2 bottom-4 w-[2px] bg-gradient-to-b from-indigo-500/30 to-transparent"></div>
                    <StepItem 
                       number="1" 
                       title="Share your unique code" 
                       description="Send your referral link or code to friends, family, or your audience." 
                    />
                    <StepItem 
                      number="2" 
                      title="Friend signs up & buys Joules" 
                      description={(() => {
                        const bonusText = config.refereeBonusCalcType === 'percentage' 
                          ? `${config.refereeBonusPercentage}% Bonus`
                          : `${config.refereeBonusFixedAmount} Joule Bonus`;
                        const frequency = config.refereeBonusType === 'every_purchase' 
                          ? 'every purchase' 
                          : config.refereeBonusType === 'first_n_purchases'
                            ? `their first ${config.refereeBonusMaxCount} purchases`
                            : 'their first purchase';
                        return `They get a ${bonusText} on ${frequency} (min ${config.refereeBonusMinPurchase} Joules).`;
                      })()}
                   />
                   <StepItem 
                      number="3" 
                      title="Get paid instantly" 
                      description={config.referrerRewardCalcType === 'percentage'
                        ? `You earn ${config.referrerRewardPercentage}% of purchase + Milestone Bonuses as soon as they make a purchase of min ${config.minimumPurchase} Joules!`
                        : `You earn ${config.baseReward} Joules + Milestone Bonuses as soon as they make a purchase of min ${config.minimumPurchase} Joules!`}
                   />
                 </div>
              </div>

              <Card className="bg-card/40 backdrop-blur-sm h-fit border-indigo-500/10">
                 <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                       <BadgeCheck className="h-5 w-5 text-indigo-400" /> Program Rules
                    </CardTitle>
                 </CardHeader>
                 <CardContent className="pb-8">
                    <ul className="space-y-5 text-sm text-muted-foreground w-full">
                        <li className="flex gap-3 items-start">
                           <Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0">
                               <p className="break-words whitespace-normal leading-relaxed">
                                   Referrers earn <strong className="text-foreground inline-flex items-center gap-1">
                                     {config.referrerRewardCalcType === 'percentage' 
                                       ? `${config.referrerRewardPercentage}%`
                                       : <>{config.baseReward} <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={14} height={14} className="object-contain" /></>}
                                   </strong> when a friend makes their first purchase of minimum {config.minimumPurchase} Joules.
                               </p>
                           </div>
                        </li>
                        {config.milestonesEnabled && config.milestones.length > 0 && (
                        <li className="flex gap-3 items-start">
                           <Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0 flex flex-col gap-2 w-full">
                              <span className="break-words whitespace-normal leading-relaxed">Milestone Bonuses:</span>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  {config.milestones.map((milestone) => (
                                    <div key={milestone.referralCount} className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-lg p-2">
                                      <span className="text-xs font-bold text-purple-300">{milestone.referralCount} Refs</span>
                                      <span className="flex-1 text-right font-bold text-white inline-flex items-center justify-end gap-1">+{milestone.bonusAmount} <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={12} height={12} /></span>
                                   </div>
                                  ))}
                              </div>
                           </div>
                        </li>
                        )}
                        {config.refereeBonusEnabled && (
                        <li className="flex gap-3 items-start">
                           <Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0">
                               <p className="break-words whitespace-normal leading-relaxed">
                                 {config.refereeBonusCalcType === 'percentage' 
                                   ? <>New users get <strong className="text-foreground">{config.refereeBonusPercentage}% Bonus</strong> on {config.refereeBonusType === 'every_purchase' ? 'every purchase' : config.refereeBonusType === 'first_n_purchases' ? `their first ${config.refereeBonusMaxCount} purchases` : 'their first purchase'} (min {config.refereeBonusMinPurchase} Joules).</>
                                   : <>New users get a <strong className="text-foreground inline-flex items-center gap-1">{config.refereeBonusFixedAmount} <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={14} height={14} className="object-contain" /></strong> Bonus on {config.refereeBonusType === 'every_purchase' ? 'every purchase' : config.refereeBonusType === 'first_n_purchases' ? `their first ${config.refereeBonusMaxCount} purchases` : 'their first purchase'} (min {config.refereeBonusMinPurchase} Joules).</>}
                               </p>
                           </div>
                        </li>
                        )}
                    </ul>
                 </CardContent>
              </Card>
          </div>
       </div>
    </div>
   </>
  );
}


function TimelineStep({ count, current, reward, label, shouldPulse, isLast, description }: any) {
    const isCompleted = current >= count;
    
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="flex flex-col items-center gap-2 relative z-10 w-12 group cursor-pointer">
                    <div className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative bg-background",
                        isCompleted 
                        ? (count === 0 ? "bg-indigo-500/20 border-indigo-500 text-indigo-500" : "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/40")
                        : "border-muted text-muted-foreground bg-card group-hover:border-indigo-500/50 group-hover:text-indigo-400",
                        shouldPulse && !isCompleted && "border-indigo-400/50 shadow-[0_0_10px_rgba(99,102,241,0.3)] animate-[pulse_3s_ease-in-out_infinite]"
                    )}>
                        {isCompleted && count > 0 ? (
                             <Check className="h-4 w-4 stroke-[3]" />
                        ) : (
                             <div className={cn("w-2 h-2 rounded-full", count === 0 ? "bg-indigo-500" : "bg-indigo-500")} />
                        )}
                        
                        {/* Glow effect backplate */}
                        {isCompleted && <div className="absolute inset-0 rounded-full bg-indigo-500 blur-md -z-10 opacity-30" />}
                    </div>
                    
                    <div className={cn(
                       "absolute top-10 flex flex-col items-center whitespace-nowrap transition-all duration-300",
                       isCompleted ? "translate-y-0.5" : ""
                    )}>
                         <span className={cn("text-[10px] font-bold uppercase tracking-wider mb-0.5", isCompleted ? "text-indigo-400" : "text-muted-foreground/70")}>{label}</span>
                         {reward > 0 && (
                             <Badge variant="outline" className={cn(
                                "h-5 px-1.5 border-none font-bold flex items-center gap-1 shadow-sm text-[10px]",
                                isCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-muted/50 text-muted-foreground group-hover:bg-indigo-500/10 group-hover:text-indigo-400"
                             )}>
                                 +{reward}
                                 <Image 
                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                                    alt="J" 
                                    width={12} 
                                    height={12} 
                                    className="object-contain" 
                                 />
                             </Badge>
                         )}
                    </div>
                </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-popover border-border text-popover-foreground">
                <p className="font-medium text-xs">{description}</p>
            </TooltipContent>
        </Tooltip>
    )
 }


function StepItem({ number, title, description }: any) {
    return (
       <div className="flex gap-4 relative z-10">
          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-lg ring-4 ring-background">
             {number}
          </div>
          <div className="min-w-0 flex-1 pt-1 w-full">
             <h4 className="font-semibold text-foreground text-base break-words whitespace-normal">{title}</h4>
             <p className="text-sm text-muted-foreground leading-relaxed mt-1 break-words whitespace-normal">{description}</p>
          </div>
       </div>
    )
}
