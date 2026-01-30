"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Calculator, Copy, Share2, Users, Wallet, Gift, Loader2, Trophy, Clock, BadgeCheck, Check } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { cn } from "@/lib/utils";
import TopHeader from "@/components/ui/topheader";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

import { useRouter } from "next/navigation";

// ... (existing imports)

export default function ReferAndEarnPage() {
   const [user, setUser] = useState(null);
   const router = useRouter();
  const [stats, setStats] = useState<ReferralStats>({
    referralCode: "LOADING...",
    totalReferred: 0,
    totalEarned: 0,
    referralLink: "",
  });
  const [loadingCode, setLoadingCode] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
      const fetchUserData = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: 'include'}
          );
          if (!response.ok) {
             throw new Error("Unauthorized");
          }
          const data = await response.json();
          if (!data.data) {
             throw new Error("No user data");
          }
          setUser(data.data);
        } catch (error) {
          console.error("Error fetching user data:", error);
          router.push("/sign-in");
        }
      };
  
      fetchUserData();
    }, [router]);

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
              totalEarned: data.referralTotalEarned || 0,
              referralLink: code !== "Generate" ? `${window.location.origin}/sign-up?ref=${code}` : "",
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
    toast.success(`${label} copied to clipboard!`);
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join RentPrompts & Earn!",
          text: "Use my referral code to get 25 bonus credits instantly on RentPrompts!",
          url: stats.referralLink,
        });
      } catch (err) {
        // ignore
      }
    } else {
      copyToClipboard(stats.referralLink, "Link");
    }
  };

  return (
   <>
   <TopHeader user={user} title="Refer & Earn" buttonName="Refer & Earn" />
    <div className="w-full h-full flex flex-col">
       {/* Manually including simplified header in case layout doesn't provide what we need, 
           or integrating smoothly if it does. Layout seems to have sidebar but no top header rendered? 
           We'll stick to content layout. */}
       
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
                         Give friends a <span className="text-white font-bold">10% Bonus</span> on their first purchase of minimum 50 Joules, and earn <span className="text-white font-bold inline-flex items-center gap-1">25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={16} height={16} className="object-contain" /> credit</span> for yourself!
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
                     
                     {/* Milestone Timeline */}
                     <div className="space-y-6 pt-2">
                         <div className="flex flex-wrap items-center justify-between gap-y-2">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Trophy className="h-4 w-4 text-purple-400" />
                                Milestone Progress
                            </h3>
                            <span className={cn(
                                "text-xs font-medium transition-colors",
                                stats.totalReferred >= 10 ? "text-emerald-400 font-bold" : "text-muted-foreground"
                            )}>
                                {stats.totalReferred >= 10 
                                    ? "Max Milestones Unlocked! 🎉" 
                                    : `${stats.totalReferred} / 10 Referrals to max bonus`
                                }
                            </span>
                         </div>
                         
                         <div className="pt-4 pb-8 md:px-6">
                             <div className="relative">
                                 {/* Progress Bar Background */}
                                 <div className="absolute top-1/2 left-6 right-6 h-1.5 bg-secondary/40 -translate-y-1/2 rounded-full overflow-hidden">
                                     <div className="w-full h-full opacity-0" />
                                 </div>
                                 
                                 {/* Active Progress Bar */}
                                 {(() => {
                                     const count = stats.totalReferred;
                                     let width = '0%';
                                     
                                     // Correct interpolation for justify-between (0%, 33.3%, 66.6%, 100%)
                                     // Milestones: 0, 3, 5, 10
                                     
                                     if (count <= 3) {
                                        // 0 -> 3 maps to 0% -> 33.3%
                                        width = `${(count / 3) * 33.33}%`;
                                     }
                                     else if (count <= 5) {
                                         // 3 -> 5 maps to 33.3% -> 66.6%
                                         // Range is 2 (5-3). Width range is 33.33%
                                         width = `${33.33 + ((count - 3) / 2) * 33.33}%`;
                                     }
                                     else if (count <= 10) {
                                         // 5 -> 10 maps to 66.6% -> 100%
                                         // Range is 5 (10-5). Width range is 33.33%
                                         width = `${66.66 + ((count - 5) / 5) * 33.34}%`;
                                     }
                                     else {
                                         width = '100%';
                                     }
    
                                     return (
                                         <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1.5 pointer-events-none">
                                              <div 
                                                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                                                  style={{ width }}
                                              >
                                                 {/* Only show tip if width > 0 to avoid overlapping start node awkwardness, or let it sit on top if distinct */}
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
                                     
                                     {/* Milestone 1: 3 Refs */}
                                     <TimelineStep 
                                        count={3} 
                                        current={stats.totalReferred} 
                                        reward={25} 
                                        label="3 Refs" 
                                        description={
                                            <span className="inline-flex items-center gap-1">
                                                Unlock +25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={12} height={12} className="object-contain" /> Bonus after 3 verified referrals!
                                            </span>
                                        }
                                     />
                                     
                                     {/* Milestone 2: 5 Refs */}
                                     <TimelineStep 
                                        count={5} 
                                        current={stats.totalReferred} 
                                        reward={50} 
                                        label="5 Refs" 
                                        shouldPulse={stats.totalReferred >= 3 && stats.totalReferred < 5} 
                                        description={
                                            <span className="inline-flex items-center gap-1">
                                                Unlock +50 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={12} height={12} className="object-contain" /> Bonus after 5 verified referrals!
                                            </span>
                                        }
                                     />
                                     
                                     {/* Milestone 3: 10 Refs */}
                                     <TimelineStep 
                                        count={10} 
                                        current={stats.totalReferred} 
                                        reward={100} 
                                        label="10 Refs" 
                                        isLast 
                                        shouldPulse={stats.totalReferred >= 5 && stats.totalReferred < 10}
                                        description={
                                            <span className="inline-flex items-center gap-1">
                                                Unlock massive +100 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={12} height={12} className="object-contain" /> Bonus after 10 verified referrals!
                                            </span>
                                        }
                                     />
                                 </div>
                             </div>
                         </div>
                     </div>

                     <div className="flex pb-2 flex-wrap items-center justify-center gap-3 text-xs md:text-sm text-muted-foreground pt-2">
                        {/* <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 whitespace-nowrap font-medium">
                           <Wallet className="h-3.5 w-3.5" /> Instant Payouts
                        </span> */}
                        {/* <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/10 whitespace-nowrap font-medium">
                           <Clock className="h-3.5 w-3.5" /> Limit: 5 referrals/day
                        </span> */}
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
                   title="Friends Referred" 
                   value={stats.totalReferred} 
                   icon={Users} 
                   className="text-blue-400 bg-blue-950/10 border-blue-500/20"
                />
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
                       description="They get a 10% Bonus on their first purchase (min 50 Joules)." 
                    />
                    <StepItem 
                       number="3" 
                       title="Get paid instantly" 
                       description="You earn 25 Joules + Milestone Bonuses as soon as they make a purchase of min 50 Joules!" 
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
                                   Referrers earn <strong className="text-foreground inline-flex items-center gap-1">25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={14} height={14} className="object-contain" /></strong> when a friend makes their first purchase of minimum 50 Joules.
                               </p>
                           </div>
                        </li>
                        <li className="flex gap-3 items-start">
                           <Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0 flex flex-col gap-2 w-full">
                              <span className="break-words whitespace-normal leading-relaxed">Milestone Bonuses:</span>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-lg p-2">
                                    <span className="text-xs font-bold text-purple-300">3 Refs</span>
                                    <span className="flex-1 text-right font-bold text-white inline-flex items-center justify-end gap-1">+25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={12} height={12} /></span>
                                 </div>
                                 <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-lg p-2">
                                    <span className="text-xs font-bold text-purple-300">5 Refs</span>
                                    <span className="flex-1 text-right font-bold text-white inline-flex items-center justify-end gap-1">+50 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={12} height={12} /></span>
                                 </div>
                                 <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-lg p-2">
                                    <span className="text-xs font-bold text-purple-300">10 Refs</span>
                                    <span className="flex-1 text-right font-bold text-white inline-flex items-center justify-end gap-1">+100 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={12} height={12} /></span>
                                 </div>
                              </div>
                           </div>
                        </li>
                        <li className="flex gap-3 items-start">
                           <Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0">
                               <p className="break-words whitespace-normal leading-relaxed">New users get a <strong className="text-foreground inline-flex items-center gap-1">25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={14} height={14} className="object-contain" /></strong> Welcome Bonus + <strong>10% Extra</strong> on 1st purchase.</p>
                           </div>
                        </li>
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
