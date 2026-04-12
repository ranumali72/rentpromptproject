"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Swords, Sparkles, Trophy, Crown, TrendingUp, ArrowRight, User, Star, Zap, LayoutGrid, ChevronRight, ChevronLeft, Users, Flame, Loader2, Gamepad2 } from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fetchTopRatedGenerations, fetchTopEarners, fetchLeaderboardStats, CommunityGeneration, LeaderboardUser } from "@/services/community/communityServices";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUser } from "@/provider/User"; // Import User hook

interface TopEarner {
  id: string;
  name: string;
  username: string;
  avatar?: { url: string } | string; // Handle both media object and string URL if any
  earnings: number;
}


// Separate component to handle user context hooks
function UserProgressWidget({ topEarners }: { topEarners: TopEarner[] }) {
    const user = useUser();

    // If not logged in, show nothing or a generic CTA
    if (!user || !user.email) return null; 

    const balance = user.balance || 0;
    
    // Find user rank from the fetched list
    const userRankIndex = topEarners.findIndex(e => e.id === user.id);
    const rank = userRankIndex !== -1 ? `#${userRankIndex + 1}` : "99+";
    
    // Use slightly different rank if not in top list but has high balance (mock logic for now could be improved with backend field)
    
    const joulesToNext = 1000 - (balance % 1000); 

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
            className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-2xl mx-auto bg-card/60 backdrop-blur-md border border-primary/20 rounded-2xl md:rounded-full px-4 md:px-6 py-4 md:py-3 shadow-[0_0_30px_rgba(234,179,8,0.1)] mb-8 w-full"
        >
            <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
                <div className="flex -space-x-2 shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center text-[10px] font-bold text-primary">
                         {user.email.substring(0, 2).toUpperCase()}
                    </div>
                </div>
                <div className="text-sm flex-1 md:flex-none text-center md:text-left">
                    <span className="text-muted-foreground">Rank:</span> <span className="font-bold text-white">{rank}</span>
                    <span className="mx-2 text-border">|</span>
                    <span className="text-muted-foreground">Level:</span> <span className="text-emerald-400 font-bold">
                        {balance > 10000 ? "Legend" : balance > 5000 ? "Master" : balance > 1000 ? "Pro" : "Beginner"}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end px-4 md:px-0">
                <div className="text-xs text-right hidden sm:block">
                    <div className="text-yellow-500 font-bold">Win {Math.ceil(joulesToNext / 50)} Battles</div>
                    <div className="text-muted-foreground text-[10px]">to level up</div>
                </div>
                <Link href="/generate/ai-chat?mode=battle" className="w-full md:w-auto">
                    <Button size="sm" variant="secondary" className="h-8 w-full md:w-auto rounded-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20">
                        Compete
                    </Button>
                </Link>
            </div>
        </motion.div>
    )
}

export default function CommunityEngagement() {
  const [topGenerations, setTopGenerations] = useState<CommunityGeneration[]>([]);
  const [loadingGenerations, setLoadingGenerations] = useState(true);
  
  const [topEarners, setTopEarners] = useState<TopEarner[]>([]);
  const [loadingEarners, setLoadingEarners] = useState(true);
  
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | "bounty" | 'game' | 'battle' | 'remix'>('bounty');
  const [hallOfFameFilter, setHallOfFameFilter] = useState<'week' | 'month' | 'all'>('all');
  
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);

  const observerTarget = React.useRef(null);
  
  // Carousel Scroll Logic
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(true);

  const checkScrollButtons = () => {
      if (scrollContainerRef.current) {
          const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
          setShowLeftScroll(scrollLeft > 0);
          setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10); // buffer
      }
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
      if (scrollContainerRef.current) {
          const scrollAmount = direction === 'left' ? -300 : 300;
          scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
  };

  useEffect(() => {
      checkScrollButtons();
      window.addEventListener('resize', checkScrollButtons);
      return () => window.removeEventListener('resize', checkScrollButtons);
  }, [topGenerations]);

  // Effect 1: Fetch Hall of Fame (Generations)
  useEffect(() => {
    const loadGenerations = async () => {
      setLoadingGenerations(true);
      try {
        const genData = await fetchLeaderboardStats('voted', hallOfFameFilter, 10);
        
        if (genData && genData.success) {
           const generations = (genData.data as any[]).map(g => ({
                id: g.id,
                prompt: g.prompt,
                imageUrl: g.imageUrl,
                modelName: '', 
                creatorName: g.creatorName,
                user: g.user,
                likes: 0, 
                votes: g.votes,
                createdAt: new Date().toISOString()
           }));

          setTopGenerations(generations);
        } else if (!genData.success && hallOfFameFilter === 'all') {
             const legacyData = await fetchTopRatedGenerations(10);
             if (legacyData?.docs) setTopGenerations(legacyData.docs);
        }
      } catch (error) {
        console.error("Failed to load Hall of Fame:", error);
      } finally {
        setLoadingGenerations(false);
      }
    };
    loadGenerations();
  }, [hallOfFameFilter]);

  // Effect 2: Fetch Top Earners
  useEffect(() => {
    const loadEarners = async () => {
        setLoadingEarners(true);
        setPage(1); // Reset page on filter change
        try {
            const earnersData = await fetchLeaderboardStats('earners', timeFilter, 13, 1, sourceFilter);
            
            if (earnersData && earnersData.success) {
                const earners = (earnersData.data as any[]).map(u => ({
                    id: u.id,
                    name: u.name,
                    username: u.username,
                    avatar: u.avatar,
                    earnings: u.earnings
                }));
                // Remove Dummy Data Injection
                setTopEarners(earners);
                setHasMore(earners.length === 13);
            } else {
                setTopEarners([]);
                setHasMore(false);
            }
        } catch (error) {
            console.error("Failed to load Top Earners:", error);
        } finally {
            setLoadingEarners(false);
        }
    };
    loadEarners();
  }, [timeFilter, sourceFilter]);

  // Infinite Scroll Logic
  const loadMoreEarners = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    
    const nextPage = page + 1;
    const result = await fetchLeaderboardStats('earners', timeFilter, 10, nextPage, sourceFilter);
    
    if (result && result.success) {
      const moreEarners = result.data as any[];
      
      if (moreEarners.length < 10) {
        setHasMore(false);
      }
      
      if (moreEarners.length > 0) {
        setTopEarners(prev => {
          const existingIds = new Set(prev.map(e => e.id));
          const newUnique = moreEarners
            .map(u => ({
              id: u.id,
              name: u.name,
              username: u.username,
              avatar: u.avatar,
              earnings: u.earnings
            }))
            .filter((e: any) => !existingIds.has(e.id));
          return [...prev, ...newUnique];
        });
        setPage(nextPage);
      }
    } else {
      setHasMore(false);
    }
    setLoadingMore(false);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMoreEarners();
        }
      },
      { threshold: 1.0 }
    );

    if (observerTarget.current) {
        observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore, page]);

  return (
    <section className="py-4 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
             <div className="absolute top-1/4 -left-[20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px]" />
             <div className="absolute bottom-1/4 -right-[20%] w-[60%] h-[60%] bg-purple-500/5 rounded-full blur-[120px]" />
        </div>

      <div className="container px-4 mx-auto space-y-16">
        
        {/* Section Header */}
        <div className="text-center max-w-5xl mx-auto space-y-6">
            {/* Community Stats Badge */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 border border-secondary-foreground/20 text-secondary-foreground text-[10px] md:text-xs font-black uppercase tracking-[0.2em] mb-2 shadow-[0_0_20px_rgba(var(--primary),0.1)]"
            >
                <span className="w-2 h-2 rounded-full bg-secondary-foreground animate-pulse" />
                31,000+ Members & Growing
            </motion.div>

            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-4xl sm:text-6xl md:text-[clamp(3.5rem,8vw,6.5rem)] font-black tracking-tight md:tracking-tighter leading-[0.95] md:leading-[0.85] flex flex-col items-center"
            >
                <span className="text-white">Where AI Builders,</span>
                <span className="text-white">Creators & Learners</span>
                <span className="bg-gradient-to-r from-primary to-secondary-foreground bg-clip-text text-secondary-foreground mt-2 py-2">
                    Earn Together
                </span>
            </motion.h1>

            <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-white/70 text-sm md:text-lg max-w-xl mx-auto pt-2 leading-relaxed font-medium"
            >
                RentPrompts is the community where human creativity meets AI. <br />
                Build, compete, learn, and earn — all in one place. No gatekeeping. No limits.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
                <Link href="generate/ai-chat/prompt-battle">
                    <Button size="lg" className="font-black rounded-xl px-8 h-12 shadow-lg transition-all hover:scale-105 active:scale-95">
                        Join the Revolution &rarr;
                    </Button>
                </Link>
                <Link href="#leaderboard">
                    <Button variant="outline" size="lg" className="bg-white/5 border-white/10 hover:bg-white/10 text-white font-black rounded-xl px-8 h-12 backdrop-blur-sm transition-all hover:scale-105 active:scale-95">
                        Explore Community
                    </Button>
                </Link>
            </motion.div>
        </div>



        {/* Action Cards Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-secondary-foreground text-[10px] md:text-xs font-black uppercase tracking-[0.3em]"
          >
            Compete &amp; Dominate
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-black tracking-tighter leading-none text-white"
          >
            AI Games &amp; <span className="text-secondary-foreground">Competitions</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-muted-foreground text-xs md:text-sm max-w-lg mx-auto pt-1 leading-relaxed"
          >
            Weekly battles, remix tournaments, and AI arenas with real money on the line.
          </motion.p>
        </div>

        {/* Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative z-10">
          {/* Prompt Battle Card (Primary) */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
            className="group relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:shadow-[0_0_50px_rgba(168,85,247,0.25)] transition-all"
          >
             <Link href="generate/ai-chat/prompt-battle">
            {/* "Most Competitive" Badge */}
            <div className="absolute top-0 right-0 bg-gradient-to-l from-purple-600 to-violet-600 text-white text-[10px] px-3 py-1 rounded-bl-xl font-black uppercase tracking-wider z-20 shadow-lg">
                Most Competitive
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-6 sm:p-7 h-full flex flex-col justify-between min-h-[280px]">
                <div className="space-y-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                        <Swords className="w-8 h-8 text-white animate-pulse" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black mb-2 group-hover:text-purple-400 transition-colors tracking-tight">Prompt Battle Arena</h3>
                        <ul className="space-y-2 text-muted-foreground">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span>Compete with top creators</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span className="text-foreground font-medium">Win votes & climb ranks</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-emerald-400 font-bold">Earn instant Joules</span>
                            </li>
                        </ul>
                    </div>
                </div>

                 <div className="mt-4">
                        <Button variant="outline" size="sm" className="w-full sm:w-auto transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                            Enter Arena <Swords className="w-4 h-4 ml-2" />
                            <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                        </Button>
                 </div>

                {/* Decorative Background Elements */}
                <Swords className="absolute -bottom-10 -right-10 w-64 h-64 text-purple-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
            </div>
            </Link>
          </motion.div>

          {/* Remix Gallery Card (Secondary) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
            transition={{ delay: 0.1 }}
            className="group relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-xl shadow-[0_0_30px_rgba(139,92,246,0.15)] hover:shadow-[0_0_50px_rgba(139,92,246,0.25)] transition-all"
          >
            <Link href="/generate/ai-chat?mode=remix">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-6 sm:p-7 h-full flex flex-col justify-between min-h-[280px]">
                <div className="space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-500">
                        <LayoutGrid className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold mb-1.5 group-hover:text-violet-400 transition-colors">Remix Station</h3>
                        <ul className="space-y-1.5 text-muted-foreground text-sm">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                <span>Remix trending prompts</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                <span className="text-foreground font-medium">Gain instant visibility</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span className="text-purple-400 font-bold">Earn passive income</span>
                            </li>
                        </ul>
                    </div>
                </div>

                 <div className="mt-4">
                
                        <Button variant="gradient" size="sm" className="w-full sm:w-auto inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                        Start Remixing <LayoutGrid className="w-4 h-4 ml-2" />
                        </Button>
                    
                 </div>

                {/* Decorative Background Elements */}
                <LayoutGrid className="absolute -bottom-10 -right-10 w-64 h-64 text-violet-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
            </div>
            </Link>
          </motion.div>

          {/* AI Games Card (New) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
            transition={{ delay: 0.2 }}
            className="group relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-xl shadow-[0_0_30px_rgba(139,92,246,0.15)] hover:shadow-[0_0_50px_rgba(139,92,246,0.25)] transition-all"
          >
             <Link href="/ai-games/say-what-you-see">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-6 sm:p-7 h-full flex flex-col justify-between min-h-[280px]">
                <div className="space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-500">
                        <Gamepad2 className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold mb-1.5 group-hover:text-violet-400 transition-colors">AI Games Hub</h3>
                        <ul className="space-y-1.5 text-muted-foreground text-sm">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                <span>Play interactive AI games</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                <span className="text-foreground font-medium">Challenge your perception</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span className="text-purple-400 font-bold">Earn rewards & climb ranks</span>
                            </li>
                        </ul>
                    </div>
                </div>
 
                 <div className="mt-4">
                    
                        <Button variant="outline" size="sm" className="w-full sm:w-auto transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                        Play Game <Gamepad2 className="w-4 h-4 ml-2" />
                        <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                        </Button>
                     
                 </div>
 
                {/* Decorative Background Elements */}
                <Gamepad2 className="absolute -bottom-10 -right-10 w-64 h-64 text-violet-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
            </div>
            </Link>
          </motion.div>
        </div>

        {/* Journey Line (Vertical Icons) */}
        <div className="relative py-8 hidden md:flex items-center justify-center select-none">
             <div className="flex items-center gap-3 bg-secondary/30 backdrop-blur-md px-8 py-4 rounded-full border border-white/5 shadow-inner">
                <div className="flex flex-col items-center gap-1 text-primary/80 font-bold text-[10px] uppercase tracking-wider text-center w-20">
                     <div className="w-8 h-8 rounded-full bg-primary/10 text-white flex items-center justify-center mb-1"><Zap className="w-4 h-4" /></div>
                    <span>Create / Remix</span>
                </div>
                <div className="h-px w-8 bg-white/10" />
                
                <div className="flex flex-col items-center gap-1 text-orange-400 font-bold text-[10px] uppercase tracking-wider text-center w-20">
                     <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center mb-1"><Swords className="w-4 h-4" /></div>
                    <span>Battle</span>
                </div>
                <div className="h-px w-8 bg-white/10" />

                <div className="flex flex-col items-center gap-1 text-yellow-500 font-bold text-[10px] uppercase tracking-wider text-center w-20">
                     <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center mb-1"><Star className="w-4 h-4" /></div>
                    <span>Win Votes</span>
                </div>
                <div className="h-px w-8 bg-white/10" />

                <div className="flex flex-col items-center gap-1 text-emerald-400 font-bold text-[10px] uppercase tracking-wider text-center w-20">
                     <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mb-1"><Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={16} height={16} alt="C" className="w-4 h-4" /></div>
                    <span>Earn Joules</span>
                </div>
                <div className="h-px w-8 bg-white/10" />

                <div className="flex flex-col items-center gap-1 text-purple-400 font-bold text-[10px] uppercase tracking-wider text-center w-20">
                     <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center mb-1"><Trophy className="w-4 h-4" /></div>
                    <span>Hall of Fame</span>
                </div>
            </div>
        </div>

        {/* Personal Progress Widget (Real) */}
        <UserProgressWidget topEarners={topEarners} />

        {/* Leaderboards */}
        <div id="leaderboard" className="space-y-20 pt-8 mt-[-30px] scroll-mt-24">
            
            {/* 1. Top Earners (Legendary 3D Podium) */}
            <div className=" mx-auto space-y-12">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between px-2 gap-6 mb-8">
                    {/* Left side: Header + Source Filters */}
                    <div className="flex flex-col gap-4 w-full lg:w-auto">
                        <div className="flex flex-col gap-0.5">
                            <h3 className="text-xl text-secondary-foreground md:text-3xl font-black flex items-center gap-2">
                                 {/* <Crown className="w-5 h-5 md:w-8 md:h-8 text-secondary-foreground fill-secondary-foreground" /> */}
                                Top Earners
                            </h3>
                             <p className="text-muted-foreground font-medium tracking-wide text-[10px] md:text-sm">
                                Ranked by <span className="text-foreground font-bold">Battles</span>, <span className="text-foreground font-bold">Remixes</span> & <span className="text-foreground font-bold">Games</span> Earnings.
                            </p>
                        </div>

                        {/* Source Filters */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {(['all','bounty', 'game', 'remix', 'battle'] as const).map((src) => (
                                <button
                                    key={src}
                                    onClick={() => setSourceFilter(src)}
                                    className={cn(
                                        "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-normal md:font-bold transition-all border",
                                        sourceFilter === src
                                            ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]"
                                            : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                    )}
                                >
                                    {src === 'all' ? 'All' : src.charAt(0).toUpperCase() + src.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right side: Period Filters */}
                    <div className="flex items-center gap-1.5 flex-wrap lg:mt-auto">
                        {(['week', 'month', 'all'] as const).map((period) => (
                            <button
                                key={period}
                                onClick={() => setTimeFilter(period)}
                                className={cn(
                                    "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-normal md:font-bold transition-all border",
                                    timeFilter === period
                                        ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]"
                                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                )}
                            >
                                {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 3D Podium Container */}
                <div className="relative pt-10 pb-4 px-2">
                     {/* Ambient Glow */}
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/5 blur-3xl rounded-full -z-10 opacity-20" />
                     
                     {loadingEarners ? (
                        <div className="space-y-6">
                            {/* Podium Skeleton */}
                            <div className="flex justify-center items-end relative z-10 w-full max-w-2xl mx-auto -space-x-4 h-64 md:h-80 pb-4">
                                {/* Rank 2 */}
                                <div className="w-1/3 max-w-[140px] h-[65%] bg-white/5 rounded-t-2xl border-t border-l border-white/10 animate-pulse" />
                                {/* Rank 1 */}
                                <div className="w-1/3 max-w-[160px] h-[85%] bg-primary/10 rounded-t-2xl border-t border-x border-primary/20 animate-pulse relative z-20 shadow-[0_0_30px_rgba(234,179,8,0.1)]" />
                                {/* Rank 3 */}
                                <div className="w-1/3 max-w-[140px] h-[50%] bg-white/5 rounded-t-2xl border-t border-r border-white/10 animate-pulse" />
                            </div>

                            {/* List Skeleton */}
                            <div className="bg-card/40 backdrop-blur-md rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-2xl relative z-20 top-[-20px] mx-auto max-w-3xl">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4">
                                        <div className="w-8 h-4 bg-white/5 rounded animate-pulse" />
                                        <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
                                        <div className="flex-1 space-y-2">
                                            <div className="w-24 h-4 bg-white/10 rounded animate-pulse" />
                                            <div className="w-16 h-3 bg-white/5 rounded animate-pulse sm:hidden" />
                                        </div>
                                        <div className="w-20 h-8 bg-white/5 rounded-lg animate-pulse" />
                                    </div>
                                ))}
                            </div>
                        </div>
                     ) : topEarners.length > 0 ? (
                        <div className="space-y-6">
                            {/* Podium (Top 3 Only) */}
                            <div className="flex justify-center items-end relative z-10 w-full max-w-2xl mx-auto -space-x-4">
                                {/* Rank 2 (Left) */}
                                {topEarners[1] && <PodiumStep earner={topEarners[1]} rank={2} delay={0.2} filter={timeFilter} nextEarnerEarnings={topEarners[0]?.earnings} />}
                                {/* Rank 1 (Center) */}
                                {topEarners[0] && <PodiumStep earner={topEarners[0]} rank={1} delay={0.3} filter={timeFilter} />}
                                {/* Rank 3 (Right) */}
                                {topEarners[2] && <PodiumStep earner={topEarners[2]} rank={3} delay={0.4} filter={timeFilter} nextEarnerEarnings={topEarners[1]?.earnings} />}
                            </div>

                            {/* List (Rank 4+) - Scrollable Container */}
                            {topEarners.length > 3 && (
                                <div className="bg-card/40 backdrop-blur-md rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-2xl relative z-20 top-[-20px] mx-auto max-w-3xl max-h-[400px] overflow-y-auto no-scrollbar scroll-smooth">
                                    {topEarners.slice(3).map((creator, index) => {
                                        const actualRank = index + 4;
                                        const prevEarner = topEarners[index + 2]; // 3 is index 2
                                        const joulesToOvertake = prevEarner ? (prevEarner.earnings - creator.earnings + 1) : 10;
                                        
                                        return (
                                            <motion.div 
                                                key={creator.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: 0.1 + (index * 0.05) }}
                                                className="flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4 hover:bg-white/5 transition-colors group"
                                            >
                                                <div className="flex-none w-8 text-center text-sm font-bold text-muted-foreground group-hover:text-white transition-colors">
                                                    #{actualRank}
                                                </div>
                                                
                                                <Avatar className="w-10 h-10 border border-white/10 group-hover:border-primary/50 transition-colors">
                                                    <AvatarImage src={typeof creator.avatar === 'string' ? creator.avatar : creator.avatar?.url} />
                                                    <AvatarFallback className="text-xs bg-secondary">
                                                        {creator.name?.charAt(0) || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                                                    <Link href={`/users/${creator.name}`} className="hover:underline underline-offset-2 decoration-primary/50">
                                                        <h4 className="text-sm font-bold truncate text-white">{creator.name}</h4>
                                                    </Link>
                                                    
                                                    {/* Mobile only stats */}
                                                    <div className="block sm:hidden text-[10px] text-muted-foreground">
                                                        +{joulesToOvertake.toLocaleString()} to overtake #{actualRank - 1}
                                                    </div>
                                                </div>
                                                
                                                {/* Desktop Stats */}
                                                <div className="hidden sm:block text-xs text-muted-foreground text-right mr-4">
                                                     <span className="text-white/60 font-medium">+{joulesToOvertake.toLocaleString()} Joules</span> to overtake #{actualRank - 1}
                                                </div>

                                                <div className="text-right flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                                                     <span className="text-sm font-bold text-emerald-400">
                                                        {creator.earnings.toLocaleString()}
                                                    </span>
                                                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={14} height={14} />
                                                </div>
                                                
                                                {/* <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors" /> */}
                                            </motion.div>
                                        );
                                    })}
                                    
                                    {hasMore && (
                                        <div ref={observerTarget} className="py-6 flex justify-center w-full bg-white/5">
                                            {loadingMore ? (
                                                <Loader2 className="w-6 h-6 text-primary animate-spin" />
                                            ) : (
                                                <div className="h-4" />
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {/* Your Rank Widget */}
                            {/* <YourRankWidget /> */}

                            {/* "How to Win" Footer CTA */}
                            <div className="relative mt-20 pb-10 group">
                                <div className="relative bg-[#0d121f] border border-white/10 p-12 md:p-16 text-center space-y-10 rounded-[3rem] shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_50px_rgba(124,58,237,0.15)] hover:-translate-y-2 max-w-5xl mx-auto overflow-hidden">
                                    {/* Animated Solid Blobs Inside Card (No Blur) */}
                                    <motion.div 
                                        animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
                                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full animate-float pointer-events-none" 
                                    />
                                    <motion.div 
                                        animate={{ y: [0, 20, 0], x: [0, -15, 0] }}
                                        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -bottom-20 -right-20 w-60 h-60 bg-purple-500/10 rounded-full animate-float-delayed pointer-events-none" 
                                    />
                                    
                                    <h4 className="text-3xl md:text-5xl font-bold text-white tracking-tight relative z-10">
                                        Want to climb the leaderboard?
                                    </h4>
                                    
                                    <div className="flex flex-col md:flex-row md:flex-nowrap md:justify-center items-start md:items-center gap-6 md:gap-4 lg:gap-14 relative z-10 mx-auto w-fit md:w-full">
                                        <div className="flex items-center gap-4 md:gap-2 lg:gap-3">
                                            <div className="w-10 h-10 shrink-0 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/10">
                                                <Swords className="w-5 h-5 text-red-500" />
                                            </div>
                                            <span className="text-base md:text-[13px] lg:text-sm font-semibold text-slate-300 text-left md:whitespace-nowrap">Win Prompt Battles</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-4 md:gap-2 lg:gap-3">
                                            <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/10">
                                                <LayoutGrid className="w-5 h-5 text-blue-500" />
                                            </div>
                                            <span className="text-base md:text-[13px] lg:text-sm font-semibold text-slate-300 text-left md:whitespace-nowrap">Get Remixed by Others</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-4 md:gap-2 lg:gap-3">
                                            <div className="w-10 h-10 shrink-0 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/10">
                                                <Sparkles className="w-5 h-5 text-yellow-500" />
                                            </div>
                                            <span className="text-base md:text-[13px] lg:text-sm font-semibold text-slate-300 text-left md:whitespace-nowrap">Publish High-Performing Prompts</span>
                                        </div>
                                    </div>
                                    
                                    <div className="pt-2 relative z-10">
                                        <Link href="/generate/ai-chat/prompt-battle">
                                            <Button 
                                                className="h-12 px-10 bg-primary hover:opacity-90 text-white border-0 rounded-xl shadow-[0_0_25px_rgba(124,58,237,0.4)] transition-all duration-300 group/btn"
                                            >
                                                <Flame className="w-5 h-5 mr-3 fill-white" />
                                                <span className="text-lg font-semibold">Start a Prompt Battle</span>
                                                <ArrowRight className="w-5 h-5 ml-3 group-hover/btn:translate-x-1 transition-transform" />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>

                            </div>
                        </div>
                     ) : (
                        <div className="p-8 text-center text-muted-foreground bg-card/30 rounded-2xl border border-dashed border-border/50">
                            No earnings data available yet.
                        </div>
                     )}
                </div>
            </div>

            {/* 2. Hall of Fame (Netflix-style Carousel) */}
            {/* 2. Hall of Fame (Netflix-style Carousel) */}
            <div className="space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 gap-3 md:gap-0">
                    {/* Header Row: Title (Left) + View All (Right on Mobile) */}
                    <div className="flex items-center justify-between w-full md:w-auto">
                        <h3 className="text-xl md:text-3xl text-secondary-foreground font-black flex items-center gap-2">
                            {/* <Trophy className="w-5 h-5 md:w-8 md:h-8 text-secondary-foreground fill-yellow-50/20" />  */}
                            Hall of Fame
                        </h3>
                         <Link href="/generate/ai-chat?mode=remix" className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 md:hidden">
                             View all <ArrowRight className="w-3 h-3" />
                         </Link>
                    </div>
                    
                    {/* Filters Row (Below on Mobile, Right on Desktop) */}
                    <div className="flex items-center gap-4">
                         {/* Desktop View All */}
                         <div className="flex gap-2">
                             {(['week', 'month', 'all'] as const).map((period) => (
                                 <button
                                     key={period}
                                     onClick={(e) => {
                                         e.stopPropagation();
                                         e.preventDefault();
                                         setHallOfFameFilter(period);
                                     }}
                                     className={cn(
                                         "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-normal md:font-bold transition-all border",
                                         hallOfFameFilter === period 
                                             ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]" 
                                             : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                     )}
                                 >
                                     {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
                                 </button>
                             ))}
                         </div>
                         <Link href="/generate/ai-chat?mode=remix" className="text-xs text-muted-foreground hover:text-primary transition-colors hidden md:flex items-center gap-1">
                             View all <ArrowRight className="w-3 h-3" />
                         </Link>
                    </div>
                </div>

                <div className="relative w-full group/carousel">
                    {/* Navigation Buttons */}
                    {showLeftScroll && !loadingGenerations && (
                        <button 
                            onClick={(e) => { 
                                e.stopPropagation(); 
                                e.preventDefault(); 
                                scrollCarousel('left'); 
                            }}
                            className="absolute left-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl hover:bg-black/80 hover:scale-110 transition-all"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                    )}
                    {showRightScroll && !loadingGenerations && (
                        <button 
                            onClick={(e) => { 
                                e.stopPropagation(); 
                                e.preventDefault(); 
                                scrollCarousel('right'); 
                            }}
                            className="absolute right-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl hover:bg-black/80 hover:scale-110 transition-all"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    )}

                    {/* Horizontal Scroll Container */}
                    <div 
                        ref={scrollContainerRef}
                        onScroll={checkScrollButtons}
                        className="flex overflow-x-auto gap-4 md:gap-8 pb-6 md:pb-12 snap-x mandatory no-scrollbar cursor-grab active:cursor-grabbing scroll-smooth"
                    >
                        <div className="shrink-0 md:w-0 snap-start" /> {/* Spacer for Rank 1 visibility */}
                        {loadingGenerations ? (
                           [...Array(6)].map((_, i) => (
                               <div key={i} className="flex-none w-[140px] md:w-[200px] aspect-[2/3] rounded-xl bg-secondary/30 animate-pulse snap-center" />
                           ))
                        ) : topGenerations.length > 0 ? (
                            topGenerations.slice(0, 10).map((gen, index) => (
                                <motion.div 
                                    key={gen.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.05 }}
                                    className="group relative flex-none w-[160px] md:w-[240px] aspect-[2/3] snap-start pt-4"
                                >
                                    {/* Big Rank Number — white outline (prompt-battle style) */}
                                    <div className="absolute -left-2 md:-left-6 bottom-0 z-20 text-[6rem] md:text-[9rem] leading-none font-black select-none transition-opacity duration-300 group-hover:opacity-0"
                                         style={{
                                             color: "rgba(0,0,0,0.85)",
                                             WebkitTextStroke: "4px rgba(255,255,255,0.95)",
                                             paintOrder: "stroke fill"
                                         }}>
                                        {index + 1}
                                    </div>

                                    {/* Card Container */}
                                    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-card border border-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105 group-hover:z-30 group-hover:shadow-[0_0_30px_rgba(var(--primary),0.3)]">
                                        
                                        {/* Image */}
                                        {gen.imageUrl ? (
                                            <Image 
                                                src={gen.imageUrl} 
                                                alt="Generation" 
                                                fill 
                                                className="object-cover transition-transform duration-700 group-hover:scale-110" 
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-secondary text-muted-foreground">
                                                <Sparkles className="w-8 h-8 opacity-20" />
                                            </div>
                                        )}
                                        
                                        {/* Gradient Overlay */}
                                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />

                                        {/* Hover Content */}
                                        <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px]">
                                            <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 space-y-2">
                                                <p className="text-white font-bold line-clamp-2 text-sm leading-tight text-shadow-sm">"{gen.prompt}"</p>

                                                <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                                                    <Link 
                                                        href={`/users/${gen.user?.username || gen.user?.user_name || 'anonymous'}`}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="flex items-center gap-2 text-white/80 hover:text-primary transition-colors cursor-pointer"
                                                    >
                                                        <Avatar className="w-5 h-5 border border-white/20">
                                                            <AvatarImage src={typeof gen.user?.profileImage === 'string' ? gen.user.profileImage : gen.user?.profileImage?.url} />
                                                            <AvatarFallback className="text-[8px] bg-black">
                                                                {gen.user?.user_name?.charAt(0)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="truncate max-w-[80px]">{gen.user?.user_name || "Anon"}</span>
                                                    </Link>
                                                    <div className="flex items-center gap-1 text-yellow-500 font-bold">
                                                        <Star className="w-3 h-3 fill-current" /> {gen.votes}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>


                                        {/* Mobile Always-Visible Stats */}
                                        <div className="absolute bottom-2 right-2 flex md:hidden items-center gap-1 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold">
                                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                            <span>{gen.votes}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                             <div className="w-full h-40 flex items-center justify-center text-muted-foreground border border-dashed rounded-xl">
                                No trending generations yet.
                             </div>
                        )}
                        
                        {/* Spacer for right padding scroll */}
                        <div className="flex-none md:w-0" />
                    </div>
                </div>
            </div>

        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------
// Sub-components for Legendary Leaderboard
// ------------------------------------------------------------------

function ShareButton({ earner, rank }: { earner: TopEarner; rank: number }) {
    const shareText = `🔥 I'm ranked #\${rank} on RentPrompts with \${earner.earnings.toLocaleString()} Joules! Come beat my score.`;
    const shareUrl = "https://rentprompts.com/community"; 

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: 'RentPrompts Leaderboard',
                text: shareText,
                url: shareUrl,
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(`\${shareText} \${shareUrl}`);
        }
    };

    return (
        <button 
            onClick={handleShare}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/50 hover:text-white transition-colors opacity-0 group-hover:opacity-100 backdrop-blur-sm z-50"
            title="Share this achievement"
        >
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
        </button>
    );
}

function PodiumStep({ earner, rank, delay, filter = 'week', nextEarnerEarnings }: { earner: TopEarner; rank: number; delay: number; filter?: 'week' | 'month' | 'all'; nextEarnerEarnings?: number }) {
    const isFirst = rank === 1;
    const isSecond = rank === 2;
    const isThird = rank === 3;

    // Calculate overtake (mock logic for now if nextEarner isn't passed, but structured for real data)
    const joulesToOvertake = nextEarnerEarnings ? (nextEarnerEarnings - earner.earnings + 1) : 0;
    
    return (
        <motion.div
            initial={{ opacity: 0, y: 100 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay, type: "spring", stiffness: 80, damping: 20 }}
            className={cn(
                "relative flex flex-col items-center justify-end shrink-0 group",
                isFirst ? "w-[35%] sm:w-[32%] z-30 -mx-2 sm:-mx-4" : 
                isSecond ? "w-[28%] sm:w-[26%] z-20" : 
                "w-[28%] sm:w-[26%] z-10"
            )}
        >
            {/* Avatar & Crown Container */}
            <div className="relative mb-2 sm:mb-4 flex flex-col items-center">
                {isFirst && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0, rotate: -20 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: delay + 0.4, type: "spring" }}
                        className="absolute -top-10 sm:-top-14 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)] z-50"
                    >
                         <Crown className="w-8 h-8 sm:w-12 sm:h-12 fill-yellow-400" />
                    </motion.div>
                )}
                {/* Silver/Bronze Crowns (smaller) */}
                {(isSecond || isThird) && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: delay + 0.4 }}
                        className={cn("absolute -top-6 sm:-top-8 z-40", isSecond ? "text-gray-300" : "text-orange-700")}
                    >
                         <Crown className="w-5 h-5 sm:w-7 sm:h-7 fill-current opacity-80" />
                    </motion.div>
                )}

                <div className="relative">
                    <Avatar className={cn(
                        "border-4 relative z-20",
                        isFirst ? "w-16 h-16 sm:w-24 sm:h-24 border-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.4)]" :
                        isSecond ? "w-12 h-12 sm:w-20 sm:h-20 border-gray-300 shadow-[0_0_20px_rgba(209,213,219,0.2)]" :
                        "w-12 h-12 sm:w-20 sm:h-20 border-orange-700 shadow-[0_0_20px_rgba(194,65,12,0.2)]"
                    )}>
                        <AvatarImage src={typeof earner.avatar === 'string' ? earner.avatar : earner.avatar?.url} className="object-cover" />
                        <AvatarFallback className="bg-background text-muted-foreground font-black text-lg">
                            {earner.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    
                    {/* Rank Badge */}
                    <div className={cn(
                        "absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-black text-white shadow-lg border border-white/20 z-30 whitespace-nowrap",
                        isFirst ? "bg-gradient-to-r from-yellow-600 to-yellow-400 shadow-yellow-500/50" :
                        isSecond ? "bg-gradient-to-r from-gray-500 to-gray-400 shadow-gray-500/50" :
                        "bg-gradient-to-r from-orange-800 to-orange-600 shadow-orange-900/50"
                    )}>
                        #{rank}
                    </div>
                </div>
            </div>

            {/* 3D Pedestal */}
            <div className={cn(
                "w-full rounded-t-lg sm:rounded-t-xl relative flex flex-col items-center justify-start pt-6 sm:pt-8 pb-4 shadow-2xl border-t border-white/10 overflow-hidden",
                isFirst ? "h-48 sm:h-64 bg-gradient-to-b from-yellow-500/20 via-yellow-900/40 to-black/80 ring-1 ring-yellow-500/30" :
                isSecond ? "h-40 sm:h-52 bg-gradient-to-b from-gray-400/20 via-gray-800/40 to-black/80 ring-1 ring-gray-400/30" :
                "h-32 sm:h-44 bg-gradient-to-b from-orange-700/20 via-orange-900/40 to-black/80 ring-1 ring-orange-800/30"
            )}>
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent skew-x-12 opacity-50" />

                {/* Pedestal Content */}
                <div className="relative z-10 text-center px-1 w-full space-y-1">
                    {isFirst && (
                        <div className="text-[8px] sm:text-[10px] font-bold text-yellow-200 uppercase tracking-widest mb-1 animate-pulse">
                            {filter === 'week' ? 'Weekly Champion' : filter === 'month' ? 'Monthly Champion' : 'All-Time Champion'}
                        </div>
                    )}
                    
                    <Link href={`/users/${earner.name}`} className="block hover:underline decoration-white/30 underline-offset-2">
                        <h4 className="font-black text-sm sm:text-lg text-white truncate px-2">
                            {earner.name}
                        </h4>
                    </Link>

                    <div className="flex items-center justify-center gap-1.5 py-1">
                        <span className={cn("font-black text-lg sm:text-2xl", 
                            isFirst ? "text-yellow-400" : isSecond ? "text-gray-200" : "text-orange-400"
                        )}>
                            {earner.earnings.toLocaleString()}
                        </span>
                        <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={20} height={20} className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>

                    <div className="text-[9px] sm:text-xs text-white/40 font-medium">
                        Joules Earned
                    </div>

                    {/* Overtake Stats (Mock logic for Podium) */}
                     {!isFirst && (
                          <div className="mt-2 sm:mt-4 pt-2 border-t border-white/5 text-[9px] sm:text-[10px] text-white/50">
                             {/* Mobile: Short Text */}
                             <span className="md:hidden">
                                 <span className="text-white/80 font-bold">+{joulesToOvertake.toLocaleString()}</span> to #{rank - 1}
                             </span>
                             {/* Desktop: Full Text */}
                             <span className="hidden md:inline">
                                 <span className="text-white/80 font-bold">+{joulesToOvertake.toLocaleString()} Joules</span> to overtake #{rank - 1}
                             </span>
                          </div>
                     )}
                    {isFirst && (
                         <div className="mt-2 sm:mt-4 pt-2 border-t border-white/5 text-[9px] sm:text-[10px] text-yellow-500/50">
                            Leading by <span className="text-yellow-500 font-bold">Many</span> Joules
                         </div>
                    )}
                </div>
            </div>
            
            <ShareButton earner={earner} rank={rank} />
        </motion.div>
    );
}

// ------------------------------------------------------------------
// Your Rank Widget (Sticky/Inline)
// ------------------------------------------------------------------

// function YourRankWidget() {
//     // Mock data for now - requires backend "getMyRank" endpoint
//     const mockRank = 42;
//     const mockJoules = 18;
//     const joulesToNextTier = 7;
//     const nextTier = "Top 20";

//     return (
//         <motion.div 
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             viewport={{ once: true }}
//             className="relative mx-auto max-w-2xl mt-8 mb-12"
//         >
//             <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-yellow-500/20 to-orange-500/20 blur-xl opacity-50" />
//             <div className="relative bg-black/60 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_30px_rgba(234,179,8,0.1)]">
                
//                 {/* <div className="flex items-center gap-4">
//                     <div className="bg-yellow-500/10 p-3 rounded-full border border-yellow-500/20">
//                         <Users className="w-6 h-6 text-yellow-500" />
//                     </div>
//                     <div>
//                         <div className="flex items-baseline gap-2">
//                              <span className="text-sm text-muted-foreground">Your Rank</span>
//                              <span className="text-2xl font-black text-white">#{mockRank}</span>
//                         </div>
//                         <div className="text-xs text-yellow-500/80 font-bold mt-1 flex items-center gap-1">
//                              <Flame className="w-3 h-3 fill-current" />
//                              Only {joulesToNextTier} Joules away from {nextTier}
//                         </div>
//                     </div>
//                 </div> */}

//                 {/* <div className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-2 border border-white/5">
//                     <span className="text-xl font-black text-yellow-400">{mockJoules}</span>
//                     <span className="text-sm text-white/50">Joules</span>
//                     <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={20} height={20} className="w-5 h-5" />
//                 </div> */}
//             </div>
//         </motion.div>
//     );
// }