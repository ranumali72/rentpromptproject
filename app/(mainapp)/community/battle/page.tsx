"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Swords, Loader2, Sparkles, Info, Copy, Check, User, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { fetchBattlePairs, voteBattle } from '@/services/community/communityServices';
import { toast } from 'sonner';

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

    return (
        <div className="min-h-screen bg-background pt-16">
            <div className="pt-24 px-4 pb-8">
                <div className="max-w-5xl mx-auto">
                    {/* Header - same as modal */}
                    <div className="text-center mb-6 pb-4 border-b border-white/10">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Swords className="w-6 h-6 text-yellow-500" />
                            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white">Prompt Battle Arena</h1>
                            <Swords className="w-6 h-6 text-yellow-500" />
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <p className="text-muted-foreground text-sm">Theme: <span className="text-primary font-bold">Best Generation Wins</span></p>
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
                        <div className="relative flex flex-row gap-4 md:gap-8 items-stretch justify-center">
                            {/* Left Fighter */}
                            <div className="flex-1 flex flex-col gap-4">
                                <div
                                    onClick={() => handleVote("left")}
                                    className={cn(
                                        "relative group rounded-xl overflow-hidden min-h-[250px] md:min-h-[400px] border-2 transition-all duration-300 cursor-pointer flex items-center justify-center bg-black/20",
                                        hasVoted === "left"
                                            ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]"
                                            : "border-transparent hover:border-primary/50"
                                    )}
                                >
                                    {!leftImageLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-secondary/30 animate-pulse">
                                            <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                        </div>
                                    )}
                                    <Image
                                        src={getImage(battlePair.left)}
                                        alt="Left"
                                        width={600}
                                        height={600}
                                        className={cn(
                                            "object-contain max-h-[400px] w-auto transition-all duration-500",
                                            hasVoted ? "blur-md scale-105" : "",
                                            !leftImageLoaded && "opacity-0"
                                        )}
                                        onLoad={() => setLeftImageLoaded(true)}
                                    />
                                    {hasVoted && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4"
                                        >
                                            <p className="text-4xl font-bold text-white mb-1">{getVoteCount(battlePair.left, "left")}</p>
                                            <p className="text-xs text-white/70 uppercase tracking-wider mb-4">VOTES</p>
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10">
                                                <User className="w-3 h-3 text-white/80" />
                                                <span className="text-xs text-white/80">{getCreatorName(battlePair.left)}</span>
                                            </div>
                                            <p className="text-sm text-white/90 text-center mt-4 line-clamp-2 px-4">
                                                "{battlePair.left?.prompt || 'No prompt'}"
                                            </p>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleCopyPrompt("left"); }}
                                                className={cn(
                                                    "mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all",
                                                    copiedSide === "left" ? "bg-green-500/30 text-green-400" : "bg-white/10 text-white/70 hover:bg-white/20"
                                                )}
                                            >
                                                {copiedSide === "left" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                                <span className="text-xs">{copiedSide === "left" ? "Copied!" : "Copy"}</span>
                                            </button>
                                        </motion.div>
                                    )}
                                </div>
                                <Button
                                    onClick={() => handleVote("left")}
                                    disabled={!!hasVoted}
                                    className={cn("w-full py-6 text-lg font-bold", hasVoted === "left" ? "bg-green-600" : "bg-secondary hover:bg-secondary/80")}
                                >
                                    {hasVoted === "left" ? "✓ VOTED" : "VOTE LEFT"}
                                </Button>
                            </div>

                            {/* VS Badge / Next Battle */}
                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                                {!showNextButton ? (
                                    <div className={cn(
                                        "w-14 h-14 rounded-full bg-red-600 border-4 border-background text-white font-black text-lg shadow-xl flex items-center justify-center transition-opacity duration-300",
                                        hasVoted ? "opacity-0" : "opacity-100"
                                    )}>
                                        VS
                                    </div>
                                ) : (
                                    <Button
                                        onClick={async () => {
                                            setLoading(true);
                                            setHasVoted(null);
                                            await loadBattle();
                                        }}
                                        className="rounded-full px-6 py-4 font-black bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:scale-105 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                                        disabled={loading}
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-4 h-4 mr-2" />Next Battle</>}
                                    </Button>
                                )}
                            </div>

                            {/* Right Fighter */}
                            <div className="flex-1 flex flex-col gap-4">
                                <div
                                    onClick={() => handleVote("right")}
                                    className={cn(
                                        "relative group rounded-xl overflow-hidden min-h-[250px] md:min-h-[400px] border-2 transition-all duration-300 cursor-pointer flex items-center justify-center bg-black/20",
                                        hasVoted === "right"
                                            ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]"
                                            : "border-transparent hover:border-primary/50"
                                    )}
                                >
                                    {!rightImageLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-secondary/30 animate-pulse">
                                            <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                        </div>
                                    )}
                                    <Image
                                        src={getImage(battlePair.right)}
                                        alt="Right"
                                        width={600}
                                        height={600}
                                        className={cn(
                                            "object-contain max-h-[400px] w-auto transition-all duration-500",
                                            hasVoted ? "blur-md scale-105" : "",
                                            !rightImageLoaded && "opacity-0"
                                        )}
                                        onLoad={() => setRightImageLoaded(true)}
                                    />
                                    {hasVoted && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4"
                                        >
                                            <p className="text-4xl font-bold text-white mb-1">{getVoteCount(battlePair.right, "right")}</p>
                                            <p className="text-xs text-white/70 uppercase tracking-wider mb-4">VOTES</p>
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10">
                                                <User className="w-3 h-3 text-white/80" />
                                                <span className="text-xs text-white/80">{getCreatorName(battlePair.right)}</span>
                                            </div>
                                            <p className="text-sm text-white/90 text-center mt-4 line-clamp-2 px-4">
                                                "{battlePair.right?.prompt || 'No prompt'}"
                                            </p>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleCopyPrompt("right"); }}
                                                className={cn(
                                                    "mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all",
                                                    copiedSide === "right" ? "bg-green-500/30 text-green-400" : "bg-white/10 text-white/70 hover:bg-white/20"
                                                )}
                                            >
                                                {copiedSide === "right" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                                <span className="text-xs">{copiedSide === "right" ? "Copied!" : "Copy"}</span>
                                            </button>
                                        </motion.div>
                                    )}
                                </div>
                                <Button
                                    onClick={() => handleVote("right")}
                                    disabled={!!hasVoted}
                                    className={cn("w-full py-6 text-lg font-bold", hasVoted === "right" ? "bg-green-600" : "bg-secondary hover:bg-secondary/80")}
                                >
                                    {hasVoted === "right" ? "✓ VOTED" : "VOTE RIGHT"}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
