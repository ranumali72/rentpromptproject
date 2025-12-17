"use client";
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Sparkles, Heart, Loader2, Maximize2, Info, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { fetchCommunityGenerations, fetchTrendingGenerations, CommunityGeneration } from '@/services/community/communityServices';
import { toast } from 'sonner';

interface CommunityRemixGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onRemix: (prompt: string, model: string, generationId: string) => void;
}

export const CommunityRemixGallery = ({ isOpen, onClose, onRemix }: CommunityRemixGalleryProps) => {
  const [items, setItems] = useState<CommunityGeneration[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<CommunityGeneration | null>(null);

  /* Newest (Default), Trending (Likes), Top Rated (Votes) */
  const [activeTab, setActiveTab] = useState<'newest' | 'trending' | 'top'>('newest');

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
                // Dynamic import to avoid circular dependency if any, though active import is standard
                const { fetchTopRatedGenerations } = await import('@/services/community/communityServices');
                data = await fetchTopRatedGenerations(20);
                break;
            case 'newest':
            default:
                // Newest is default as per user request to give exposure to fresh content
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
                                <div className="absolute top-full left-0 mt-2 w-56 bg-popover border border-border text-popover-foreground text-xs p-3 rounded-md shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                                    <p>Remixing community prompts helps creators earn rewards.</p>
                                    <div className="mt-1 flex items-center gap-1 font-medium text-green-500">
                                        Creator gets +5 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4"  width={14} height={14}/> per unique remix!
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-secondary">
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                
                {/* Sorting Tabs - Sticky Header */}
                <div className="flex items-center gap-1 px-6 pb-4">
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
                                    onClick={() => {
                                    onRemix(item.prompt, modelName, item.id);
                                    onClose();
                                    }}
                                    className="bg-white text-black hover:bg-white/90 font-bold transform scale-90 group-hover:scale-100 transition-all rounded-full pointer-events-auto"
                                >
                                    <Sparkles className="w-4 h-4 mr-2 text-purple-600" />
                                    Remix
                                </Button>
                              </div>
                           </div>
                           
                           {/* Floating Badge */}
                           <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm border border-white/10">
                              <Sparkles className="w-3 h-3 text-purple-400 fill-purple-400/20" />
                              <span>{item.likes || 0} Remixed</span>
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
                                        onClick={() => {
                                            onRemix(item.prompt, modelName, item.id);
                                            onClose();
                                        }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all shadow-sm"
                                        title="Remixing this rewards the creator with +2 Joules!"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" />
                                        Remix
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
    </AnimatePresence>
  );
};
