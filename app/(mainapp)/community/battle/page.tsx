"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Swords,
    Trophy,
    History as HistoryIcon,
    Sparkles,
    ChevronLeft,
    Copy,
    Check,
    Loader2,
    Zap,
    User as UserIcon,
    Crown,
    Play,
    Eye,
    X,
    ChevronRight,
    Flame
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
    fetchBattlePairs,
    voteBattle,
    fetchBattleHistory,
    fetchLeaderboardStats,
    LeaderboardGeneration
} from "@/services/community/communityServices";
import Image from "next/image";

interface BattleHistoryItem {
    id: string;
    left: {
        id: string;
        imageUrl: string;
        prompt: string;
        creatorName: string;
    };
    right: {
        id: string;
        imageUrl: string;
        prompt: string;
        creatorName: string;
    };
    winner: 'left' | 'right';
    votedAt: string;
}

export default function CommunityBattlePage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [battlePair, setBattlePair] = useState<any>(null);
    const [history, setHistory] = useState<BattleHistoryItem[]>([]);
    const [bestBattles, setBestBattles] = useState<LeaderboardGeneration[]>([]);

    const [hasVoted, setHasVoted] = useState<"left" | "right" | null>(null);
    const [loading, setLoading] = useState(true);
    const [submittingVote, setSubmittingVote] = useState(false);
    const [showNextButton, setShowNextButton] = useState(false);
    const [selectedReplay, setSelectedReplay] = useState<BattleHistoryItem | null>(null);
    const [selectedGeneration, setSelectedGeneration] = useState<LeaderboardGeneration | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [battleCount, setBattleCount] = useState(1);

    // Fetch Initial Data
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                // Fetch User
                const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: 'include' }).then(res => res.json()).catch(() => ({}));
                setUser(userRes.user || null);

                // Load initial battle pair
                const pair = await fetchBattlePairs();
                setBattlePair(pair || null);

                // Load stats
                loadStats();
            } catch (error) {
                console.error("Init error:", error);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    const loadStats = async () => {
        try {
            const [historyRes, leaderboardRes] = await Promise.all([
                fetchBattleHistory(10),
                fetchLeaderboardStats('voted', 'all', 12)
            ]);

            if (historyRes.success) setHistory(historyRes.data);
            if (leaderboardRes.success) setBestBattles(leaderboardRes.data as LeaderboardGeneration[]);
        } catch (error) {
            console.error("Stats load error:", error);
        }
    };

    const loadNextBattle = async () => {
        setHasVoted(null);
        setShowNextButton(false);
        setBattlePair(null);
        const pair = await fetchBattlePairs();
        setBattlePair(pair || null);
        if (pair) setBattleCount(prev => prev + 1);
    };

    const handleVote = async (side: "left" | "right") => {
        if (!user) {
            toast.error("Please login to vote");
            router.push(`/sign-in?from=${encodeURIComponent('/community/battle')}`);
            return;
        }

        if (hasVoted || !battlePair || submittingVote) return;

        setHasVoted(side);
        setSubmittingVote(true);

        try {
            confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 },
                colors: ['#8B5CF6', '#3B82F6', '#EC4899', '#FBBF24']
            });
            toast.success("Vote registered! Creator earned +2 Joules ⚡");

            await voteBattle(battlePair.left.id, battlePair.right.id, side);
            setTimeout(() => {
                setShowNextButton(true);
                loadStats(); // Refresh history
            }, 800);
        } catch (error: any) {
            console.error("Vote error:", error);
            setHasVoted(null);
            toast.error(error.message || "Connection lost. Try again.");
        } finally {
            setSubmittingVote(false);
        }
    };

    const getImageUrl = (item: any) => {
        if (!item) return "";
        const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "";
        // Check for mediaUrl first (from battle pairs endpoint)
        let url = item.mediaUrl || item.imageUrl || (item.images?.[0]?.image?.url || item.images?.[0]?.image);
        if (!url || typeof url !== "string") return "";
        return url.startsWith("/") ? `${serverUrl}${url}` : url;
    };

    const handleCopyPrompt = async (prompt: string, id: string) => {
        await navigator.clipboard.writeText(prompt);
        setCopiedId(id);
        toast.success("Prompt copied!");
        setTimeout(() => setCopiedId(null), 2000);
    };

    if (loading) return (
        <div className="min-h-screen bg-[#050508] flex flex-col items-center justify-center space-y-6">
            <div className="relative">
                <div className="w-20 h-20 border-4 border-purple-500/20 rounded-full" />
                <div className="absolute inset-0 w-20 h-20 border-4 border-t-purple-500 border-r-pink-500 border-b-transparent border-l-transparent rounded-full animate-spin" />
                <Swords className="absolute inset-0 m-auto w-8 h-8 text-purple-500" />
            </div>
            <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-[10px] animate-pulse">Entering Arena...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#050508] selection:bg-purple-500/30 overflow-x-hidden text-white font-sans">
            {/* AMBIENT BACKGROUND */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-purple-900/15 rounded-full blur-[180px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/15 rounded-full blur-[180px]" />
                <div className="absolute top-[40%] right-[20%] w-[40%] h-[40%] bg-pink-900/10 rounded-full blur-[140px]" />
            </div>

            {/* MAIN CONTENT */}
            <main className="relative z-10 max-w-7xl mx-auto px-4 pt-24 pb-20">

                {/* HEADER */}
                <header className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/community')}
                        className="group gap-2 text-gray-400 hover:text-white hover:bg-white/5 transition-all rounded-full px-5 h-11 border border-white/5"
                    >
                        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Back to Community</span>
                    </Button>

                    <div className="flex flex-col items-center text-center flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-primary" />
                            <span className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Season 01: The Emergence</span>
                            <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-primary" />
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-secondary-foreground">
                            PROMPT BATTLES
                        </h1>
                        <p className="text-muted-foreground text-sm mt-3">
                            Vote for the best AI generation • Winners earn <span className="text-primary font-bold">2 Joules ⚡</span>
                        </p>
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        <div className="text-right p-4 rounded-2xl bg-secondary border border-border">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Your Balance</p>
                            <p className="text-xl font-black text-primary">{user?.coinBalance || 0} <span className="text-sm">Joules ⚡</span></p>
                        </div>
                    </div>
                </header>

                {/* GENERATION DETAIL MODAL */}
                <Dialog open={!!selectedGeneration} onOpenChange={(open) => !open && setSelectedGeneration(null)}>
                    <DialogContent className="max-w-2xl bg-[#0a0a0f] border-white/10 p-0 overflow-hidden">
                        {selectedGeneration && (
                            <>
                                <div className="relative aspect-square max-h-[60vh]">
                                    <Image
                                        src={getImageUrl(selectedGeneration)}
                                        alt={selectedGeneration.prompt}
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                                <div className="p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                                                <UserIcon className="w-5 h-5 text-purple-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white">@{selectedGeneration.creatorName || 'anonymous'}</p>
                                                <p className="text-xs text-gray-500">Creator</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                            <Trophy className="w-4 h-4 text-emerald-400" />
                                            <span className="font-black text-emerald-400">{selectedGeneration.votes} Votes</span>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Prompt</p>
                                        <p className="text-sm text-gray-300 leading-relaxed italic">"{selectedGeneration.prompt}"</p>
                                    </div>

                                    <Button
                                        onClick={() => handleCopyPrompt(selectedGeneration.prompt, selectedGeneration.id)}
                                        className="w-full h-12 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold gap-2"
                                    >
                                        {copiedId === selectedGeneration.id ? (
                                            <><Check className="w-4 h-4 text-emerald-400" /> Copied!</>
                                        ) : (
                                            <><Copy className="w-4 h-4" /> Copy Prompt</>
                                        )}
                                    </Button>
                                </div>
                            </>
                        )}
                    </DialogContent>
                </Dialog>

                {/* REPLAY MODAL */}
                <Dialog open={!!selectedReplay} onOpenChange={(open) => !open && setSelectedReplay(null)}>
                    <DialogContent className="max-w-4xl bg-[#0a0a0f] border-white/10 p-0 overflow-hidden">
                        <DialogHeader className="p-6 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                                    <Play className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-black text-white">Battle Replay</DialogTitle>
                                    <DialogDescription className="text-xs text-gray-500">
                                        {selectedReplay && new Date(selectedReplay.votedAt).toLocaleDateString('en-US', {
                                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })}
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        {selectedReplay && (
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                                    {/* VS Badge */}
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-900 to-black border-4 border-white/10 flex items-center justify-center shadow-2xl">
                                            <span className="text-sm font-black text-white">VS</span>
                                        </div>
                                    </div>

                                    {/* LEFT */}
                                    <div className={cn(
                                        "space-y-4 rounded-2xl p-4 transition-all",
                                        selectedReplay.winner === 'left'
                                            ? "bg-emerald-500/10 border-2 border-emerald-500/30"
                                            : "bg-white/5 border border-white/10 opacity-60"
                                    )}>
                                        <div className="aspect-square rounded-xl overflow-hidden relative">
                                            <Image src={getImageUrl(selectedReplay.left)} alt="Left" fill className="object-cover" />
                                            {selectedReplay.winner === 'left' && (
                                                <div className="absolute top-3 left-3">
                                                    <Badge className="bg-emerald-500 text-white font-black border-none px-3 py-1 gap-1">
                                                        <Crown className="w-3 h-3" /> WINNER
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs text-gray-500 font-bold">@{selectedReplay.left.creatorName}</p>
                                            <p className="text-xs text-gray-400 italic line-clamp-2">"{selectedReplay.left.prompt}"</p>
                                        </div>
                                    </div>

                                    {/* RIGHT */}
                                    <div className={cn(
                                        "space-y-4 rounded-2xl p-4 transition-all",
                                        selectedReplay.winner === 'right'
                                            ? "bg-emerald-500/10 border-2 border-emerald-500/30"
                                            : "bg-white/5 border border-white/10 opacity-60"
                                    )}>
                                        <div className="aspect-square rounded-xl overflow-hidden relative">
                                            <Image src={getImageUrl(selectedReplay.right)} alt="Right" fill className="object-cover" />
                                            {selectedReplay.winner === 'right' && (
                                                <div className="absolute top-3 right-3">
                                                    <Badge className="bg-emerald-500 text-white font-black border-none px-3 py-1 gap-1">
                                                        <Crown className="w-3 h-3" /> WINNER
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs text-gray-500 font-bold text-right">@{selectedReplay.right.creatorName}</p>
                                            <p className="text-xs text-gray-400 italic line-clamp-2 text-right">"{selectedReplay.right.prompt}"</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                <Tabs defaultValue="arena" className="w-full">
                    <div className="flex justify-center mb-12">
                        <TabsList className="bg-white/5 border border-white/10 p-1.5 h-14 rounded-2xl backdrop-blur-xl">
                            <TabsTrigger value="arena" className="rounded-xl px-6 sm:px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all gap-2">
                                <Swords className="w-4 h-4" />
                                <span className="font-bold text-xs uppercase tracking-wider">Battle Arena</span>
                            </TabsTrigger>
                            <TabsTrigger value="best" className="rounded-xl px-6 sm:px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all gap-2">
                                <Trophy className="w-4 h-4" />
                                <span className="font-bold text-xs uppercase tracking-wider">Top Winners</span>
                            </TabsTrigger>
                            <TabsTrigger value="history" className="rounded-xl px-6 sm:px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all gap-2">
                                <HistoryIcon className="w-4 h-4" />
                                <span className="font-bold text-xs uppercase tracking-wider">My Votes</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/* ARENA CONTENT */}
                    <TabsContent value="arena" className="focus-visible:ring-0 outline-none">
                        <div className="max-w-5xl mx-auto">
                            {/* Battle Counter */}
                            <div className="flex justify-center mb-6">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                                    <Flame className="w-4 h-4 text-orange-500" />
                                    <span className="text-xs font-bold text-white/70">Battle #{battleCount}</span>
                                </div>
                            </div>

                            {!battlePair && !loading ? (
                                <div className="text-center py-24 bg-white/[0.02] border border-white/5 rounded-3xl backdrop-blur-3xl space-y-6">
                                    <div className="relative inline-block">
                                        <Sparkles className="w-20 h-20 text-gray-700" />
                                        <div className="absolute inset-0 m-auto w-10 h-10 bg-purple-500 blur-2xl opacity-30" />
                                    </div>
                                    <h3 className="text-2xl font-black">All Battles Completed!</h3>
                                    <p className="text-gray-500 font-medium max-w-md mx-auto">You've voted on all available matchups. New prompts are published constantly, check back soon!</p>
                                    <Button onClick={() => window.location.reload()} variant="gradient" className="px-8 py-6 rounded-2xl font-bold text-sm">
                                        Refresh Arena
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative">
                                    {/* VS BADGE MOBILE */}
                                    <div className="md:hidden flex justify-center mb-6 relative z-20">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-900 to-black border-4 border-white/10 shadow-2xl flex items-center justify-center text-white font-black text-lg">
                                            VS
                                        </div>
                                    </div>

                                    {/* VS BADGE DESKTOP */}
                                    <div className="absolute z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex">
                                        <motion.div
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="relative"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-pink-500 rounded-full blur-xl opacity-40" />
                                            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-gray-900 to-black border-4 border-white/20 shadow-2xl flex items-center justify-center text-white font-black text-2xl">
                                                VS
                                            </div>
                                        </motion.div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                                        {['left', 'right'].map((side: any) => {
                                            const item = side === 'left' ? battlePair?.left : battlePair?.right;
                                            const isVoted = hasVoted === side;
                                            const otherVoted = hasVoted && hasVoted !== side;
                                            const isLeft = side === 'left';

                                            return (
                                                <motion.div
                                                    key={side}
                                                    className="flex flex-col gap-4"
                                                    initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.5, delay: isLeft ? 0.1 : 0.2 }}
                                                >
                                                    {/* Fighter Label */}
                                                    <div className={cn("flex items-center gap-2", isLeft ? "justify-start" : "justify-end")}>
                                                        <div className={cn(
                                                            "flex items-center gap-2 px-4 py-2 rounded-full",
                                                            "bg-primary/10 border border-primary/20"
                                                        )}>
                                                            <div className="w-2 h-2 rounded-full animate-pulse bg-primary" />
                                                            <span className="text-xs font-bold uppercase tracking-widest text-white/70">
                                                                Fighter {isLeft ? 'A' : 'B'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Image Card */}
                                                    <motion.div
                                                        onClick={() => handleVote(side)}
                                                        whileHover={!hasVoted ? { scale: 1.02 } : {}}
                                                        className={cn(
                                                            "group relative aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-500 cursor-pointer",
                                                            isVoted
                                                                ? "border-emerald-400 shadow-[0_0_50px_rgba(52,211,153,0.3)]"
                                                                : otherVoted
                                                                    ? "border-white/10 opacity-50"
                                                                    : "border-border hover:border-primary/50 hover:shadow-[0_0_40px_rgba(81,50,237,0.2)]"
                                                        )}
                                                    >
                                                        <Image
                                                            src={getImageUrl(item)}
                                                            alt="Battle Generation"
                                                            fill
                                                            className={cn(
                                                                "object-cover transition-all duration-700",
                                                                hasVoted && "scale-105 blur-sm"
                                                            )}
                                                        />

                                                        {/* Hover Overlay */}
                                                        {!hasVoted && (
                                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-gradient-to-t from-black/60 to-transparent">
                                                                <div className="px-8 py-3 rounded-full font-bold text-primary-foreground text-sm uppercase tracking-wider shadow-2xl bg-gradient-to-tr from-violet-500 to-primary">
                                                                    Vote This
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* POST-VOTE OVERLAY */}
                                                        <AnimatePresence>
                                                            {hasVoted && (
                                                                <motion.div
                                                                    initial={{ opacity: 0 }}
                                                                    animate={{ opacity: 1 }}
                                                                    className={cn(
                                                                        "absolute inset-0 flex flex-col items-center justify-center p-6",
                                                                        isVoted
                                                                            ? "bg-gradient-to-t from-primary/90 via-primary/60 to-black/40"
                                                                            : "bg-gradient-to-t from-gray-900/95 via-gray-900/80 to-black/60"
                                                                    )}
                                                                >
                                                                    {isVoted ? (
                                                                        <>
                                                                            <motion.div
                                                                                initial={{ scale: 0, rotate: -180 }}
                                                                                animate={{ scale: 1, rotate: 0 }}
                                                                                transition={{ type: "spring", damping: 10, delay: 0.2 }}
                                                                                className="mb-4"
                                                                            >
                                                                                <div className="relative">
                                                                                    <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full" />
                                                                                    <div className="relative w-20 h-20 bg-gradient-to-br from-primary to-violet-500 rounded-full flex items-center justify-center shadow-2xl">
                                                                                        <Crown className="w-10 h-10 text-white" />
                                                                                    </div>
                                                                                </div>
                                                                            </motion.div>
                                                                            <p className="text-2xl font-black text-white mb-2">YOUR PICK!</p>
                                                                            <div className="flex items-center gap-2 text-primary">
                                                                                <Zap className="w-4 h-4" />
                                                                                <span className="text-sm font-bold">+2 Joules to Creator</span>
                                                                            </div>
                                                                        </>
                                                                    ) : (
                                                                        <p className="text-lg font-bold text-white/50">DEFEATED</p>
                                                                    )}

                                                                    <div className="mt-6 space-y-2 w-full max-w-[200px]">
                                                                        <div className="flex items-center justify-center gap-2 text-xs text-white/70 font-bold">
                                                                            <UserIcon className="w-3 h-3" />
                                                                            <span>@{item?.creatorName || 'anonymous'}</span>
                                                                        </div>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handleCopyPrompt(item?.prompt || '', item?.id);
                                                                            }}
                                                                            className="w-full text-[9px] font-black uppercase tracking-wider border border-white/10 rounded-xl h-9 hover:bg-white/10"
                                                                        >
                                                                            {copiedId === item?.id ? <><Check className="w-3 h-3 mr-1" /> Copied!</> : <><Copy className="w-3 h-3 mr-1" /> Copy Prompt</>}
                                                                        </Button>
                                                                    </div>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </motion.div>

                                                    {/* Vote Button */}
                                                    <Button
                                                        onClick={() => handleVote(side)}
                                                        disabled={!!hasVoted}
                                                        className={cn(
                                                            "w-full h-14 rounded-xl font-black text-sm uppercase tracking-wider transition-all duration-300 border-2",
                                                            isVoted
                                                                ? "bg-primary border-primary text-primary-foreground"
                                                                : otherVoted
                                                                    ? "bg-secondary border-border text-muted-foreground"
                                                                    : "bg-gradient-to-tr from-violet-500 to-primary border-primary/50 text-primary-foreground hover:scale-[1.02] active:scale-[0.98]"
                                                        )}
                                                    >
                                                        {isVoted ? <><Check className="w-4 h-4 mr-2" /> Selected</> : otherVoted ? "Defeated" : `Vote ${isLeft ? 'Left' : 'Right'}`}
                                                    </Button>
                                                </motion.div>
                                            );
                                        })}
                                    </div>

                                    <AnimatePresence>
                                        {showNextButton && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                className="flex justify-center pt-12"
                                            >
                                                <Button
                                                    onClick={loadNextBattle}
                                                    variant="gradient"
                                                    className="px-10 py-7 rounded-2xl hover:opacity-90 transition-all font-black text-sm uppercase tracking-wider border-2 border-primary/20 shadow-[0_0_40px_rgba(81,50,237,0.3)] gap-2"
                                                >
                                                    <Sparkles className="w-5 h-5" />
                                                    Next Battle
                                                    <ChevronRight className="w-5 h-5" />
                                                </Button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    {/* TOP WINNERS CONTENT */}
                    <TabsContent value="best" className="focus-visible:ring-0 outline-none">
                        <div className="mb-8 text-center">
                            <h2 className="text-2xl font-black mb-2 text-secondary-foreground">🏆 Hall of Fame</h2>
                            <p className="text-muted-foreground text-sm">Most voted generations of all time. Click to view details!</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                            {bestBattles.map((gen, idx) => (
                                <motion.div
                                    key={gen.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={() => setSelectedGeneration(gen)}
                                    className="group relative bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_30px_rgba(81,50,237,0.15)] transition-all cursor-pointer"
                                >
                                    <div className="aspect-square overflow-hidden relative">
                                        <Image
                                            src={getImageUrl(gen)}
                                            alt={gen.prompt}
                                            fill
                                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                                        />

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                                            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Prompt</p>
                                            <p className="text-xs text-white line-clamp-2 italic">"{gen.prompt}"</p>
                                            <div className="flex items-center gap-2 mt-3 text-primary">
                                                <Eye className="w-3 h-3" />
                                                <span className="text-[10px] font-bold uppercase">Click to view</span>
                                            </div>
                                        </div>

                                        {/* Rank Badge */}
                                        {idx < 3 && (
                                            <div className="absolute top-3 left-3">
                                                <Badge className={cn(
                                                    "border-none px-2 py-1 font-black text-[10px]",
                                                    idx === 0 ? "bg-gradient-to-r from-yellow-400 to-amber-500 text-black" :
                                                        idx === 1 ? "bg-gradient-to-r from-gray-300 to-gray-400 text-black" :
                                                            "bg-gradient-to-r from-orange-500 to-amber-600 text-white"
                                                )}>
                                                    {idx === 0 ? "🥇 #1" : idx === 1 ? "🥈 #2" : "🥉 #3"}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-[10px]">
                                                    {idx + 1}
                                                </div>
                                                <span className="text-xs font-medium text-gray-400 truncate max-w-[80px]">@{gen.creatorName || "anon"}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-emerald-400">
                                                <Trophy className="w-3 h-3" />
                                                <span className="text-xs font-black">{gen.votes}</span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {bestBattles.length === 0 && (
                            <div className="text-center py-20 text-gray-500">
                                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                <p className="font-bold">No winners yet</p>
                                <p className="text-sm">Start voting to see top generations!</p>
                            </div>
                        )}
                    </TabsContent>

                    {/* MY VOTES HISTORY */}
                    <TabsContent value="history" className="focus-visible:ring-0 outline-none">
                        <div className="mb-8 text-center">
                            <h2 className="text-2xl font-black mb-2 text-secondary-foreground">📜 Your Vote History</h2>
                            <p className="text-muted-foreground text-sm">Review your past battle decisions. Click to replay!</p>
                        </div>

                        <div className="max-w-4xl mx-auto space-y-4">
                            {history.length > 0 ? (
                                history.map((match, idx) => (
                                    <motion.div
                                        key={match.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        onClick={() => setSelectedReplay(match)}
                                        className="group relative bg-card border border-border rounded-2xl p-4 sm:p-6 hover:bg-accent hover:border-primary/50 transition-all cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4 sm:gap-6">
                                            {/* Left Image */}
                                            <div className={cn(
                                                "relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0",
                                                match.winner === 'left' ? "border-primary/50" : "border-border opacity-60"
                                            )}>
                                                <Image src={getImageUrl(match.left)} alt="Left" fill className="object-cover" />
                                                {match.winner === 'left' && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                                                        <Crown className="w-5 h-5 text-primary" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* VS */}
                                            <div className="text-xs font-black text-gray-600">VS</div>

                                            {/* Right Image */}
                                            <div className={cn(
                                                "relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0",
                                                match.winner === 'right' ? "border-primary/50" : "border-border opacity-60"
                                            )}>
                                                <Image src={getImageUrl(match.right)} alt="Right" fill className="object-cover" />
                                                {match.winner === 'right' && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                                                        <Crown className="w-5 h-5 text-primary" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0 hidden sm:block">
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <span>@{match.left.creatorName}</span>
                                                    <span className="text-gray-700">vs</span>
                                                    <span>@{match.right.creatorName}</span>
                                                </div>
                                            </div>

                                            {/* Time & Action */}
                                            <div className="flex items-center gap-3 sm:gap-4">
                                                <div className="text-right hidden sm:block">
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">Voted</p>
                                                    <p className="text-xs font-medium text-gray-400">
                                                        {new Date(match.votedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    </p>
                                                </div>
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                                                    <Play className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="text-center py-20">
                                    <HistoryIcon className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                                    <p className="text-gray-500 font-bold mb-2">No votes yet</p>
                                    <p className="text-gray-600 text-sm mb-6">Start voting in battles to build your history!</p>
                                    <Button
                                        onClick={() => {
                                            const arenaTab = document.querySelector('[value="arena"]') as HTMLButtonElement;
                                            arenaTab?.click();
                                        }}
                                        variant="gradient"
                                    >
                                        Go to Arena
                                    </Button>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}
