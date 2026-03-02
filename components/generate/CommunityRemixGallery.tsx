"use client";
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Sparkles, Heart, Loader2, Maximize2, Info, Zap, LogIn, User, ChevronDown, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { fetchCommunityGenerations, fetchTrendingGenerations, CommunityGeneration, getMyRemixes } from '@/services/community/communityServices';
import { toast } from 'sonner';
import Link from 'next/link';

interface CommunityRemixGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onRemix: (prompt: string, model: string, generationId: string) => void;
  user?: { id: string } | null;
}

export const CommunityRemixGallery = ({ isOpen, onClose, onRemix, user }: CommunityRemixGalleryProps) => {
  const [items, setItems] = useState<CommunityGeneration[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<CommunityGeneration | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [remixingId, setRemixingId] = useState<string | null>(null); // Track which item is being remixed

  /* Newest (Default), Trending (Likes), Top Rated (Votes), My Remixes */
  const [activeTab, setActiveTab] = useState<'newest' | 'trending' | 'top' | 'myremixes'>('newest');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  const filterOptions = [
    { key: 'newest', label: '✨ Newest', bgActive: 'bg-primary', borderActive: 'border-primary' },
    { key: 'trending', label: '🔥 Trending', bgActive: 'bg-purple-600', borderActive: 'border-purple-600' },
    { key: 'top', label: '🏆 Top Rated', bgActive: 'bg-amber-500', borderActive: 'border-amber-500' },
    ...(user?.id ? [{ key: 'myremixes', label: '🎨 My Creations', bgActive: 'bg-green-600', borderActive: 'border-green-600' }] : [])
  ] as const;

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
        let data;
        switch (activeTab) {
            case 'trending':
                data = await fetchTrendingGenerations(20);
                break;
            case 'top':
                const { fetchTopRatedGenerations } = await import('@/services/community/communityServices');
                data = await fetchTopRatedGenerations(20);
                break;
            case 'myremixes':
                if (!user?.id) {
                    setItems([]);
                    setLoading(false);
                    return;
                }
                data = await getMyRemixes(1, 20);
                break;
            case 'newest':
            default:
                data = await fetchCommunityGenerations(1, 20);
                break;
        }
        setItems(data.docs || []);
    } catch (err) {
        console.error("Failed to load community gallery", err);
    } finally {
        setLoading(false);
    }
  };

  const handleRemixClick = async (prompt: string, model: string, id: string) => {
    if (!user?.id) {
      toast.error("Please login to remix this prompt");
      window.location.href = `/sign-in?from=${encodeURIComponent('/generate/ai-chat?mode=remix')}`;
      return;
    }
    
    // Prevent duplicate clicks
    if (remixingId) return;
    
    setRemixingId(id); // Set loading state
    
    // Call the remix API to get the full prompt (and reward the creator)
    try {
      const { trackRemix } = await import('@/services/community/communityServices');
      const result = await trackRemix(id);
      
      if (result?.prompt) {
        // Use the full prompt from the API response
        onRemix(result.prompt, result.modelName || model, id);
      } else {
        // Fallback to the truncated prompt if API didn't return a prompt
        onRemix(prompt, model, id);
      }
    } catch (error) {
      console.error('Error remixing:', error);
      // Fallback to truncated prompt on error
      onRemix(prompt, model, id);
    } finally {
      setRemixingId(null); // Clear loading state
    }
    
    onClose();
  };


  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 h-full w-full md:w-[450px] bg-background/95 backdrop-blur-xl border-l border-border/50 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex flex-col border-b border-border/50">
                <div className="flex items-center justify-between p-6 pb-2">
                    <div>
                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
                        Community Remix
                        </h2>
                        <div className="flex items-center gap-2">
                            <p className="text-sm text-muted-foreground">Discover, Copy & Remix.</p>
                            <div className="group/tooltip relative z-50">
                                <Info className="w-4 h-4 text-muted-foreground cursor-pointer hover:text-primary transition-colors" />
                                <div className="absolute top-full right-0 mt-2 w-max max-w-[200px] sm:max-w-[240px] bg-popover border border-border text-popover-foreground text-xs p-3 rounded-md shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                                    <p>Remixing community prompts helps creators earn rewards.</p>
                                    <div className="mt-1 flex items-center gap-1 font-medium text-green-500 whitespace-nowrap">
                                        Creator gets +2 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4"  width={14} height={14}/> per remix!
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-secondary">
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                
                {/* Sorting Tabs - Dropdown on mobile, horizontal buttons on desktop */}
                <div className="px-4 sm:px-6 pb-4">
                    {/* Mobile Dropdown */}
                    <div className="sm:hidden relative">
                        <button
                            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-secondary/50 border border-border/50 text-sm font-medium"
                        >
                            <span>{filterOptions.find(f => f.key === activeTab)?.label || '✨ Newest'}</span>
                            <ChevronDown className={cn("w-4 h-4 transition-transform", isFilterDropdownOpen && "rotate-180")} />
                        </button>
                        
                        {isFilterDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-xl shadow-xl z-50 overflow-hidden">
                                {filterOptions.map((option) => (
                                    <button
                                        key={option.key}
                                        onClick={() => {
                                            setActiveTab(option.key as any);
                                            setIsFilterDropdownOpen(false);
                                        }}
                                        className={cn(
                                            "w-full px-4 py-3 text-left text-sm font-medium transition-colors",
                                            activeTab === option.key 
                                                ? `${option.bgActive} text-white` 
                                                : "hover:bg-secondary/50 text-foreground"
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Desktop Horizontal Buttons */}
                    <div className="hidden sm:flex items-center gap-1 flex-wrap">
                        <button
                            onClick={() => setActiveTab('newest')}
                            className={cn(
                                "px-4 py-2 rounded-full text-xs font-medium transition-all border",
                                activeTab === 'newest' 
                                    ? "bg-primary text-primary-foreground border-primary" 
                                    : "bg-secondary/50 text-muted-foreground border-transparent hover:bg-secondary hover:text-foreground"
                            )}
                        >
                            ✨ Newest
                        </button>
                        <button
                            onClick={() => setActiveTab('trending')}
                            className={cn(
                                "px-4 py-2 rounded-full text-xs font-medium transition-all border",
                                activeTab === 'trending' 
                                    ? "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/20" 
                                    : "bg-secondary/50 text-muted-foreground border-transparent hover:bg-secondary hover:text-foreground"
                            )}
                        >
                            🔥 Trending
                        </button>
                        <button
                            onClick={() => setActiveTab('top')}
                            className={cn(
                                "px-4 py-2 rounded-full text-xs font-medium transition-all border",
                                activeTab === 'top' 
                                    ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20" 
                                    : "bg-secondary/50 text-muted-foreground border-transparent hover:bg-secondary hover:text-foreground"
                            )}
                        >
                            🏆 Top Rated
                        </button>
                        {user?.id && (
                            <button
                                onClick={() => setActiveTab('myremixes')}
                                className={cn(
                                    "px-4 py-2 rounded-full text-xs font-medium transition-all border",
                                    activeTab === 'myremixes' 
                                        ? "bg-green-600 text-white border-green-600 shadow-md shadow-green-500/20" 
                                        : "bg-secondary/50 text-muted-foreground border-transparent hover:bg-secondary hover:text-foreground"
                                )}
                            >
                                🎨 My Creations
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Content (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scrollbar-hide">
               {loading ? (
                   <div className="flex justify-center py-10">
                       <Loader2 className="w-8 h-8 animate-spin text-primary" />
                   </div>
               ) : items.length === 0 ? (
                   <div className="text-center py-10 text-muted-foreground">
                       No community generations found yet. Be the first to share!
                   </div>
               ) : (
                   items.map((item) => {
                     // Use new sanitized field names directly
                     const imgUrl = item.imageUrl;
                     const modelName = item.modelName || 'AI Model';
                     const authorName = item.creatorName || 'Anonymous';

                     if (!imgUrl) return null;

                     return (
                     <div key={item.id} className="group relative rounded-xl overflow-hidden border border-border/50 shadow-sm hover:shadow-lg transition-all hover:scale-[1.01] bg-card/50">
                        {/* Image */}
                        <div className="relative aspect-video w-full overflow-hidden">
                           <Image 
                             src={imgUrl} 
                             alt={item.prompt}
                             fill
                             className="object-cover transition-transform duration-500 group-hover:scale-105"
                           />
                           {/* Overlay on Hover */}
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button 
                                onClick={() => setSelectedImage(item)}
                                variant="outline"
                                size="icon"
                                className="absolute top-2 left-2 rounded-full bg-black/50 border-white/20 text-white hover:bg-black/70 hover:text-white"
                                title="View Full Screen"
                              >
                                 <Maximize2 className="w-5 h-5" />
                              </Button>
                              
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <Button 
                                    onClick={() => handleRemixClick(item.prompt, modelName, item.id)}
                                    disabled={remixingId === item.id}
                                    className="bg-white text-black hover:bg-white/90 font-bold transform scale-90 group-hover:scale-100 transition-all rounded-full pointer-events-auto disabled:opacity-70"
                                >
                                    {remixingId === item.id ? (
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                      <Sparkles className="w-4 h-4 mr-2 text-purple-600" />
                                    )}
                                    {remixingId === item.id ? 'Remixing...' : 'Remix'}
                                </Button>
                              </div>
                           </div>
                           
                           {/* Floating Badges - Top Right */}
                           <div className="absolute top-2 right-2 flex flex-col gap-1.5 items-end">
                              {/* Status Badge - Only show in My Creations */}
                              {activeTab === 'myremixes' && (item as any).status && (
                                <div className={cn(
                                  "px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm border",
                                  (item as any).status === 'fresh' && "bg-amber-500/80 text-white border-amber-400/50",
                                  (item as any).status === 'published' && "bg-green-500/80 text-white border-green-400/50",
                                  (item as any).status === 'hidden' && "bg-red-500/80 text-white border-red-400/50",
                                  (item as any).status === 'featured' && "bg-purple-500/80 text-white border-purple-400/50",
                                )}>
                                  {(item as any).status === 'fresh' && '⚔️ In Battle'}
                                  {(item as any).status === 'published' && '✨ Published'}
                                  {(item as any).status === 'hidden' && '💤 Needs Work'}
                                  {(item as any).status === 'featured' && '🌟 Featured'}
                                </div>
                              )}
                              {/* Remixed Count */}
                              <div className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm border border-white/10">
                                 <Sparkles className="w-3 h-3 text-purple-400 fill-purple-400/20" />
                                 <span>{item.likes || 0} Remixed</span>
                              </div>
                           </div>
                           
                           {/* Votes Badge - Bottom Right */}
                           <div className="absolute bottom-2 right-2">
                             <div className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm border border-white/10">
                                <Trophy className="w-3 h-3 text-yellow-400" />
                                <span>{item.votes || 0} Votes</span>
                             </div>
                           </div>
                        </div>

                        {/* Details */}
                        <div className="p-4 space-y-2">
                           <div className="flex items-center justify-between">
                              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                 {modelName}
                              </span>
                              <span className="text-xs text-muted-foreground">@{authorName}</span>
                           </div>

                         {/* Prompt - Preview Only */}
                         <div className="p-3 border-t border-border/50">
                            <p className="text-sm text-foreground/60 line-clamp-2 mb-2 italic">
                               "{item.prompt.slice(0, 80)}..."
                            </p>
                            
                            <div className="flex items-center justify-end gap-2">
                               <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleRemixClick(item.prompt, modelName, item.id)}
                                        disabled={remixingId === item.id}
                                        className="flex items-center gap-1.5 px-3 py-1 md:py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                                        title="Remixing this rewards the creator with +2 Joules!"
                                    >
                                        {remixingId === item.id ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Sparkles className="w-3.5 h-3.5" />
                                        )}
                                        {remixingId === item.id ? 'Remixing...' : 'Remix'}
                                    </button>
                                    
                               </div>
                            </div>
                         </div>
                      </div>
                     </div>
                   )})
               )}
            </div>
            
            {/* Footer Removed */}
          </motion.div>
        </>
      )}

      {/* Full Screen Image Modal */}
      <AnimatePresence>
        {selectedImage && (
             <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
                onClick={() => setSelectedImage(null)}
             >
                <div className="relative w-full h-full max-w-7xl max-h-[75vh] flex flex-col items-center justify-center" onClick={e => e.stopPropagation()}>
                    <button 
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    
                    <div className="relative w-full h-full flex-1 mb-6">
                        <Image 
                            src={selectedImage.imageUrl || ''} 
                            alt={selectedImage.prompt}
                            fill
                            className="object-contain"
                        />
                    </div>

                    {/* Text and Button Removed as per request */}
                </div>
             </motion.div>
        )}
      </AnimatePresence>

      {/* Login Prompt Modal */}
      <AnimatePresence>
        {showLoginPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setShowLoginPrompt(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 border border-border/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <LogIn className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white">Login Required</h3>
                <p className="text-muted-foreground text-sm">
                  Please login to remix prompts and earn rewards. Creators get +2 Joules when you remix their work!
                </p>
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowLoginPrompt(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Link href="/sign-in" className="flex-1">
                    <Button className="w-full bg-primary hover:bg-primary/90">
                      <LogIn className="w-4 h-4 mr-2" />
                      Login
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
};

