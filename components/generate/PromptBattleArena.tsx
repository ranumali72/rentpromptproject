"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Swords, Loader2, Sparkles, Copy, Check, User, Cpu, Zap, Crown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { fetchBattlePairs, voteBattle } from '@/services/community/communityServices';
import { toast } from 'sonner';

interface PromptBattleArenaProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
}

interface BattlePair {
  left: any;
  right: any;
}

// Floating Particle Component
const FloatingParticle = ({ delay = 0 }: { delay?: number }) => (
  <motion.div
    className="absolute w-1 h-1 bg-purple-500/30 rounded-full"
    initial={{
      x: Math.random() * 100 + '%',
      y: '100%',
      opacity: 0
    }}
    animate={{
      y: '-10%',
      opacity: [0, 1, 0],
    }}
    transition={{
      duration: 8 + Math.random() * 4,
      delay,
      repeat: Infinity,
      ease: "linear"
    }}
  />
);

// Glowing Orb Component
const GlowingOrb = ({ color, size, position }: { color: string; size: string; position: string }) => (
  <div
    className={cn(
      "absolute rounded-full blur-3xl opacity-20 animate-pulse",
      size, position, color
    )}
  />
);

export const PromptBattleArena = ({ isOpen, onClose, user }: PromptBattleArenaProps) => {
  const [hasVoted, setHasVoted] = useState<"left" | "right" | null>(null);
  const [battlePair, setBattlePair] = useState<BattlePair | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [copiedSide, setCopiedSide] = useState<"left" | "right" | null>(null);
  const [leftImageLoaded, setLeftImageLoaded] = useState(false);
  const [rightImageLoaded, setRightImageLoaded] = useState(false);
  const [sessionVotedIds, setSessionVotedIds] = useState<Set<string>>(new Set());
  const [showNextButton, setShowNextButton] = useState(false);
  const [battleCount, setBattleCount] = useState(0);

  useEffect(() => {
    if (!hasVoted) {
      setShowNextButton(false);
      setCopiedSide(null);
    } else {
      const timer = setTimeout(() => setShowNextButton(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [hasVoted]);

  useEffect(() => {
    if (isOpen) {
      loadBattle();
    }
  }, [isOpen]);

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
        if (!pair) break;
        if (sessionVotedIds.has(pair.left.id) || sessionVotedIds.has(pair.right.id)) {
          pair = null;
          attempts++;
          continue;
        }
        break;
      }

      setBattlePair(pair);
      if (pair) setBattleCount(prev => prev + 1);
    } catch (error) {
      console.error('Error loading battle:', error);
      toast.error("Failed to load battle pairs");
    } finally {
      setLoading(false);
    }
  };

  const triggerWinnerConfetti = useCallback(() => {
    const colors = ['#a855f7', '#ec4899', '#3b82f6', '#fbbf24'];

    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.6, x: 0.5 },
      colors,
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
    }, 200);
  }, []);

  const handleVote = async (side: "left" | "right") => {
    if (!user) {
      toast.error("Please login to vote in battle");
      window.location.href = `/sign-in?from=${encodeURIComponent('/generate/ai-chat?mode=battle')}`;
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
      triggerWinnerConfetti();
      toast.success(`Vote recorded! Creator earned 2 Joules ⚡`);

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

  // Fighter Card Component
  const FighterCard = ({ item, side, isWinner }: { item: any; side: "left" | "right"; isWinner: boolean }) => {
    const imageLoaded = side === 'left' ? leftImageLoaded : rightImageLoaded;
    const setImageLoaded = side === 'left' ? setLeftImageLoaded : setRightImageLoaded;
    const isLeft = side === 'left';

    return (
      <motion.div
        initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: isLeft ? 0.1 : 0.2 }}
        className="flex-1 flex flex-col"
      >
        {/* Fighter Label */}
        <div className={cn(
          "flex items-center gap-2 mb-3",
          isLeft ? "justify-start" : "justify-end"
        )}>
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full",
            "bg-gradient-to-r",
            isLeft ? "from-blue-500/20 to-cyan-500/20" : "from-pink-500/20 to-rose-500/20"
          )}>
            <div className={cn(
              "w-3 h-3 rounded-full animate-pulse",
              isLeft ? "bg-blue-500" : "bg-pink-500"
            )} />
            <span className="text-xs font-bold uppercase tracking-widest text-white/80">
              Fighter {isLeft ? 'A' : 'B'}
            </span>
          </div>
        </div>

        {/* Image Container */}
        <div
          onClick={() => handleVote(side)}
          className={cn(
            "relative group rounded-2xl overflow-hidden cursor-pointer transition-all duration-500",
            "aspect-square sm:aspect-[4/5]",
            "border-2",
            hasVoted === side
              ? "border-emerald-400 shadow-[0_0_60px_rgba(52,211,153,0.4)]"
              : hasVoted
                ? "border-white/10 opacity-60"
                : cn(
                  "border-white/10 hover:border-white/30",
                  isLeft
                    ? "hover:shadow-[0_0_40px_rgba(59,130,246,0.3)]"
                    : "hover:shadow-[0_0_40px_rgba(236,72,153,0.3)]"
                )
          )}
        >
          {/* Gradient Overlay */}
          <div className={cn(
            "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none",
            isLeft
              ? "bg-gradient-to-t from-blue-600/20 to-transparent"
              : "bg-gradient-to-t from-pink-600/20 to-transparent"
          )} />

          {/* Loading Skeleton */}
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
              <div className="text-center">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-white/10 rounded-full" />
                  <div className={cn(
                    "absolute inset-0 w-16 h-16 border-4 border-t-transparent rounded-full animate-spin",
                    isLeft ? "border-blue-500" : "border-pink-500"
                  )} />
                </div>
                <span className="text-xs text-white/50 mt-3 block">Loading...</span>
              </div>
            </div>
          )}

          {/* Main Image */}
          <Image
            src={getImage(item)}
            alt={side}
            fill
            className={cn(
              "object-cover transition-all duration-700",
              hasVoted ? "scale-110 blur-sm" : "group-hover:scale-105",
              !imageLoaded && "opacity-0"
            )}
            onLoad={() => setImageLoaded(true)}
          />

          {/* Winner/Loser Overlay */}
          <AnimatePresence>
            {hasVoted && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4"
              >
                {/* Background Gradient */}
                <div className={cn(
                  "absolute inset-0",
                  isWinner
                    ? "bg-gradient-to-t from-emerald-900/90 via-emerald-900/60 to-black/40"
                    : "bg-gradient-to-t from-gray-900/95 via-gray-900/80 to-black/60"
                )} />

                {/* Content */}
                <div className="relative z-10 text-center">
                  {isWinner ? (
                    <>
                      {/* Winner Badge */}
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", damping: 10, delay: 0.2 }}
                        className="mb-4"
                      >
                        <div className="relative inline-flex">
                          <div className="absolute inset-0 bg-yellow-400/30 blur-2xl rounded-full" />
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-2xl">
                            <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        <p className="text-2xl sm:text-3xl font-black text-white mb-1">WINNER!</p>
                        <div className="flex items-center justify-center gap-2 text-emerald-400">
                          <Zap className="w-4 h-4" />
                          <span className="text-sm font-bold">+2 Joules Earned</span>
                        </div>
                      </motion.div>
                    </>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 0.7, scale: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <p className="text-lg font-bold text-white/60">DEFEATED</p>
                    </motion.div>
                  )}

                  {/* Stats */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6 space-y-3"
                  >
                    <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                      <User className="w-4 h-4 text-white/70" />
                      <span className="text-sm text-white/90">{getCreatorName(item)}</span>
                    </div>

                    {/* Copy Prompt Button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleCopyPrompt(side); }}
                      className={cn(
                        "flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full transition-all",
                        copiedSide === side
                          ? "bg-emerald-500/30 text-emerald-400"
                          : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                      )}
                    >
                      {copiedSide === side ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span className="text-xs font-medium">{copiedSide === side ? "Copied!" : "Copy Prompt"}</span>
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hover Vote Indicator */}
          {!hasVoted && (
            <div className={cn(
              "absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10",
              "bg-gradient-to-t from-black/60 to-transparent"
            )}>
              <motion.div
                initial={false}
                whileHover={{ scale: 1.1 }}
                className={cn(
                  "px-8 py-3 rounded-full font-bold text-white text-sm uppercase tracking-wider",
                  "bg-gradient-to-r shadow-2xl",
                  isLeft
                    ? "from-blue-600 to-cyan-500"
                    : "from-pink-600 to-rose-500"
                )}
              >
                Vote This
              </motion.div>
            </div>
          )}
        </div>

        {/* Vote Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: isLeft ? 0.3 : 0.4 }}
          className="mt-4"
        >
          <Button
            onClick={() => handleVote(side)}
            disabled={!!hasVoted}
            className={cn(
              "w-full h-14 sm:h-16 rounded-xl font-black text-sm sm:text-lg uppercase tracking-wider transition-all duration-300",
              "border-2",
              hasVoted === side
                ? "bg-emerald-500 border-emerald-400 text-white shadow-[0_0_30px_rgba(52,211,153,0.4)]"
                : hasVoted
                  ? "bg-white/5 border-white/10 text-white/40"
                  : cn(
                    "bg-gradient-to-r hover:scale-[1.02] active:scale-[0.98]",
                    isLeft
                      ? "from-blue-600 to-cyan-500 border-blue-400/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.4)]"
                      : "from-pink-600 to-rose-500 border-pink-400/50 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
                  )
            )}
          >
            {hasVoted === side ? (
              <span className="flex items-center gap-2">
                <Check className="w-5 h-5" /> SELECTED
              </span>
            ) : (
              <span>Vote {isLeft ? 'Left' : 'Right'}</span>
            )}
          </Button>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
          />

          {/* Main Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="relative w-full h-full sm:h-auto sm:max-h-[95vh] sm:max-w-6xl sm:mx-4 bg-[#0a0a0f] sm:rounded-3xl overflow-hidden flex flex-col"
          >
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {/* Gradient Orbs */}
              <GlowingOrb color="bg-purple-600" size="w-96 h-96" position="top-[-10%] left-[-10%]" />
              <GlowingOrb color="bg-blue-600" size="w-80 h-80" position="top-[20%] right-[-5%]" />
              <GlowingOrb color="bg-pink-600" size="w-72 h-72" position="bottom-[-10%] left-[30%]" />

              {/* Grid Pattern */}
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                  backgroundSize: '50px 50px'
                }}
              />

              {/* Floating Particles */}
              {[...Array(15)].map((_, i) => (
                <FloatingParticle key={i} delay={i * 0.5} />
              ))}
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-50 p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <X className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
            </button>

            {/* Header */}
            <div className="relative z-10 shrink-0 pt-6 sm:pt-8 pb-4 sm:pb-6 px-4 sm:px-8 text-center border-b border-white/5">
              {/* Battle Counter */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4"
              >
                <Sparkles className="w-3 h-3 text-yellow-500" />
                <span className="text-xs font-medium text-white/60">Battle #{battleCount}</span>
              </motion.div>

              {/* Title */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="flex items-center justify-center gap-3 sm:gap-4 mb-2"
              >
                <motion.div
                  animate={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Swords className="w-6 h-6 sm:w-10 sm:h-10 text-purple-500" />
                </motion.div>
                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">
                  <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                    Prompt Battle
                  </span>
                </h2>
                <motion.div
                  animate={{ rotate: [0, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Swords className="w-6 h-6 sm:w-10 sm:h-10 text-purple-500 -scale-x-100" />
                </motion.div>
              </motion.div>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-white/50 text-xs sm:text-sm"
              >
                Vote for the best AI generation • Winner earns <span className="text-emerald-400 font-bold">2 Joules ⚡</span>
              </motion.p>
            </div>

            {/* Arena Content */}
            <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-8">
              {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[400px]">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-white/10 rounded-full" />
                    <div className="absolute inset-0 w-20 h-20 border-4 border-t-purple-500 border-r-pink-500 border-b-transparent border-l-transparent rounded-full animate-spin" />
                  </div>
                  <p className="mt-6 text-white/50 text-sm">Preparing next battle...</p>
                </div>
              ) : !battlePair ? (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <Trophy className="w-10 h-10 text-yellow-500/50" />
                  </div>
                  <p className="text-white/70 text-lg font-medium mb-2">No Battles Available</p>
                  <p className="text-white/40 text-sm mb-6">Check back later for new matchups!</p>
                  <Button
                    variant="outline"
                    onClick={onClose}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Close Arena
                  </Button>
                </div>
              ) : (
                <div className="relative flex flex-col sm:flex-row gap-4 sm:gap-6 items-stretch">
                  {/* Left Fighter */}
                  <FighterCard
                    item={battlePair.left}
                    side="left"
                    isWinner={hasVoted === 'left'}
                  />

                  {/* VS Badge / Next Battle Button */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                    <AnimatePresence mode="wait">
                      {!showNextButton ? (
                        <motion.div
                          key="vs"
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0, rotate: 180 }}
                          transition={{ type: "spring", damping: 15 }}
                          className={cn(
                            "relative flex items-center justify-center",
                            hasVoted && "opacity-0"
                          )}
                        >
                          {/* Glow Effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-pink-500 rounded-full blur-xl opacity-50" />

                          {/* VS Circle */}
                          <div className="relative w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-gray-900 to-black border-4 border-white/20 flex items-center justify-center shadow-2xl">
                            <span className="text-lg sm:text-2xl font-black text-white">VS</span>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="next"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", damping: 15 }}
                        >
                          <Button
                            onClick={async (e) => {
                              e.stopPropagation();
                              await loadBattle();
                            }}
                            disabled={loading}
                            className="px-6 sm:px-8 py-4 sm:py-6 rounded-full font-black text-sm sm:text-base bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:opacity-90 transition-all shadow-[0_0_40px_rgba(168,85,247,0.4)] border-2 border-white/20"
                          >
                            {loading ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <>
                                <span>Next Battle</span>
                                <ChevronRight className="w-5 h-5 ml-2" />
                              </>
                            )}
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Right Fighter */}
                  <FighterCard
                    item={battlePair.right}
                    side="right"
                    isWinner={hasVoted === 'right'}
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="relative z-10 shrink-0 px-4 sm:px-8 py-4 border-t border-white/5 bg-black/20">
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-white/40">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-500/60" />
                  <span>Winners earn Joules</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500/60" />
                  <span>Vote to discover prompts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-500/60" />
                  <span>Publish your own creations</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
