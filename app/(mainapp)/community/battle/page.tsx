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
    const [leaderboardPeriod, setLeaderboardPeriod] = useState<'week' | 'month' | 'all'>('week');
    const [myRank, setMyRank] = useState<{ rank: number; joulesToNext: number; nextTier: string } | null>(null);
    const [history, setHistory] = useState<BattleHistoryItem[]>([]);
        const [historyLoading, setHistoryLoading] = useState(false);
    const [selectedEarner, setSelectedEarner] = useState<LeaderboardUser | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // Carousel Scroll Logic
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const [showLeftScroll, setShowLeftScroll] = useState(false);
    const [showRightScroll, setShowRightScroll] = useState(true);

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
            try {
                const earnersResponse = await fetchLeaderboardStats('earners', leaderboardPeriod, 10, 1);
                if (earnersResponse.success) {
                    setTopEarners(earnersResponse.data as LeaderboardUser[]);
                }
            } catch (error) {
                console.error('Error fetching earners:', error);
            } finally {
                setEarnersLoading(false);
            }
        };
        fetchEarners();
    }, [leaderboardPeriod]);

    // Fetch Most Voted once on mount (All Time)
    useEffect(() => {
        const fetchVoted = async () => {
            setVotedLoading(true);
            try {
                const votedResponse = await fetchLeaderboardStats('voted', 'all', 12, 1);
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
    }, []);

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
            {/* Premium Animated Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/5 rounded-full blur-[120px]"></div>
                <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] bg-indigo-600/5 rounded-full blur-[100px]"></div>
            </div>

            <div className="relative z-10 min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center pt-24 pb-20 px-4">
                <div className="max-w-5xl mx-auto w-full">
                    {/* Header - same as modal */}
                    <div className="text-center mb-10 relative">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-center gap-4 mb-2"
                        >
                            <h1 className="text-xl md:text-2xl font-black uppercase tracking-[0.2em] text-white flex items-center gap-4">
                                <span className="text-lg">⚔️</span>
                                PROMPT BATTLE ARENA
                                <span className="text-lg">⚔️</span>
                            </h1>
                        </motion.div>
                        <div className="flex items-center justify-center gap-2">
                            <p className="text-muted-foreground text-sm">Theme: <span className="text-blue-500 font-bold">Best Generation Wins</span></p>
                            <div className="relative group">
                                <Info className="w-4 h-4 text-muted-foreground/70 hover:text-primary transition-colors cursor-help" />
                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 p-3 bg-background/95 backdrop-blur-md border border-primary/30 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                                    <div className="text-sm space-y-2">
                                        <p className="font-semibold text-primary flex items-center gap-1.5">
                                            <Trophy className="w-4 h-4 text-yellow-500" />
                                            Win Rewards!
                                        </p>
                                        <p className="text-muted-foreground text-xs leading-relaxed">
                                            When your creation wins a battle, you'll earn{" "}
                                            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                                                2
                                                <Image
                                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                    alt="Joule"
                                                    width={14}
                                                    height={14}
                                                    className="w-4 h-4"
                                                />
                                            </span>{" "}
                                            as a reward!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Arena Content */}
                    {loading || userLoading ? (
                        <div className="flex justify-center items-center py-32">
                            <Loader2 className="w-10 h-10 animate-spin text-primary" />
                        </div>
                    ) : !battlePair ? (
                        <div className="text-center py-32 bg-secondary/10 rounded-2xl border border-border/30">
                            <p className="text-muted-foreground mb-4">No battles available right now.</p>
                            <Button variant="outline" onClick={loadBattle}>Refresh</Button>
                        </div>
                    ) : (
                        <div className="relative flex flex-col lg:flex-row gap-8 lg:gap-12 items-center lg:items-stretch justify-center">
                            {/* Left Fighter */}
                            <div className="flex-1 flex flex-col gap-4">
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleVote("left")}
                                    className={cn(
                                        "relative group rounded-2xl overflow-hidden min-h-[300px] md:min-h-[450px] border-2 transition-all duration-500 cursor-pointer flex items-center justify-center bg-black/40 backdrop-blur-sm",
                                        hasVoted === "left"
                                            ? "border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]"
                                            : "border-white/10 hover:border-primary/50"
                                    )}
                                >
                                    {!leftImageLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
                                            <Loader2 className="w-12 h-12 animate-spin text-primary" />
                                        </div>
                                    )}
                                    <Image
                                        src={getImage(battlePair.left)}
                                        alt="Left"
                                        width={600}
                                        height={600}
                                        className={cn(
                                            "object-contain max-h-[400px] w-auto transition-opacity duration-300",
                                            !leftImageLoaded && "opacity-0"
                                        )}
                                        onLoad={() => setLeftImageLoaded(true)}
                                    />
                                    {hasVoted && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-6 z-10"
                                        >
                                            <motion.div
                                                initial={{ y: 20 }}
                                                animate={{ y: 0 }}
                                                className="text-center"
                                            >
                                                <p className="text-6xl font-black text-white mb-2 tracking-tighter drop-shadow-lg leading-none">{getVoteCount(battlePair.left, "left")}</p>
                                                <p className="text-sm text-primary font-bold uppercase tracking-[0.2em] mb-6">VOTES</p>

                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/5 backdrop-blur-sm">
                                                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                                                                <User className="w-3 h-3 text-white" />
                                                            </div>
                                                            <span className="text-xs font-bold text-white/90">{getCreatorName(battlePair.left)}</span>
                                                        </div>
                                                        {battlePair.left.modelName && (
                                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/5 backdrop-blur-sm">
                                                                <Cpu className="w-3 h-3 text-white/70" />
                                                                <span className="text-xs font-bold text-white/80">{battlePair.left.modelName}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <p className="text-sm text-white/90 font-medium italic max-w-[280px] line-clamp-3 leading-relaxed text-center">
                                                        "{battlePair.left?.prompt || 'No prompt info'}"
                                                    </p>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => { e.stopPropagation(); handleCopyPrompt("left"); }}
                                                        className={cn(
                                                            "rounded-full border transition-all",
                                                            copiedSide === "left"
                                                                ? "bg-green-500/20 border-green-500/50 text-green-400"
                                                                : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                                                        )}
                                                    >
                                                        {copiedSide === "left" ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                                        {copiedSide === "left" ? "Copied!" : "Copy Prompt"}
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </motion.div>
                                <Button
                                    onClick={() => showNextButton ? loadBattle() : handleVote("left")}
                                    disabled={loading || (!!hasVoted && !showNextButton)}
                                    className={cn(
                                        "w-full py-7 text-lg font-black tracking-wider rounded-2xl transition-all duration-300 transform",
                                        hasVoted === "left"
                                            ? "bg-green-600 shadow-[0_0_20px_rgba(22,163,74,0.4)]"
                                            : "bg-secondary hover:bg-primary hover:scale-[1.02] shadow-xl"
                                    )}
                                >
                                    {hasVoted === "left" ? "✓ SELECTED" : "VOTELEFT"}
                                </Button>
                            </div>

                            {/* VS Badge / Next Battle - Responsive Positioning */}
                            <div className="lg:absolute left-1/2 top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 z-30 flex items-center justify-center py-2 lg:py-0">
                                {!showNextButton ? (
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="relative"
                                    >
                                        <div className={cn(
                                            "relative w-12 h-12 rounded-full bg-red-600 text-white font-italic text-xl shadow-xl flex items-center justify-center transition-all duration-300 italic",
                                            hasVoted ? "scale-0 opacity-0" : "scale-100 opacity-100"
                                        )}>
                                            VS
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                    >
                                        <Button
                                            onClick={async () => {
                                                await loadBattle();
                                            }}
                                            disabled={loading}
                                            className="rounded-full px-8 py-6 bg-[#6366f1] hover:bg-[#4f46e5] text-white shadow-[0_0_20px_rgba(99,102,241,0.5)] border-0 transition-all scale-100 hover:scale-105"
                                        >
                                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                                <div className="flex items-center gap-2">
                                                    <Sparkles className="w-5 h-5 fill-white text-white" />
                                                    <span className="text-lg font-bold">Next Battle</span>
                                                </div>
                                            )}
                                        </Button>
                                    </motion.div>
                                )}
                            </div>

                            {/* Right Fighter */}
                            <div className="flex-1 flex flex-col gap-4">
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleVote("right")}
                                    className={cn(
                                        "relative group rounded-2xl overflow-hidden min-h-[300px] md:min-h-[450px] border-2 transition-all duration-500 cursor-pointer flex items-center justify-center bg-black/40 backdrop-blur-sm",
                                        hasVoted === "right"
                                            ? "border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]"
                                            : "border-white/10 hover:border-primary/50"
                                    )}
                                >
                                    {!rightImageLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
                                            <Loader2 className="w-12 h-12 animate-spin text-primary" />
                                        </div>
                                    )}
                                    <Image
                                        src={getImage(battlePair.right)}
                                        alt="Right"
                                        width={600}
                                        height={600}
                                        className={cn(
                                            "object-contain max-h-[400px] w-auto transition-opacity duration-300",
                                            !rightImageLoaded && "opacity-0"
                                        )}
                                        onLoad={() => setRightImageLoaded(true)}
                                    />
                                    {hasVoted && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center p-6 z-10"
                                        >
                                            <motion.div
                                                initial={{ y: 20 }}
                                                animate={{ y: 0 }}
                                                className="text-center"
                                            >
                                                <p className="text-6xl font-black text-white mb-2 tracking-tighter drop-shadow-lg leading-none">{getVoteCount(battlePair.right, "right")}</p>
                                                <p className="text-sm text-primary font-bold uppercase tracking-[0.2em] mb-6">VOTES</p>

                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/5 backdrop-blur-sm">
                                                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                                                                <User className="w-3 h-3 text-white" />
                                                            </div>
                                                            <span className="text-xs font-bold text-white/90">{getCreatorName(battlePair.right)}</span>
                                                        </div>
                                                        {battlePair.right.modelName && (
                                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/5 backdrop-blur-sm">
                                                                <Cpu className="w-3 h-3 text-white/70" />
                                                                <span className="text-xs font-bold text-white/80">{battlePair.right.modelName}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <p className="text-sm text-white/90 font-medium italic max-w-[280px] line-clamp-3 leading-relaxed text-center">
                                                        "{battlePair.right?.prompt || 'No prompt info'}"
                                                    </p>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => { e.stopPropagation(); handleCopyPrompt("right"); }}
                                                        className={cn(
                                                            "rounded-full border transition-all",
                                                            copiedSide === "right"
                                                                ? "bg-green-500/20 border-green-500/50 text-green-400"
                                                                : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                                                        )}
                                                    >
                                                        {copiedSide === "right" ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                                        {copiedSide === "right" ? "Copied!" : "Copy Prompt"}
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </motion.div>
                                <Button
                                    onClick={() => showNextButton ? loadBattle() : handleVote("right")}
                                    disabled={loading || (!!hasVoted && !showNextButton)}
                                    className={cn(
                                        "w-full py-7 text-lg font-black tracking-wider rounded-2xl transition-all duration-300 transform",
                                        hasVoted === "right"
                                            ? "bg-green-600 shadow-[0_0_20px_rgba(22,163,74,0.4)]"
                                            : "bg-secondary hover:bg-primary hover:scale-[1.02] shadow-xl"
                                    )}
                                >
                                    {hasVoted === "right" ? "✓ SELECTED" : "VOTERIGHT"}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* BATTLE ARENA DASHBOARD */}
            <div className="relative border-t border-white/5 py-16 px-4 bg-black/20 backdrop-blur-3xl">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Header */}
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl md:text-5xl font-black tracking-tight">
                            Battle <span className="text-secondary-foreground">Hub</span>
                        </h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            The coliseum of creativity. Vote for your favorites and see who's dominating the arena.
                        </p>
                    </div>

                    {/* Vertical Layout Sections */}
                    <div className="space-y-16">

                        {/* TOP: Most Voted Prompts */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl md:text-3xl font-black text-purple-400">
                                    Most Voted
                                </h3>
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
                        <div className="pt-8 border-t border-white/5 space-y-6">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <h3 className="text-xl md:text-3xl font-black text-purple-400 flex items-center gap-2">
                                    <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-yellow-500" />
                                    Top Creators
                                </h3>
                                <div className="flex items-center gap-2">
                                    {(['week', 'month', 'all'] as const).map((period) => (
                                        <button
                                            key={period}
                                            onClick={() => setLeaderboardPeriod(period)}
                                            className={cn(
                                                "px-3 py-1 rounded-full text-xs font-bold transition-all",
                                                leaderboardPeriod === period
                                                    ? "bg-purple-500/30 text-purple-300 border border-purple-400/50"
                                                    : "bg-purple-500/10 text-muted-foreground border border-purple-400/20 hover:border-purple-400/40"
                                            )}
                                        >
                                            {period === 'week' ? 'Week' : period === 'month' ? 'Month' : 'All Time'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {earnersLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                                </div>
                            ) : topEarners.length === 0 ? (
                                <div className="text-center py-20 text-muted-foreground bg-card/40 rounded-xl border border-dashed border-white/5">
                                    No data available for this period
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {topEarners.map((earner, index) => {
                                        const rank = index + 1;
                                        const isChampion = rank === 1;
                                        const isTop3 = rank <= 3;
                                        
                                        return (
                                            <motion.div
                                                key={earner.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="relative flex flex-col items-center p-6 rounded-2xl border border-white/5 transition-all duration-300 hover:-translate-y-1 bg-white/5 hover:bg-white/10"
                                            >
                                                {/* Rank Badge */}
                                                <div className={cn(
                                                    "absolute top-4 right-4 h-7 min-w-[28px] px-2 rounded-lg flex items-center justify-center font-bold text-xs border backdrop-blur-md",
                                                    rank === 1 ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" :
                                                    rank === 2 ? "bg-slate-300/10 border-slate-300/20 text-slate-300" :
                                                    rank === 3 ? "bg-amber-700/10 border-amber-700/20 text-amber-700" :
                                                    "bg-white/5 border-white/10 text-muted-foreground"
                                                )}>
                                                    #{rank}
                                                </div>

                                                {/* Avatar */}
                                                <div className={cn(
                                                    "relative w-24 h-24 rounded-full p-1 mb-4",
                                                    isChampion ? "bg-gradient-to-br from-yellow-500/20 to-amber-600/20" : 
                                                    "bg-gradient-to-br from-purple-500/10 to-blue-500/10"
                                                )}>
                                                    <div className="w-full h-full rounded-full overflow-hidden bg-black border-2 border-white/5">
                                                        {earner.avatar && (typeof earner.avatar === 'object' && 'url' in earner.avatar) ? (
                                                            <Image src={(earner.avatar as any).url} alt={earner.name} width={96} height={96} className="object-cover w-full h-full" />
                                                        ) : <User className="w-full h-full p-6 text-muted-foreground" />}
                                                    </div>
                                                    {isChampion && <Crown className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 text-yellow-500 fill-yellow-500 drop-shadow-lg" />}
                                                </div>

                                                {/* Name & Handle */}
                                                <h3 className={cn("text-lg font-bold mb-1 text-center truncate w-full px-2", isChampion ? "text-yellow-400" : "text-white")}>
                                                    {earner.name}
                                                </h3>
                                                <p className="text-xs text-muted-foreground mb-6 text-center">@{earner.username}</p>

                                                {/* Stats - Focused Display */}
                                                <div className="w-full mb-6 py-4 border-t border-b border-white/5 flex flex-col items-center justify-center bg-white/[0.02] rounded-xl">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">Total Earnings</span>
                                                    <div className="flex items-baseline gap-1">
                                                        <span className={cn("text-3xl font-black tracking-tight", isChampion ? "text-yellow-400 drop-shadow-[0_2px_10px_rgba(250,204,21,0.2)]" : "text-white")}>
                                                            {earner.earnings.toLocaleString()}
                                                        </span>
                                                        <span className="text-xs font-bold text-muted-foreground/70">J</span>
                                                    </div>
                                                </div>

                                                {/* Action Button - Opens Modal */}
                                                <Button 
                                                    onClick={() => {
                                                        setSelectedEarner(earner);
                                                        setIsProfileModalOpen(true);
                                                    }}
                                                    className="w-full h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-medium transition-all group-hover:border-purple-500/30"
                                                >
                                                    View Stats
                                                </Button>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* BOTTOM: Battle History Section */}
                        <div className="pt-8 border-t border-white/5 space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl md:text-3xl font-black text-purple-400">
                                    Your Battle History
                                </h3>
                                {user && history.length > 0 && <span className="text-xs text-muted-foreground">Showing last 10 battles</span>}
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
                                            className="group relative p-3 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all overflow-hidden"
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

                    </div>
                </div>
            </div>

            {/* User Profile Quick View Modal */}
            <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
                <DialogContent className="sm:max-w-md bg-[#0A0A0B] border border-white/10 text-white p-0 overflow-hidden shadow-2xl">
                    {selectedEarner && (
                        <div className="flex flex-col items-center pt-10 pb-6 px-6 relative">
                            {/* Close Button */}
                            <button 
                                onClick={() => setIsProfileModalOpen(false)}
                                className="absolute top-4 right-4 p-2 text-white/50 hover:text-white transition-colors z-50 rounded-full hover:bg-white/10"
                            >
                                <X className="w-5 h-5" />
                            </button>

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
        </div>
    );
}
