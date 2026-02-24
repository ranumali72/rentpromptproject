"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Swords, Loader2, Sparkles, Info, Copy, Check, User, Cpu, Zap, Users, Star, ChevronLeft, ChevronRight, TrendingUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import confetti from 'canvas-confetti';
import { fetchBattlePairs, voteBattle, fetchLeaderboardStats, getMyRank, fetchBattleHistory, LeaderboardUser, LeaderboardGeneration, BattleHistoryItem } from '@/services/community/communityServices';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface BattlePair {
    left: any;
    right: any;
}

export default function BattlePage() {
    // User state - fetch same way as MultiGenChatbot
    const [user, setUser] = useState<any>(null);
    const [userLoading, setUserLoading] = useState(true);

    const [hasVoted, setHasVoted] = useState<"left" | "right" | null>(null);
    const [battlePair, setBattlePair] = useState<BattlePair | null>(null);
    const [loading, setLoading] = useState(false);
    const [submittingVote, setSubmittingVote] = useState(false);
    const [copiedSide, setCopiedSide] = useState<"left" | "right" | null>(null);
    const [leftImageLoaded, setLeftImageLoaded] = useState(false);
    const [rightImageLoaded, setRightImageLoaded] = useState(false);
    const [sessionVotedIds, setSessionVotedIds] = useState<Set<string>>(new Set());
    const [showNextButton, setShowNextButton] = useState(false);

    // Leaderboard state
    const [topEarners, setTopEarners] = useState<LeaderboardUser[]>([]);
    const [mostVoted, setMostVoted] = useState<LeaderboardGeneration[]>([]);
    const [earnersLoading, setEarnersLoading] = useState(true);
    const [votedLoading, setVotedLoading] = useState(true);
    const [leaderboardPeriod, setLeaderboardPeriod] = useState<'week' | 'month' | 'all'>('all');
    const [mostVotedPeriod, setMostVotedPeriod] = useState<'week' | 'month' | 'all'>('all');
    const [myRank, setMyRank] = useState<{ rank: number; joulesToNext: number; nextTier: string; earnings: number; slug: string } | null>(null);
    const [history, setHistory] = useState<BattleHistoryItem[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [selectedEarner, setSelectedEarner] = useState<LeaderboardUser | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // Infinite scroll state for earners list
    const [earnersPage, setEarnersPage] = useState(1);
    const [earnersHasMore, setEarnersHasMore] = useState(true);
    const [earnersLoadingMore, setEarnersLoadingMore] = useState(false);
    const earnersListRef = React.useRef<HTMLDivElement>(null);
    const earnersSentinelRef = React.useRef<HTMLDivElement>(null);

    // Copy state for Battle Recap modal
    const [copiedRecapSide, setCopiedRecapSide] = useState<'left' | 'right' | null>(null);

    const handleCopyRecapPrompt = async (side: 'left' | 'right') => {
        const prompt = side === 'left' ? selectedHistoryBattle?.left?.prompt : selectedHistoryBattle?.right?.prompt;
        if (prompt) {
            await navigator.clipboard.writeText(prompt);
            setCopiedRecapSide(side);
            toast.success('Prompt copied!');
            setTimeout(() => setCopiedRecapSide(null), 2000);
        }
    };

    // Carousel Scroll Logic
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const [showLeftScroll, setShowLeftScroll] = useState(false);
    const [showRightScroll, setShowRightScroll] = useState(true);
    const [selectedHistoryBattle, setSelectedHistoryBattle] = useState<any>(null);

    const checkScrollButtons = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftScroll(scrollLeft > 0);
            setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10);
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
    }, [mostVoted]);

    // Fetch user - EXACT same way as MultiGenChatbot does
    useEffect(() => {
        const fetchUser = async () => {
            setUserLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
                    { credentials: "include" }
                );
                if (res.ok) {
                    const data = await res.json();
                    if (data.data) {
                        setUser(data.data);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch user:", err);
            } finally {
                setUserLoading(false);
            }
        };
        fetchUser();
    }, []);

    // Fetch Top Earners whenever period changes
    useEffect(() => {
        const fetchEarners = async () => {
            setEarnersLoading(true);
            setEarnersPage(1);
            try {
                // Fetch 13: top 3 go to podium, next 10 go to list
                const earnersResponse = await fetchLeaderboardStats('earners', leaderboardPeriod, 13, 1);
                if (earnersResponse.success) {
                    const data = earnersResponse.data as LeaderboardUser[];
                    setTopEarners(data);
                    setEarnersHasMore(data.length === 13);
                }
            } catch (error) {
                console.error('Error fetching earners:', error);
            } finally {
                setEarnersLoading(false);
            }
        };
        fetchEarners();
    }, [leaderboardPeriod]);

    // Load more earners (infinite scroll)
    const loadMoreEarners = async () => {
        if (earnersLoadingMore || !earnersHasMore) return;
        setEarnersLoadingMore(true);
        const nextPage = earnersPage + 1;
        try {
            const result = await fetchLeaderboardStats('earners', leaderboardPeriod, 10, nextPage);
            if (result.success) {
                const more = result.data as LeaderboardUser[];
                if (more.length < 10) setEarnersHasMore(false);
                if (more.length > 0) {
                    setTopEarners(prev => {
                        const existingIds = new Set(prev.map(e => e.id));
                        const unique = more.filter(e => !existingIds.has(e.id));
                        return [...prev, ...unique];
                    });
                    setEarnersPage(nextPage);
                }
            } else {
                setEarnersHasMore(false);
            }
        } catch (e) {
            console.error('Error loading more earners:', e);
        } finally {
            setEarnersLoadingMore(false);
        }
    };

    // IntersectionObserver for earners infinite scroll (inside scrollable container)
    useEffect(() => {
        const scrollEl = earnersListRef.current;
        if (!scrollEl) return;
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && earnersHasMore && !earnersLoadingMore) {
                    loadMoreEarners();
                }
            },
            { root: scrollEl, threshold: 0.1 }
        );
        if (earnersSentinelRef.current) observer.observe(earnersSentinelRef.current);
        return () => observer.disconnect();
    }, [earnersHasMore, earnersLoadingMore, earnersPage]);

    // Fetch Most Voted whenever period changes
    useEffect(() => {
        const fetchVoted = async () => {
            setVotedLoading(true);
            try {
                const votedResponse = await fetchLeaderboardStats('voted', mostVotedPeriod, 100, 1);
                if (votedResponse.success) {
                    setMostVoted(votedResponse.data as LeaderboardGeneration[]);
                }
            } catch (error) {
                console.error('Error fetching most voted:', error);
            } finally {
                setVotedLoading(false);
            }
        };
        fetchVoted();
    }, [mostVotedPeriod]);

    // Fetch user rank
    useEffect(() => {
        if (user) {
            const fetchRank = async () => {
                try {
                    const rankData = await getMyRank();
                    setMyRank(rankData);
                } catch (error) {
                    console.error('Error fetching user rank:', error);
                }
            };
            fetchRank();
        }
    }, [user]);

    // Fetch history
    useEffect(() => {
        if (user) {
            const fetchHistoryData = async () => {
                setHistoryLoading(true);
                try {
                    const result = await fetchBattleHistory(1, 10);
                    if (result.success) {
                        setHistory(result.data);
                    }
                } catch (error) {
                    console.error('Error fetching history:', error);
                } finally {
                    setHistoryLoading(false);
                }
            };
            fetchHistoryData();
        }
    }, [user]);

    // Load battle after user check
    useEffect(() => {
        if (!userLoading) {
            console.log('[BattlePage] User loaded:', user ? user.email || user.id : 'Guest');
            loadBattle();
        }
    }, [userLoading]);

    // Reset showNextButton when battle changes
    useEffect(() => {
        if (!hasVoted) {
            setShowNextButton(false);
            setCopiedSide(null);
        } else {
            const timer = setTimeout(() => setShowNextButton(true), 800);
            return () => clearTimeout(timer);
        }
    }, [hasVoted]);

    const loadBattle = async () => {
        setLoading(true);
        setHasVoted(null);
        setLeftImageLoaded(false);
        setRightImageLoaded(false);
        try {
            let attempts = 0;
            let pair = null;

            while (attempts < 3) {
                pair = await fetchBattlePairs();
                console.log('[BattlePage] fetchBattlePairs returned:', pair);

                if (!pair) break;

                if (sessionVotedIds.has(pair.left.id) || sessionVotedIds.has(pair.right.id)) {
                    console.log("Skipping duplicate battle pair from session cache");
                    pair = null;
                    attempts++;
                    continue;
                }
                break;
            }

            setBattlePair(pair);
        } catch (error) {
            console.error('Error loading battle:', error);
            toast.error("Failed to load battle pairs");
        } finally {
            setLoading(false);
        }
    };

    // EXACT same handleVote as modal
    const handleVote = async (side: "left" | "right") => {
        // Guest Guard - EXACT same as modal
        if (!user) {
            toast.error("Please login to vote in battle");
            window.location.href = `/sign-in?from=${encodeURIComponent('/community/battle')}`;
            return;
        }

        if (hasVoted || !battlePair || submittingVote) return;

        setSessionVotedIds(prev => {
            const next = new Set(prev);
            if (battlePair.left?.id) next.add(battlePair.left.id);
            if (battlePair.right?.id) next.add(battlePair.right.id);
            return next;
        });

        setHasVoted(side);
        setSubmittingVote(true);

        try {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
            toast.success(`Vote recorded! Creator earned 2 Joules`);

            const result = await voteBattle(
                battlePair.left.id,
                battlePair.right.id,
                side
            );

            if (result.alreadyVoted) {
                toast.info('Already voted, loading next battle...');
                setHasVoted(null);
                setSubmittingVote(false);
                await loadBattle();
                return;
            }

            // Refresh history after a vote
            const historyResult = await fetchBattleHistory(1, 10);
            if (historyResult.success) {
                setHistory(historyResult.data);
            }

            if (result.statusChanged) {
                toast.success(`Promoted to published! 🎉`);
            }

        } catch (error: any) {
            console.error('Vote error:', error);
            setHasVoted(null);

            if (error.response?.status === 401) {
                toast.error('Please login to vote');
            } else {
                toast.error('Failed to record vote. Please try again.');
            }
        } finally {
            setSubmittingVote(false);
        }
    };

    // Helper functions - EXACT same as modal
    const getImage = (item: any) => {
        if (!item) return '';
        if (item.mediaUrl) return item.mediaUrl;
        return typeof item.images?.[0]?.image === 'string'
            ? item.images[0].image
            : item.images?.[0]?.image?.url || '';
    };

    const getCreatorName = (item: any) => {
        if (!item) return 'Anonymous';
        if (item.creatorName) return item.creatorName;
        if (!item.user) return 'Anonymous';
        if (typeof item.user === 'string') return 'Creator';
        return item.user.name || item.user.username || item.user.email?.split('@')[0] || 'Creator';
    };

    const getModelName = (item: any) => {
        if (!item) return 'AI Model';
        if (item.modelName) return item.modelName;
        if (!item.model) return 'AI Model';
        if (typeof item.model === 'string') return 'AI Model';
        return item.model.name || 'AI Model';
    };

    const handleCopyPrompt = async (side: "left" | "right") => {
        const item = side === 'left' ? battlePair?.left : battlePair?.right;
        if (item?.prompt) {
            await navigator.clipboard.writeText(item.prompt);
            setCopiedSide(side);
            toast.success('Prompt copied!');
            setTimeout(() => setCopiedSide(null), 2000);
        }
    };

    const getVoteCount = (item: any, side: "left" | "right") => {
        let count = item.votes || item.likes || 0;
        if (hasVoted === side) count += 1;
        return count;
    };

    const getTimeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    return (
        <div className="min-h-screen bg-background pt-16 relative overflow-hidden">

            <div className="relative z-10 flex flex-col items-center justify-start xl:justify-center min-h-0 xl:min-h-[calc(100vh-4rem)] w-full max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-4 md:pt-8">
                <div className="max-w-md md:max-w-5xl mx-auto w-full">
                    
                    {/* Battle Card Container */}
                    <div className="relative shadow-2xl p-3 md:p-10 overflow-hidden">
                        
                        {/* Header inside Card */}
                        <div className="text-center mb-4 md:mb-10 relative z-10">
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center justify-center gap-2 md:gap-4 mb-2"
                            >
                                <h1 className="font-black uppercase tracking-wider text-white flex flex-row flex-wrap items-center justify-center gap-x-2 gap-y-0 md:gap-4 text-center leading-none">
                                    <span className="text-xl md:text-5xl text-yellow-500">⚔️</span>
                                    <span className="text-xl sm:text-2xl md:text-5xl">PROMPT</span>
                                    <span className="text-xl sm:text-2xl md:text-5xl text-secondary-foreground">BATTLE ARENA</span>
                                    <span className="text-xl md:text-5xl text-yellow-500">⚔️</span>
                                </h1>
                            </motion.div>
                            <div className="flex items-center justify-center gap-2">
                                <p className="text-muted-foreground text-[10px] md:text-sm">Theme: <span className="text-blue-500 font-bold">Best Generation Wins</span></p>
                                <div className="relative group">
                                    <Info className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground/70 hover:text-primary transition-colors cursor-help" />
                                    
                                    {/* Hover Modal */}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 p-4 bg-[#0F0A1F] border border-white/10 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 pointer-events-none group-hover:pointer-events-auto">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2 text-primary font-bold">
                                                <Trophy className="w-4 h-4 text-yellow-500" />
                                                <span className="text-[#6366f1]">Win Rewards!</span>
                                            </div>
                                            
                                            <p className="text-xs text-muted-foreground leading-relaxed">
                                                When your creation wins a battle, you'll earn{" "}
                                                <span className="inline-flex items-center gap-1 font-bold text-white">
                                                    2
                                                    <Image
                                                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                        alt="Joule"
                                                        width={14}
                                                        height={14}
                                                        className="w-3.5 h-3.5"
                                                    />
                                                </span>{" "}
                                                as a reward! Keep creating amazing content to earn more.
                                            </p>
                                            
                                            <div className="h-px bg-white/10 w-full" />
                                            
                                            <p className="text-[10px] text-muted-foreground/60 italic text-center">
                                                Vote for the best generation to help decide the winner!
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Arena Content */}
                        {loading || userLoading ? (
                            <div className="relative flex flex-row gap-2 md:gap-8 lg:gap-12 items-center justify-center">
                                {/* Left image skeleton */}
                                <div className="flex-1 flex flex-col gap-3 md:gap-4">
                                    <div className="w-full aspect-square rounded-2xl md:rounded-3xl bg-white/5 animate-pulse border-2 border-white/10" />
                                    <div className="w-full h-8 md:h-14 rounded-xl md:rounded-2xl bg-white/5 animate-pulse" />
                                </div>
                                {/* VS badge skeleton */}
                                <div className="absolute left-1/2 top-[40%] md:top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                                    <div className="w-8 h-8 md:w-14 md:h-14 rounded-full bg-red-900/40 border-2 border-red-800/30 animate-pulse" />
                                </div>
                                {/* Right image skeleton */}
                                <div className="flex-1 flex flex-col gap-3 md:gap-4">
                                    <div className="w-full aspect-square rounded-2xl md:rounded-3xl bg-white/5 animate-pulse border-2 border-white/10" />
                                    <div className="w-full h-8 md:h-14 rounded-xl md:rounded-2xl bg-white/5 animate-pulse" />
                                </div>
                            </div>
                        ) : !battlePair ? (
                            <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/5">
                                <p className="text-muted-foreground mb-4">No battles available right now.</p>
                                <Button variant="outline" onClick={loadBattle}>Refresh</Button>
                            </div>
                        ) : (
                            <div className="relative flex flex-row gap-2 md:gap-8 lg:gap-12 items-center lg:items-stretch justify-center">
                                {/* Left Fighter */}
                                <div className="flex-1 flex flex-col gap-3 md:gap-4">
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleVote("left")}
                                        className={cn(
                                            "relative group rounded-2xl md:rounded-3xl overflow-hidden aspect-square border-2 transition-all duration-500 cursor-pointer flex items-center justify-center bg-black/40",
                                            hasVoted === "left"
                                                ? "border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]"
                                                : "border-white/10 hover:border-primary/50"
                                        )}
                                    >
                                        {!leftImageLoaded && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
                                                <Loader2 className="w-6 h-6 md:w-12 md:h-12 animate-spin text-primary" />
                                            </div>
                                        )}
                                        <Image
                                            src={getImage(battlePair.left)}
                                            alt="Left"
                                            width={600}
                                            height={600}
                                            className={cn(
                                                "object-cover w-full h-full transition-opacity duration-300",
                                                !leftImageLoaded && "opacity-0"
                                            )}
                                            onLoad={() => setLeftImageLoaded(true)}
                                        />
                                        {hasVoted && (
                                            /* Voted Overlay Left */
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-2 z-10"
                                            >
                                                <div className="text-2xl md:text-5xl font-black text-white mb-1">{getVoteCount(battlePair.left, "left")}</div>
                                                <div className="text-[8px] md:text-xs text-primary font-bold uppercase tracking-widest mb-4">VOTES</div>
                                                
                                                <div className="flex flex-wrap justify-center items-center gap-2 mb-4">
                                                    <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                                                         <User className="w-3 h-3 text-white" />
                                                         <span className="text-[10px] md:text-xs font-bold text-white max-w-[80px] truncate">{getCreatorName(battlePair.left)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                                                         <Cpu className="w-3 h-3 text-white" />
                                                         <span className="text-[10px] md:text-xs font-bold text-white max-w-[80px] truncate">{getModelName(battlePair.left)}</span>
                                                    </div>
                                                </div>

                                                <p className="text-[10px] md:text-xs text-white/90 text-center line-clamp-3 px-2 md:px-6 mb-4 italic font-medium leading-relaxed max-w-full overflow-hidden">
                                                    "{battlePair.left.prompt}"
                                                </p>

                                                <Button 
                                                    size="sm" 
                                                    variant="secondary" 
                                                    className="h-7 md:h-8 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 gap-2 text-[10px] md:text-xs font-medium"
                                                    onClick={(e) => { e.stopPropagation(); handleCopyPrompt("left"); }}
                                                >
                                                    {copiedSide === "left" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                                    {copiedSide === "left" ? "Copied" : "Copy"}
                                                </Button>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                    <Button
                                        onClick={() => showNextButton ? loadBattle() : handleVote("left")}
                                        disabled={loading || (!!hasVoted && !showNextButton)}
                                        className={cn(
                                            "w-full py-1.5 md:py-6 text-[10px] md:text-lg font-black tracking-normal md:tracking-wider rounded-xl md:rounded-2xl transition-all duration-300",
                                            hasVoted === "left"
                                                ? "bg-green-600"
                                                : "bg-[#1a1625] hover:bg-primary border border-white/5"
                                        )}
                                    >
                                        {hasVoted === "left" ? "✓" : (
                                            <>
                                                <span className="md:hidden">LEFT</span>
                                                <span className="hidden md:inline">VOTE LEFT</span>
                                            </>
                                        )}
                                    </Button>
                                </div>

                                {/* VS Badge - Absolute Center */}
                                <div className="absolute left-1/2 top-[40%] md:top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
                                    {!showNextButton ? (
                                        <div className={cn(
                                            "w-8 h-8 md:w-14 md:h-14 rounded-full bg-red-600 border-2 border-[#0F0A1F] text-white font-black italic text-xs md:text-xl shadow-xl flex items-center justify-center transition-all duration-300 transform rotate-12",
                                            hasVoted ? "scale-0 opacity-0" : "scale-100 opacity-100"
                                        )}>
                                            VS
                                        </div>
                                    ) : (
                                        <div className="pointer-events-auto">
                                            <Button
                                                onClick={async () => { await loadBattle(); }}
                                                disabled={loading}
                                                className="rounded-full h-10 md:h-14 px-4 md:px-8 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg border-2 border-[#0F0A1F] animate-in zoom-in duration-300"
                                            >
                                                <span className="text-xs md:text-lg font-bold flex items-center gap-2">
                                                    Next <Sparkles className="w-3 h-3 md:w-4 md:h-4" />
                                                </span>
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Right Fighter */}
                                <div className="flex-1 flex flex-col gap-3 md:gap-4">
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleVote("right")}
                                        className={cn(
                                            "relative group rounded-2xl md:rounded-3xl overflow-hidden aspect-square border-2 transition-all duration-500 cursor-pointer flex items-center justify-center bg-black/40",
                                            hasVoted === "right"
                                                ? "border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]"
                                                : "border-white/10 hover:border-primary/50"
                                        )}
                                    >
                                        {!rightImageLoaded && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
                                                <Loader2 className="w-6 h-6 md:w-12 md:h-12 animate-spin text-primary" />
                                            </div>
                                        )}
                                        <Image
                                            src={getImage(battlePair.right)}
                                            alt="Right"
                                            width={600}
                                            height={600}
                                            className={cn(
                                                "object-cover w-full h-full transition-opacity duration-300",
                                                !rightImageLoaded && "opacity-0"
                                            )}
                                            onLoad={() => setRightImageLoaded(true)}
                                        />
                                        {hasVoted && (
                                            /* Voted Overlay Right */
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-2 z-10"
                                            >
                                                <div className="text-2xl md:text-5xl font-black text-white mb-1">{getVoteCount(battlePair.right, "right")}</div>
                                                <div className="text-[8px] md:text-xs text-primary font-bold uppercase tracking-widest mb-4">VOTES</div>
                                                
                                                <div className="flex flex-wrap justify-center items-center gap-2 mb-4">
                                                    <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                                                         <User className="w-3 h-3 text-white" />
                                                         <span className="text-[10px] md:text-xs font-bold text-white max-w-[80px] truncate">{getCreatorName(battlePair.right)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                                                         <Cpu className="w-3 h-3 text-white" />
                                                         <span className="text-[10px] md:text-xs font-bold text-white max-w-[80px] truncate">{getModelName(battlePair.right)}</span>
                                                    </div>
                                                </div>

                                                <p className="text-[10px] md:text-xs text-white/90 text-center line-clamp-3 px-2 md:px-6 mb-4 italic font-medium leading-relaxed max-w-full overflow-hidden">
                                                    "{battlePair.right.prompt}"
                                                </p>

                                                <Button 
                                                    size="sm" 
                                                    variant="secondary" 
                                                    className="h-7 md:h-8 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 gap-2 text-[10px] md:text-xs font-medium"
                                                    onClick={(e) => { e.stopPropagation(); handleCopyPrompt("right"); }}
                                                >
                                                    {copiedSide === "right" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                                    {copiedSide === "right" ? "Copied" : "Copy"}
                                                </Button>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                    <Button
                                        onClick={() => showNextButton ? loadBattle() : handleVote("right")}
                                        disabled={loading || (!!hasVoted && !showNextButton)}
                                        className={cn(
                                            "w-full py-1.5 md:py-6 text-[10px] md:text-lg font-black tracking-normal md:tracking-wider rounded-xl md:rounded-2xl transition-all duration-300",
                                            hasVoted === "right"
                                                ? "bg-green-600"
                                                : "bg-[#1a1625] hover:bg-primary border border-white/5"
                                        )}
                                    >
                                        {hasVoted === "right" ? "✓" : (
                                            <>
                                                <span className="md:hidden">RIGHT</span>
                                                <span className="hidden md:inline">VOTE RIGHT</span>
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* BATTLE ARENA DASHBOARD */}
            <div className="relative py-10 w-full max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="space-y-16">

                    {/* Header */}
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl md:text-5xl font-black tracking-tight">
                            Battle <span className="text-secondary-foreground">Hub</span>
                        </h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            The coliseum of creativity. Vote for your favorites and see who's dominating the arena.
                        </p>
                    </div>

                    {/* Vertical Layout Sections */}
                    <div className="space-y-16">

                        {/* TOP: Top Creators (Swapped Up) */}
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 gap-3 md:gap-0 mb-6">
                                <div className="flex flex-col gap-0.5 w-full md:w-auto">
                                    <h3 className="text-xl md:text-3xl font-black text-secondary-foreground flex items-center gap-2">
                                        Top Earners
                                    </h3>
                                    <p className="text-muted-foreground font-medium tracking-wide text-[10px] md:text-sm">
                                        Ranked by <span className="text-foreground font-bold">Battles</span> & <span className="text-foreground font-bold">Remixes</span> Earnings.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {(['week', 'month', 'all'] as const).map((period) => (
                                        <button
                                            key={period}
                                            onClick={() => setLeaderboardPeriod(period)}
                                            className={cn(
                                                "px-3 py-1 rounded-full text-xs font-medium md:font-bold transition-all border flex-none",
                                                leaderboardPeriod === period
                                                    ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]"
                                                    : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                            )}
                                        >
                                            {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {earnersLoading ? (
                                <div className="space-y-4">
                                    {/* Banner Podium skeleton */}
                                    <div className="w-full max-w-4xl mx-auto mb-2 px-2">
                                        <div className="flex flex-row items-end justify-center w-full min-h-[200px] md:min-h-[340px] gap-2 md:gap-6">
                                            {/* Rank 2 */}
                                            <div className="w-[30%] max-w-[160px] h-[195px] md:h-[260px] bg-white/5 animate-pulse border-t-2 border-x border-white/10 rounded-t-sm" />
                                            {/* Rank 1 */}
                                            <div className="w-[36%] max-w-[200px] h-[235px] md:h-[320px] bg-primary/5 animate-pulse border-t-4 border-x border-yellow-500/20 rounded-t-sm z-10 -mx-2 shadow-[0_0_30px_rgba(234,179,8,0.05)]" />
                                            {/* Rank 3 */}
                                            <div className="w-[30%] max-w-[160px] h-[195px] md:h-[260px] bg-white/5 animate-pulse border-t-2 border-x border-white/10 rounded-t-sm" />
                                        </div>
                                    </div>
                                    {/* List rows skeleton */}
                                    <div className="bg-card/40 backdrop-blur-md rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-xl mx-auto max-w-3xl">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4">
                                                <div className="w-6 h-3.5 bg-white/10 rounded animate-pulse flex-none" />
                                                <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse flex-none" />
                                                <div className="flex-1 space-y-2">
                                                    <div className="w-28 h-3.5 bg-white/10 rounded animate-pulse" />
                                                    <div className="w-44 h-2.5 bg-white/5 rounded animate-pulse hidden sm:block" />
                                                </div>
                                                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                                                    <div className="w-6 h-4 bg-white/10 rounded animate-pulse" />
                                                    <div className="w-3.5 h-3.5 rounded-full bg-white/10 animate-pulse" />
                                                </div>
                                            </div>
                                        ))}
                                        {/* Purple pinned row skeleton */}
                                        <div className="border-t border-purple-500/20 bg-purple-900/10 flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4">
                                            <div className="w-6 h-3.5 bg-purple-500/20 rounded animate-pulse flex-none" />
                                            <div className="w-10 h-10 rounded-full bg-purple-500/20 animate-pulse border-2 border-purple-500/30 flex-none" />
                                            <div className="flex-1 space-y-2">
                                                <div className="w-24 h-3.5 bg-purple-500/20 rounded animate-pulse" />
                                                <div className="w-36 h-2.5 bg-purple-500/10 rounded animate-pulse hidden sm:block" />
                                            </div>
                                            <div className="flex items-center gap-2 bg-purple-900/30 px-3 py-1.5 rounded-lg border border-purple-500/20">
                                                <div className="w-6 h-4 bg-purple-500/20 rounded animate-pulse" />
                                                <div className="w-3.5 h-3.5 rounded-full bg-purple-500/20 animate-pulse" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : topEarners.length === 0 ? (
                                <div className="text-center py-20 text-muted-foreground bg-card/40 rounded-xl border border-dashed border-white/5">
                                    No data available for this period
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {/* 1. Top 3 'Banner Podium' (Independent Section) */}
                                    <div className="w-full max-w-4xl mx-auto mb-2 relative z-10 px-2">
                                         <div className="flex flex-row items-end justify-center w-full min-h-[200px] md:min-h-[340px] shrink-0 gap-2 md:gap-6">
                                            
                                            {/* Rank 2 (Left) */}
                                            {topEarners[1] && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 50 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.2 }}
                                                    className="relative w-[30%] max-w-[160px] h-[195px] md:h-[260px] flex flex-col hover:scale-105 transition-transform duration-300 group"
                                                >
                                                    {/* Banner Shape Container */}
                                                    <div className="absolute inset-0 bg-[#0f0f10] border-t-2 border-x border-slate-600 shadow-xl" 
                                                         style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 88%, 50% 100%, 0% 88%)' }}>
                                                        {/* Gradient Removed */}
                                                    </div>

                                                    <div className="relative z-10 flex flex-col items-center h-full pt-3 md:pt-6 pb-5 md:pb-8 px-1 text-center justify-start">
                                                        {/* Avatar with Badge */}
                                                        <div className="relative mb-3 group-hover:-translate-y-1 transition-transform duration-300">
                                                            <Link href={`/users/${topEarners[1].name}`}>
                                                                <div className="w-10 h-10 md:w-16 md:h-16 rounded-full border-2 border-slate-500 bg-black overflow-hidden shadow-lg group-hover:shadow-slate-500/30 transition-shadow">
                                                                    {topEarners[1].avatar && (typeof topEarners[1].avatar === 'object' && 'url' in topEarners[1].avatar) ? (
                                                                        <Image src={(topEarners[1].avatar as any).url} alt={topEarners[1].name} width={80} height={80} className="object-cover w-full h-full" />
                                                                    ) : <User className="w-full h-full p-2 text-muted-foreground" />}
                                                                </div>
                                                            </Link>
                                                            {/* Rank Badge */}
                                                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-500 text-white text-[10px] md:text-sm font-black w-5 h-5 md:w-7 md:h-7 rounded-full flex items-center justify-center border-2 border-[#0f0f10] shadow-sm z-20">
                                                                2
                                                            </div>
                                                        </div>

                                                        {/* Name */}
                                                        <Link href={`/users/${topEarners[1].name}`} className="w-full px-1">
                                                            <h3 className="text-slate-200 font-bold text-[10px] md:text-base truncate hover:text-white hover:underline transition-colors">
                                                                {topEarners[1].name}
                                                            </h3>
                                                        </Link>
                                                        
                                                        {/* Score Block */}
                                                        <div className="flex flex-col items-center mt-2 w-full pb-2">
                                                            <div className="flex items-center gap-1">
                                                                <span className="text-white font-black text-xs md:text-lg">{topEarners[1].earnings.toLocaleString()}</span>
                                                                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="w-3 h-3 md:w-4 md:h-4" />
                                                            </div>
                                                            <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider mt-1 scale-90">Joules Earned</span>
                                                            
                                                            <span className="text-[8px] md:text-[10px] text-slate-400/80 font-medium leading-tight px-1 mt-1 block w-full truncate">
                                                                 {/* Mobile: Short Text */}
                                                                 <span className="md:hidden">
                                                                     +{Math.max(0, topEarners[0].earnings - topEarners[1].earnings + 1).toLocaleString()} to #1
                                                                 </span>
                                                                 {/* Desktop: Full Text */}
                                                                 <span className="hidden md:inline">
                                                                     +{Math.max(0, topEarners[0].earnings - topEarners[1].earnings + 1).toLocaleString()} Joules to overtake #1
                                                                 </span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {/* Rank 1 (Center) */}
                                            {topEarners[0] && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.1 }}
                                                    className="relative w-[36%] max-w-[200px] h-[235px] md:h-[320px] flex flex-col z-20 -mx-2 hover:scale-105 transition-transform duration-300 group"
                                                >
                                                    {/* Banner Shape */}
                                                    <div className="absolute inset-0 bg-[#0f0f10] border-t-4 border-x border-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.1)]"
                                                         style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 88%, 50% 100%, 0% 88%)' }}>
                                                        {/* Gradient Removed */}
                                                    </div>

                                                    <div className="relative z-10 flex flex-col items-center h-full pt-4 md:pt-10 pb-5 md:pb-12 px-1 text-center justify-start">
                                                        {/* Crown & Avatar with Badge */}
                                                        <div className="relative mb-3 group-hover:-translate-y-1 transition-transform duration-300">
                                                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-yellow-500 drop-shadow-lg z-20 animate-bounce-slow">
                                                                <Crown className="w-6 h-6 md:w-8 md:h-8 fill-yellow-500" />
                                                            </div>
                                                            <Link href={`/users/${topEarners[0].name}`}>
                                                                <div className="w-16 h-16 md:w-24 md:h-24 rounded-full border-[3px] border-yellow-500 bg-black overflow-hidden shadow-[0_0_20px_rgba(234,179,8,0.3)] relative z-10 group-hover:shadow-[0_0_30px_rgba(234,179,8,0.5)] transition-shadow">
                                                                    {topEarners[0].avatar && (typeof topEarners[0].avatar === 'object' && 'url' in topEarners[0].avatar) ? (
                                                                        <Image src={(topEarners[0].avatar as any).url} alt={topEarners[0].name} width={100} height={100} className="object-cover w-full h-full" />
                                                                    ) : <User className="w-full h-full p-4 text-muted-foreground" />}
                                                                </div>
                                                            </Link>
                                                            {/* Rank Badge Resequenced */}
                                                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-yellow-500 text-black text-xs md:text-lg font-black w-6 h-6 md:w-9 md:h-9 rounded-full flex items-center justify-center border-[3px] border-[#0f0f10] shadow-lg z-30">
                                                                1
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="mb-2 mt-1">
                                                            <span className="text-[8px] md:text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/20 uppercase">
                                                                {leaderboardPeriod === 'week' ? 'Weekly Champion' : leaderboardPeriod === 'month' ? 'Monthly Champion' : 'All-Time Champion'}
                                                            </span>
                                                        </div>

                                                        {/* Name */}
                                                        <Link href={`/users/${topEarners[0].name}`} className="w-full px-2 mb-1">
                                                            <h3 className="text-white font-black text-sm md:text-xl truncate hover:underline transition-colors">
                                                                {topEarners[0].name}
                                                            </h3>
                                                        </Link>

                                                        {/* Score Block */}
                                                        <div className="flex flex-col items-center mt-auto w-full pb-3">
                                                            <div className="flex items-center gap-1">
                                                                <span className="text-white font-black text-lg md:text-2xl">{topEarners[0].earnings.toLocaleString()}</span>
                                                                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={18} height={18} className="w-4 h-4 md:w-5 md:h-5" />
                                                            </div>
                                                            <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider mt-1 scale-90">Joules Earned</span>

                                                            <span className="text-[8px] md:text-[10px] text-yellow-500/80 font-medium tracking-wide leading-tight mt-1">
                                                                Leading by <span className="text-yellow-400 font-bold">Many</span> Joules
                                                            </span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {/* Rank 3 (Right) */}
                                            {topEarners[2] && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 50 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.3 }}
                                                    className="relative w-[30%] max-w-[160px] h-[195px] md:h-[260px] flex flex-col hover:scale-105 transition-transform duration-300 group"
                                                >
                                                    {/* Banner Shape */}
                                                    <div className="absolute inset-0 bg-[#0f0f10] border-t-2 border-x border-orange-700 shadow-xl" 
                                                         style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 88%, 50% 100%, 0% 88%)' }}>
                                                        {/* Gradient Removed */}
                                                    </div>

                                                    <div className="relative z-10 flex flex-col items-center h-full pt-3 md:pt-6 pb-5 md:pb-8 px-1 text-center justify-start">
                                                        {/* Avatar with Badge */}
                                                        <div className="relative mb-3 group-hover:-translate-y-1 transition-transform duration-300">
                                                            <Link href={`/users/${topEarners[2].name}`}>
                                                                <div className="w-10 h-10 md:w-16 md:h-16 rounded-full border-2 border-orange-700 bg-black overflow-hidden shadow-lg group-hover:shadow-orange-700/30 transition-shadow">
                                                                    {topEarners[2].avatar && (typeof topEarners[2].avatar === 'object' && 'url' in topEarners[2].avatar) ? (
                                                                        <Image src={(topEarners[2].avatar as any).url} alt={topEarners[2].name} width={80} height={80} className="object-cover w-full h-full" />
                                                                    ) : <User className="w-full h-full p-2 text-muted-foreground" />}
                                                                </div>
                                                            </Link>
                                                            {/* Rank Badge */}
                                                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-orange-700 text-white text-[10px] md:text-sm font-black w-5 h-5 md:w-7 md:h-7 rounded-full flex items-center justify-center border-2 border-[#0f0f10] shadow-sm z-20">
                                                                3
                                                            </div>
                                                        </div>

                                                        {/* Name */}
                                                        <Link href={`/users/${topEarners[2].name}`} className="w-full px-1">
                                                            <h3 className="text-slate-200 font-bold text-[10px] md:text-base truncate hover:text-white hover:underline transition-colors">
                                                                {topEarners[2].name}
                                                            </h3>
                                                        </Link>
                                                        
                                                        {/* Score Block */}
                                                        <div className="flex flex-col items-center mt-2 w-full pb-2">
                                                            <div className="flex items-center gap-1">
                                                                <span className="text-white font-black text-xs md:text-lg">{topEarners[2].earnings.toLocaleString()}</span>
                                                                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="w-3 h-3 md:w-4 md:h-4" />
                                                            </div>
                                                            <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider mt-1 scale-90">Joules Earned</span>

                                                            <span className="text-[8px] md:text-[10px] text-orange-500/80 font-medium leading-tight px-1 mt-1 block w-full truncate">
                                                                 {/* Mobile: Short Text */}
                                                                 <span className="md:hidden">
                                                                     +{Math.max(0, topEarners[1].earnings - topEarners[2].earnings + 1).toLocaleString()} to #2
                                                                 </span>
                                                                 {/* Desktop: Full Text */}
                                                                 <span className="hidden md:inline">
                                                                     +{Math.max(0, topEarners[1].earnings - topEarners[2].earnings + 1).toLocaleString()} Joules to overtake #2
                                                                 </span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>

                                    {/* 2. Remaining Users List (Boxed Container) */}
                                    <div className="mx-auto max-w-4xl bg-[#0A0A0B] rounded-2xl border border-white/20 shadow-xl overflow-hidden flex flex-col relative z-0">
                                        
                                        {/* Scrollable List with Infinite Scroll */}
                                        {topEarners.length > 3 && (
                                            <div className="divide-y divide-white/20 overflow-hidden relative z-0 bg-[#0A0A0B]">
                                                <div
                                                    ref={earnersListRef}
                                                    className="max-h-[300px] md:max-h-[400px] overflow-y-auto custom-scrollbar"
                                                >
                                                    {topEarners.slice(3).map((earner, i) => {
                                                        // Skip current user — they appear in the pinned My Rank row
                                                        if (user && earner.id === user.id) return null;

                                                        const index = i + 3;
                                                        const nextEarner = topEarners[index - 1];
                                                        const joulesToOvertake = nextEarner ? Math.max(0, nextEarner.earnings - earner.earnings + 1) : 0;
                                                        return (
                                                            <motion.div
                                                                key={earner.id}
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                transition={{ delay: Math.min(i, 10) * 0.05 }}
                                                                className="block transition-all duration-300"
                                                            >
                                                                <div className="flex items-center justify-between px-3 md:px-6 py-2 md:py-3 w-full h-full hover:bg-white/5 transition-colors group">
                                                                    {/* Rank */}
                                                                    <div className="text-xs md:text-sm font-bold text-white/60 w-5 md:w-6 text-center shrink-0 group-hover:text-white transition-colors">
                                                                        #{index + 1}
                                                                    </div>
                                                                    
                                                                    {/* Avatar */}
                                                                    <Link href={`/users/${earner.name}`} className="shrink-0 mx-2 md:mx-3">
                                                                        <Avatar className="w-6 h-6 md:w-8 md:h-8 border border-white/10 group-hover:border-primary/50 transition-colors">
                                                                            <AvatarImage src={(earner.avatar && typeof earner.avatar === 'object' && 'url' in earner.avatar) ? earner.avatar.url : ''} alt={earner.name} />
                                                                            <AvatarFallback className="bg-primary/20 text-primary text-[10px] md:text-xs font-bold">{earner.name.charAt(0).toUpperCase()}</AvatarFallback>
                                                                        </Avatar>
                                                                    </Link>

                                                                    {/* Name */}
                                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                                        <Link href={`/users/${earner.name}`} className="hover:underline underline-offset-2 decoration-primary/50 w-fit">
                                                                            <span className="text-[10px] md:text-sm font-bold text-white truncate block">
                                                                                {earner.name}
                                                                            </span>
                                                                        </Link>
                                                                    </div>

                                                                    {/* Comparison Text (Desktop) */}
                                                                    <div className="hidden md:block text-xs font-medium text-white/50 text-right mr-4 shrink-0">
                                                                        +{joulesToOvertake.toLocaleString()} Joules to overtake #{index}
                                                                    </div>
                                                                    
                                                                    {/* Joules Pill */}
                                                                    <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 md:px-2 md:py-1 rounded-full border border-white/5 shrink-0">
                                                                        <span className="font-bold text-white text-[10px] md:text-sm">{earner.earnings.toLocaleString()}</span>
                                                                        <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={14} height={14} className="w-3 h-3 md:w-4 md:h-4" />
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        );
                                                    })}

                                                    {/* Infinite scroll sentinel — inside scrollable div */}
                                                    <div ref={earnersSentinelRef} className="py-3 flex justify-center">
                                                        {earnersLoadingMore && (
                                                            <Loader2 className="w-5 h-5 text-primary animate-spin" />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Sticky My Rank Footer */}
                                        {myRank && myRank.rank > 3 && (
                                            <div className="border-t border-yellow-500/20 bg-[#1a0b2e]/95 backdrop-blur-xl p-3 md:p-4 sticky bottom-0 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
                                                <div className="flex items-center justify-between w-full hover:bg-white/5 transition-colors group rounded-lg px-2 py-1.5 -mx-2">
                                                    {/* Rank (Not Clickable) */}
                                                    <span className="text-xs md:text-sm font-bold text-white/60 w-5 md:w-6 text-center shrink-0 group-hover:text-white transition-colors">
                                                        #{myRank.rank}
                                                    </span>
                                                    
                                                    {/* Avatar (Clickable) */}
                                                    <Link href={`/users/${myRank.slug || user?.email?.split('@')[0] || user?.user_name}`} className="shrink-0 mx-2 md:mx-3">
                                                        <Avatar className="w-6 h-6 md:w-8 md:h-8 border border-purple-500/50 group-hover:border-purple-400 transition-colors">
                                                            <AvatarImage src={user?.profileImage && (typeof user.profileImage === 'string' ? user.profileImage : user.profileImage.url)} />
                                                            <AvatarFallback className="bg-purple-500/20 text-purple-300 text-[10px] md:text-xs font-bold">
                                                                {(user?.user_name || user?.email || "?").charAt(0).toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    </Link>

                                                    {/* Name (Clickable with hover underline) */}
                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                        <Link 
                                                            href={`/users/${myRank.slug || user?.email?.split('@')[0] || user?.user_name}`} 
                                                            className="hover:underline underline-offset-2 decoration-purple-500/50 w-fit"
                                                        >
                                                            <span className="text-[10px] md:text-sm font-bold text-white truncate block">
                                                                {user?.user_name || user?.email?.split('@')[0] || "User"}
                                                            </span>
                                                        </Link>
                                                    </div>

                                                    {/* Right Side: Overtake Stats + Total Earnings (Not Clickable) */}
                                                    <div className="flex items-center gap-2 text-xs font-medium shrink-0">
                                                        {myRank.joulesToNext > 0 && (
                                                            <span className="hidden md:block text-white/50 text-center leading-tight">
                                                                +{myRank.joulesToNext.toLocaleString()} Joules to overtake #{myRank.rank - 1}
                                                            </span>
                                                        )}

                                                        {/* Total Earnings Pill */}
                                                        <div className="flex items-center gap-1 bg-purple-500/20 px-1.5 py-0.5 md:px-2 md:py-1 rounded-full border border-purple-500/30">
                                                            <span className="font-bold text-purple-100 text-[10px] md:text-sm">
                                                                {myRank.earnings?.toLocaleString() || 0}
                                                            </span>
                                                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={14} height={14} className="w-3 h-3 md:w-4 md:h-4" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Most Voted Prompts (Swapped Down) */}
                        <div className="pt-8 border-t border-white/5 space-y-6">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 gap-3 md:gap-0 mb-6">
                                <h3 className="text-xl md:text-3xl font-black text-secondary-foreground">
                                    Top Generations
                                </h3>
                                <div className="flex items-center gap-2">
                                    {(['week', 'month', 'all'] as const).map((period) => (
                                        <button
                                            key={period}
                                            onClick={() => setMostVotedPeriod(period)}
                                            className={cn(
                                                "px-3 py-1 rounded-full text-xs font-medium md:font-bold transition-all border flex-none",
                                                mostVotedPeriod === period
                                                    ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]"
                                                    : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                            )}
                                        >
                                            {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {votedLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                                </div>
                            ) : (
                                <div className="relative w-full group/carousel">
                                    {/* Navigation Buttons */}
                                    {showLeftScroll && (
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
                                    {showRightScroll && (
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
                                        <div className="shrink-0 md:w-0 snap-start" />
                                        {mostVoted.length === 0 ? (
                                             <div className="w-full h-40 flex items-center justify-center text-muted-foreground border border-dashed rounded-xl shrink-0">
                                                No voted prompts available
                                             </div>
                                        ) : (
                                            mostVoted.map((gen, index) => (
                                                <motion.div
                                                    key={gen.id}
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    whileInView={{ opacity: 1, scale: 1 }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className="group relative flex-none w-[160px] md:w-[240px] aspect-[2/3] snap-start pt-4"
                                                >
                                                    {/* Big Rank Number */}
                                                    <div className="absolute -left-2 md:-left-6 bottom-0 z-20 text-[6rem] md:text-[9rem] leading-none font-black text-transparent select-none transition-opacity duration-300 group-hover:opacity-0"
                                                         style={{
                                                             WebkitTextStroke: '2px rgba(255,255,255,0.3)',
                                                         }}>
                                                        {index + 1}
                                                    </div>
                                                    <div className="absolute -left-2 md:-left-6 bottom-0 z-40 text-[6rem] md:text-[9rem] leading-none font-black text-black/50 select-none transition-opacity duration-300 group-hover:opacity-0">
                                                        {index + 1}
                                                    </div>

                                                    {/* Card Container */}
                                                    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-card border border-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105 group-hover:z-30 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]">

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
                                                                    <div className="flex items-center gap-2 text-white/80 hover:text-primary transition-colors cursor-pointer">
                                                                        <Avatar className="w-5 h-5 border border-white/20">
                                                                            <AvatarImage src={typeof gen.user?.profileImage === 'string' ? gen.user.profileImage : gen.user?.profileImage?.url} />
                                                                            <AvatarFallback className="text-[8px] bg-black">
                                                                                {gen.creatorName?.charAt(0) || 'U'}
                                                                            </AvatarFallback>
                                                                        </Avatar>
                                                                        <span className="truncate max-w-[80px]">{gen.creatorName || gen.user?.user_name || "Anon"}</span>
                                                                    </div>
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
                                        )}
                                        <div className="flex-none md:w-0" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* BOTTOM: Battle History Section */}
                        {user && (
                        <div className="pt-4 border-t border-white/5 space-y-6">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 gap-3 md:gap-0 mb-6">
                                <h3 className="text-xl md:text-3xl font-black text-secondary-foreground">
                                    Your Battle History
                                </h3>
                                {user && history.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground font-medium bg-white/5 px-3 py-1 rounded-full border border-white/5">
                                            Showing last 10 battles
                                        </span>
                                    </div>
                                )}
                            </div>

                            {!user ? (
                                <div className="p-8 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center">
                                    <p className="text-muted-foreground">Login to see your activity and history in the arena.</p>
                                </div>
                            ) : historyLoading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                                </div>
                            ) : history.length === 0 ? (
                                <div className="p-8 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center">
                                    <p className="text-muted-foreground">You haven't participated in any battles yet. Start voting to see your history!</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {history.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            onClick={() => setSelectedHistoryBattle(item)}
                                            className="group relative p-3 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 hover:scale-[1.02] hover:bg-white/10 transition-all duration-300 overflow-hidden cursor-pointer shadow-lg hover:shadow-purple-500/10"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 flex gap-1 items-center">
                                                    <div className={cn(
                                                        "relative w-12 h-12 rounded-lg overflow-hidden border-2",
                                                        item.winner === 'left' ? "border-green-500/50" : "border-transparent"
                                                    )}>
                                                        <Image
                                                            src={item.left?.imageUrl || ''}
                                                            alt="Left"
                                                            fill
                                                            className="object-cover"
                                                        />
                                                        {item.winner === 'left' && (
                                                            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                                                                <Check className="w-5 h-5 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="text-[10px] font-bold text-white/30 italic">VS</span>
                                                    <div className={cn(
                                                        "relative w-12 h-12 rounded-lg overflow-hidden border-2",
                                                        item.winner === 'right' ? "border-green-500/50" : "border-transparent"
                                                    )}>
                                                        <Image
                                                            src={item.right?.imageUrl || ''}
                                                            alt="Right"
                                                            fill
                                                            className="object-cover"
                                                        />
                                                        {item.winner === 'right' && (
                                                            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                                                                <Check className="w-5 h-5 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] text-muted-foreground">
                                                        {getTimeAgo(item.votedAt)}
                                                    </p>
                                                    <p className="text-xs font-bold text-white">
                                                        Voted {item.winner.toUpperCase()}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                        )}

                    </div>
                </div>
            </div>

            {/* User Profile Quick View Modal */}
            <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
                <DialogContent className="sm:max-w-md bg-[#0A0A0B] border border-white/10 text-white p-0 overflow-hidden shadow-2xl">
                    {selectedEarner && (
                        <div className="flex flex-col items-center pt-10 pb-6 px-6 relative">
                            {/* Background Glow */}
                            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-purple-500/10 to-transparent pointer-events-none" />
                            
                            {/* Avatar */}
                            <div className="relative w-24 h-24 rounded-full p-1 mb-4 bg-gradient-to-br from-purple-500/20 to-blue-500/20 z-10">
                                <div className="w-full h-full rounded-full overflow-hidden bg-black border-2 border-white/10">
                                    {selectedEarner.avatar && (typeof selectedEarner.avatar === 'object' && 'url' in selectedEarner.avatar) ? (
                                        <Image src={(selectedEarner.avatar as any).url} alt={selectedEarner.name} width={96} height={96} className="object-cover w-full h-full" />
                                    ) : <User className="w-full h-full p-6 text-muted-foreground" />}
                                </div>
                            </div>
                            
                            <h2 className="text-xl font-bold text-white mb-1 z-10">{selectedEarner.name}</h2>
                            <p className="text-sm text-muted-foreground mb-8 z-10">@{selectedEarner.username}</p>
                            
                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-4 w-full mb-8 z-10">
                                <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1 font-bold">Rank</p>
                                    <p className="text-3xl font-black text-white">#{topEarners.findIndex(e => e.id === selectedEarner.id) + 1}</p>
                                </div>
                                <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                                     <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1 font-bold">Earnings</p>
                                     <div className="flex justify-center items-baseline gap-1">
                                        <p className="text-3xl font-black text-yellow-400">{selectedEarner.earnings.toLocaleString()}</p>
                                        <span className="text-[10px] text-yellow-600 font-bold">J</span>
                                     </div>
                                </div>
                            </div>

                            {/* Action Button */}
                            {selectedEarner.username && selectedEarner.username !== 'anonymous' ? (
                                <Link href={`/users/${selectedEarner.username}`} className="w-full z-10">
                                    <Button className="w-full bg-white text-black hover:bg-white/90 font-bold h-11 rounded-xl">
                                        Visit Full Profile
                                    </Button>
                                </Link>
                            ) : (
                                <Button disabled className="w-full bg-white/5 text-muted-foreground border border-white/5 cursor-not-allowed h-11 rounded-xl font-medium">
                                    Full Profile Unavailable
                                </Button>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Battle History Recap Modal */}
            <Dialog open={!!selectedHistoryBattle} onOpenChange={(open) => !open && setSelectedHistoryBattle(null)}>
                <DialogContent className="sm:max-w-4xl bg-[#0F0A1F] border border-white/10 text-white p-0 overflow-hidden shadow-2xl">
                    {selectedHistoryBattle && (
                        <div className="p-6 relative">
                            {/* Close Button */}
                            <button 
                                onClick={() => setSelectedHistoryBattle(null)}
                                className="absolute top-2 right-2 p-2 rounded-full bg-black/50 hover:bg-red-500/20 text-white hover:text-red-500 transition-colors z-[100]"
                            >
                                <X className="w-6 h-6" />
                            </button>
                             {/* Header */}
                             <div className="text-center mb-8">
                                <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider mb-2 text-white">Battle Recap</h2>
                                <p className="text-sm text-muted-foreground">
                                    You voted for <span className="text-green-500 font-bold uppercase">{selectedHistoryBattle.winner}</span> • {getTimeAgo(selectedHistoryBattle.votedAt)}
                                </p>
                             </div>

                             <div className="flex flex-row gap-2 md:gap-12 items-center justify-center relative">
                                {/* Left Side */}
                                <div className={cn(
                                    "relative group flex-1 md:flex-none w-full md:w-[280px] aspect-square rounded-2xl overflow-hidden border-2 md:border-4 transition-all duration-300",
                                    selectedHistoryBattle.winner === 'left' 
                                        ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)] ring-4 ring-green-500/20" 
                                        : "border-white/5 opacity-50 grayscale hover:grayscale-0 hover:opacity-100"
                                )}>
                                    <Image 
                                        src={selectedHistoryBattle.left?.imageUrl || ''} 
                                        alt="Left" 
                                        fill 
                                        className="object-cover" 
                                    />
                                    {selectedHistoryBattle.winner === 'left' && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500 text-black text-[10px] md:text-sm font-black px-2 md:px-4 py-1 md:py-1.5 rounded-full flex items-center gap-1 md:gap-1.5 z-10 shadow-lg shadow-green-500/40 pointer-events-none whitespace-nowrap">
                                            <Check className="w-3 h-3 md:w-4 md:h-4" /> YOUR VOTE
                                        </div>
                                    )}
                                    {/* Overlay info */}
                                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-6 text-center backdrop-blur-sm">
                                         <p className="text-sm font-medium italic text-gray-200 leading-relaxed mb-3 line-clamp-4">"{selectedHistoryBattle.left?.prompt}"</p>
                                         <div className="flex items-center gap-2 mt-auto">
                                            <div className="bg-white/10 p-1.5 rounded-full">
                                                <User className="w-3 h-3 text-primary" />
                                            </div>
                                            <p className="text-xs text-primary font-bold">{selectedHistoryBattle.left?.creator}</p>
                                         </div>
                                         <Button
                                             size="sm"
                                             variant="secondary"
                                             className="mt-3 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 gap-1.5 text-[10px] font-medium"
                                             onClick={(e) => { e.stopPropagation(); handleCopyRecapPrompt('left'); }}
                                         >
                                             {copiedRecapSide === 'left' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                             {copiedRecapSide === 'left' ? 'Copied!' : 'Copy Prompt'}
                                         </Button>
                                    </div>
                                </div>

                                {/* VS Badge - Absolute Center */}
                                 <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-red-600 border-4 border-[#0F0A1F] flex items-center justify-center shadow-xl rotate-12">
                                        <span className="text-white font-black italic text-lg md:text-2xl">VS</span>
                                      </div>
                                 </div>

                                {/* Right Side */}
                                <div className={cn(
                                    "relative group flex-1 md:flex-none w-full md:w-[280px] aspect-square rounded-2xl overflow-hidden border-2 md:border-4 transition-all duration-300",
                                    selectedHistoryBattle.winner === 'right' 
                                        ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)] ring-4 ring-green-500/20" 
                                        : "border-white/5 opacity-50 grayscale hover:grayscale-0 hover:opacity-100"
                                )}>
                                    <Image 
                                        src={selectedHistoryBattle.right?.imageUrl || ''} 
                                        alt="Right" 
                                        fill 
                                        className="object-cover" 
                                    />
                                    {selectedHistoryBattle.winner === 'right' && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500 text-black text-[10px] md:text-sm font-black px-2 md:px-4 py-1 md:py-1.5 rounded-full flex items-center gap-1 md:gap-1.5 z-10 shadow-lg shadow-green-500/40 pointer-events-none whitespace-nowrap">
                                            YOUR VOTE <Check className="w-3 h-3 md:w-4 md:h-4" />
                                        </div>
                                    )}
                                     <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-6 text-center backdrop-blur-sm">
                                         <p className="text-sm font-medium italic text-gray-200 leading-relaxed mb-3 line-clamp-4">"{selectedHistoryBattle.right?.prompt}"</p>
                                         <div className="flex items-center gap-2 mt-auto">
                                            <div className="bg-white/10 p-1.5 rounded-full">
                                                <User className="w-3 h-3 text-primary" />
                                            </div>
                                            <p className="text-xs text-primary font-bold">{selectedHistoryBattle.right?.creator}</p>
                                         </div>
                                         <Button
                                             size="sm"
                                             variant="secondary"
                                             className="mt-3 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 gap-1.5 text-[10px] font-medium"
                                             onClick={(e) => { e.stopPropagation(); handleCopyRecapPrompt('right'); }}
                                         >
                                             {copiedRecapSide === 'right' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                             {copiedRecapSide === 'right' ? 'Copied!' : 'Copy Prompt'}
                                         </Button>
                                    </div>
                                </div>
                             </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
