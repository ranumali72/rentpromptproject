"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Swords, ThumbsUp, Loader2, Sparkles, Info, Copy, Check, User, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { fetchBattlePairs, voteBattle } from '@/services/community/communityServices';
import { toast } from 'sonner';

interface PromptBattleArenaProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BattlePair {
  left: any;
  right: any;
}

export const PromptBattleArena = ({ isOpen, onClose }: PromptBattleArenaProps) => {
  const [hasVoted, setHasVoted] = useState<"left" | "right" | null>(null);
  const [battlePair, setBattlePair] = useState<BattlePair | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [copiedSide, setCopiedSide] = useState<"left" | "right" | null>(null);
  // Keep track of visited battles in this session to prevent immediate repeats
  const [sessionVotedIds, setSessionVotedIds] = useState<Set<string>>(new Set());
  
  // Delayed "Next Battle" button
  const [showNextButton, setShowNextButton] = useState(false);

  // Reset showNextButton when battle changes
  useEffect(() => {
    if (!hasVoted) {
        setShowNextButton(false);
        setCopiedSide(null);
    } else {
        // Delay showing the button to let confetti play
        const timer = setTimeout(() => setShowNextButton(true), 800);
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
    try {
      // Retry logic if we get a duplicate
      let attempts = 0;
      let pair = null;
      
      while (attempts < 3) {
          pair = await fetchBattlePairs();
          
          if (!pair) break;
          
          // Check if we've already seen either of these in this session
          if (sessionVotedIds.has(pair.left.id) || sessionVotedIds.has(pair.right.id)) {
              console.log("Skipping duplicate battle pair from session cache");
              pair = null;
              attempts++;
              continue; 
          }
          break; // Good pair found
      }
      
      setBattlePair(pair);
    } catch (error) {
      console.error('Error loading battle:', error);
      toast.error("Failed to load battle pairs");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (side: "left" | "right") => {
    if (hasVoted || !battlePair || submittingVote) return;
    
    // Add to session tracking
    setSessionVotedIds(prev => {
        const next = new Set(prev);
        if (battlePair.left?.id) next.add(battlePair.left.id);
        if (battlePair.right?.id) next.add(battlePair.right.id);
        return next;
    });

    // Set voted state immediately for instant UI feedback
    setHasVoted(side);
    setSubmittingVote(true);
    
    const winner = side === 'left' ? battlePair.left : battlePair.right;
    
    try {
      // 2. Trigger Confetti & Toast IMMEDIATELY (Optimistic UI)
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      toast.success(`Vote recorded! Creator earned 2 Joules`);

      // 3. Call backend API
      const result = await voteBattle(
        battlePair.left.id,
        battlePair.right.id,
        side
      );

      if (result.alreadyVoted) {
        // Already voted - immediately skip to next battle
        toast.info('Already voted, loading next battle...');
        setHasVoted(null);
        setSubmittingVote(false);
        await loadBattle();
        return;
      }
      
      // Update toast if promotion happened (optional, can skip to speed up)
      if (result.statusChanged) {
         toast.success(`Promoted to published! 🎉`);
      }
      
    } catch (error: any) {
      console.error('Vote error:', error);
      // Revert optimistic update on error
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

  const handleNextBattle = async () => {
    setHasVoted(null);
    await loadBattle();
  };
  
  // Helper to safely get image
  const getImage = (item: any) => {
      if (!item) return '';
      // Check for mediaUrl first (from sanitized API response)
      if (item.mediaUrl) return item.mediaUrl;
      // Fallback to images array structure
      return typeof item.images?.[0]?.image === 'string' 
             ? item.images[0].image 
             : item.images?.[0]?.image?.url || '';
  };

  // Helper to get creator name
  const getCreatorName = (item: any) => {
      if (!item) return 'Anonymous';
      // Check for creatorName first (from sanitized API response)
      if (item.creatorName) return item.creatorName;
      // Fallback to user object structure
      if (!item.user) return 'Anonymous';
      if (typeof item.user === 'string') return 'Creator';
      return item.user.name || item.user.username || item.user.email?.split('@')[0] || 'Creator';
  };

  // Helper to get model name
  const getModelName = (item: any) => {
      if (!item) return 'AI Model';
      // Check for modelName first (from sanitized API response)
      if (item.modelName) return item.modelName;
      // Fallback to model object structure
      if (!item.model) return 'AI Model';
      if (typeof item.model === 'string') return 'AI Model';
      return item.model.name || 'AI Model';
  };

  // Copy prompt to clipboard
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
      // Optimistic update
      let count = item.votes || item.likes || 0;
      if (hasVoted === side) count += 1;
      return count;
  }

  // Info Card Component for post-vote reveal
  const InfoCard = ({ item, side }: { item: any; side: "left" | "right" }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className={cn(
        "mt-3 p-4 rounded-xl border bg-gradient-to-b from-background/80 to-background/40 backdrop-blur-sm",
        hasVoted === side ? "border-green-500/30" : "border-border/30"
      )}
    >
      {/* Creator & Model Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm font-medium text-foreground">{getCreatorName(item)}</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-secondary/50 text-xs text-muted-foreground">
          <Cpu className="w-3 h-3" />
          {getModelName(item)}
        </div>
      </div>

      {/* Prompt */}
      <div className="relative">
        <p className="text-sm text-muted-foreground leading-relaxed pr-10 line-clamp-3">
          {item?.prompt || 'No prompt available'}
        </p>
        <button
          onClick={() => handleCopyPrompt(side)}
          className={cn(
            "absolute top-0 right-0 p-2 rounded-lg transition-all",
            copiedSide === side 
              ? "bg-green-500/20 text-green-500" 
              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
          title="Copy prompt"
        >
          {copiedSide === side ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {/* Winner Badge */}
      {hasVoted === side && (
        <div className="mt-3 flex items-center gap-2 text-green-500 text-sm font-medium">
          <Trophy className="w-4 h-4" />
          Your pick!
        </div>
      )}
    </motion.div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-none no-scrollbar mt-16">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 15 }}
            className="relative w-full max-w-5xl bg-gradient-to-b from-background via-background/95 to-background border border-primary/20 rounded-2xl shadow-2xl overflow-hidden my-8 max-h-[85vh] flex flex-col"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 hover:bg-destructive/20 hover:border-destructive/50 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
             <div className="shrink-0 relative p-6 text-center border-b border-white/10">
                <div className="flex items-center justify-center gap-2 mb-2">
                   <Swords className="w-6 h-6 text-yellow-500" />
                   <h2 className="text-2xl font-black uppercase tracking-wider text-white">Prompt Battle Arena</h2>
                   <Swords className="w-6 h-6 text-yellow-500 flip-x" />
                </div>
                <div className="flex items-center justify-center gap-2">
                   <p className="text-muted-foreground text-sm">Theme: <span className="text-primary font-bold">Best Generation Wins</span></p>
                   <div className="relative group">
                      <Info className="w-4 h-4 text-muted-foreground/70 hover:text-primary transition-colors" />
                      {/* Tooltip */}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-background/95 backdrop-blur-md border border-primary/30 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                         <div className="text-sm space-y-2">
                            <p className="font-semibold text-primary flex items-center gap-1.5">
                               <Trophy className="w-4 h-4 text-yellow-500" />
                               Win Rewards!
                            </p>
                            <p className="text-muted-foreground text-xs leading-relaxed">
  When your creation wins a battle, you'll earn{" "}
  <span className="inline-flex items-center gap-1 font-bold text-emerald-400 whitespace-nowrap">
    2
    <Image
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
      alt="Joule"
      width={14}
      height={14}
      className="w-4 h-4"
    />
  </span>{" "}
  as a reward! Keep creating amazing content to earn more.
</p>


                            <p className="text-[10px] text-muted-foreground/60 border-t border-border/50 pt-2 mt-2">
                               Vote for the best generation to help decide the winner!
                            </p>
                         </div>
                         {/* Arrow */}
                         {/* <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-background/95" /> */}
                      </div>
                   </div>
                </div>
             </div>

             {/* Arena - No scrolling */}
             <div className="flex-1 overflow-hidden px-6 py-4">
             {loading ? (
                 <div className="flex justify-center items-center p-20">
                     <Loader2 className="w-10 h-10 animate-spin text-primary" />
                 </div>
             ) : !battlePair ? (
                 <div className="text-center py-20">
                     <p className="text-muted-foreground mb-4">No battles available right now.</p>
                     <Button variant="outline" onClick={onClose}>Close Arena</Button>
                 </div>
             ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start justify-center relative">
                {/* VS Badge / Next Battle Button */}
                <div className={cn(
                  "absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center transform transition-all duration-300",
                   showNextButton ? "w-auto h-auto rotate-0" : "w-16 h-16 rotate-12"
                )}>
                   {!showNextButton ? (
                      <div className={cn(
                          "w-16 h-16 rounded-full bg-red-600 border-4 border-black text-white font-black text-xl shadow-xl flex items-center justify-center transition-opacity duration-300",
                          hasVoted ? "opacity-0" : "opacity-100"
                      )}>
                        VS
                      </div>
                   ) : (
                      <Button
                        onClick={async (e) => {
                            e.stopPropagation();
                            setLoading(true);
                            setHasVoted(null);
                            await loadBattle();
                        }}
                        size="lg"
                        className="rounded-full px-8 py-6 text-xl font-black shadow-[0_0_50px_rgba(255,255,255,0.3)] animate-in zoom-in-50 duration-500 border-4 border-white/20 hover:scale-105 active:scale-95 bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                        disabled={loading}
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                NEXT BATTLE <Sparkles className="w-5 h-5 ml-2 fill-white" />
                            </>
                        )}
                    </Button>
                   )}
                </div>

                {/* Left Fighter */}
                <div className="flex flex-col gap-4">
                  <div 
                    onClick={() => handleVote("left")}
                    className={cn(
                      "relative group rounded-xl overflow-hidden max-h-[50vh] min-h-[300px] border-2 transition-all duration-300 cursor-pointer flex items-center justify-center bg-black/20",
                      hasVoted === "left" 
                        ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]" 
                        : "border-transparent hover:border-primary/50"
                    )}
                  >
                      <Image 
                        src={getImage(battlePair.left)} 
                        alt="Left" 
                        width={600}
                        height={600}
                        className={cn(
                          "object-contain max-h-[50vh] w-auto transition-all duration-500",
                          hasVoted ? "blur-md scale-105" : ""
                        )}
                      />
                      {/* Post-Vote Overlay with Prompt */}
                      {hasVoted && (
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/40 flex flex-col items-center justify-center p-6"
                         >
                            {/* Vote Count */}
                            <div className="text-center mb-4">
                               <p className="text-4xl font-bold text-white mb-1">{getVoteCount(battlePair.left, "left")}</p>
                               <p className="text-xs text-white/70 uppercase tracking-wider">VOTES</p>
                            </div>
                            
                            {/* Creator & Model */}
                            <div className="flex items-center gap-3 mb-3">
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm">
                                <User className="w-3 h-3 text-white/80" />
                                <span className="text-xs text-white/80">{getCreatorName(battlePair.left)}</span>
                              </div>
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm">
                                <Cpu className="w-3 h-3 text-white/80" />
                                <span className="text-xs text-white/80">{getModelName(battlePair.left)}</span>
                              </div>
                            </div>
                            
                            {/* Prompt */}
                            <div className="relative max-w-full">
                              <p className="text-sm text-white/90 text-center leading-relaxed line-clamp-3 px-4">
                                "{battlePair.left?.prompt || 'No prompt'}"
                              </p>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleCopyPrompt("left"); }}
                                className={cn(
                                  "mt-2 mx-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all",
                                  copiedSide === "left" 
                                    ? "bg-green-500/30 text-green-400" 
                                    : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                                )}
                              >
                                {copiedSide === "left" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span className="text-xs">{copiedSide === "left" ? "Copied!" : "Copy"}</span>
                              </button>
                            </div>
                            
                            {/* Winner Badge */}
                            {hasVoted === "left" && (
                              <div className="mt-4 flex items-center gap-2 text-green-400 text-sm font-bold">
                                <Trophy className="w-5 h-5" />
                                Your pick!
                              </div>
                            )}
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

                {/* Right Fighter */}
                <div className="flex flex-col gap-4">
                   <div 
                     onClick={() => handleVote("right")}
                     className={cn(
                       "relative group rounded-xl overflow-hidden max-h-[50vh] min-h-[300px] border-2 transition-all duration-300 cursor-pointer flex items-center justify-center bg-black/20",
                       hasVoted === "right" 
                         ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]" 
                         : "border-transparent hover:border-primary/50"
                     )}
                   >
                      <Image 
                        src={getImage(battlePair.right)} 
                        alt="Right" 
                        width={600}
                        height={600}
                        className={cn(
                          "object-contain max-h-[50vh] w-auto transition-all duration-500",
                          hasVoted ? "blur-md scale-105" : ""
                        )}
                      />
                      {/* Post-Vote Overlay with Prompt */}
                      {hasVoted && (
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/40 flex flex-col items-center justify-center p-6"
                         >
                            {/* Vote Count */}
                            <div className="text-center mb-4">
                               <p className="text-4xl font-bold text-white mb-1">{getVoteCount(battlePair.right, "right")}</p>
                               <p className="text-xs text-white/70 uppercase tracking-wider">VOTES</p>
                            </div>
                            
                            {/* Creator & Model */}
                            <div className="flex items-center gap-3 mb-3">
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm">
                                <User className="w-3 h-3 text-white/80" />
                                <span className="text-xs text-white/80">{getCreatorName(battlePair.right)}</span>
                              </div>
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm">
                                <Cpu className="w-3 h-3 text-white/80" />
                                <span className="text-xs text-white/80">{getModelName(battlePair.right)}</span>
                              </div>
                            </div>
                            
                            {/* Prompt */}
                            <div className="relative max-w-full">
                              <p className="text-sm text-white/90 text-center leading-relaxed line-clamp-3 px-4">
                                "{battlePair.right?.prompt || 'No prompt'}"
                              </p>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleCopyPrompt("right"); }}
                                className={cn(
                                  "mt-2 mx-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all",
                                  copiedSide === "right" 
                                    ? "bg-green-500/30 text-green-400" 
                                    : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                                )}
                              >
                                {copiedSide === "right" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span className="text-xs">{copiedSide === "right" ? "Copied!" : "Copy"}</span>
                              </button>
                            </div>
                            
                            {/* Winner Badge */}
                            {hasVoted === "right" && (
                              <div className="mt-4 flex items-center gap-2 text-green-400 text-sm font-bold">
                                <Trophy className="w-5 h-5" />
                                Your pick!
                              </div>
                            )}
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

           </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
