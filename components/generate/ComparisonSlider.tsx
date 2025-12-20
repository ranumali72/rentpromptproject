"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, SlidersHorizontal, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/
export interface ComparisonItem {
  id: string;
  url: string;
  prompt: string;
  modelName?: string;
  settings?: {
    seed?: number;
    guidance?: number;
    steps?: number;
    aspectRatio?: string;
  };
  createdAt?: number;
}

interface ComparisonSliderProps {
  isOpen: boolean;
  onClose: () => void;
  itemA: ComparisonItem | null;
  itemB: ComparisonItem | null;
}

/* -------------------------------------------------------------------------------------------------
 * Component
 * -----------------------------------------------------------------------------------------------*/
export const ComparisonSlider = ({ isOpen, onClose, itemA, itemB }: ComparisonSliderProps) => {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0-100
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard navigation for slider
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowLeft') setSliderPosition(prev => Math.max(0, prev - 5));
      if (e.key === 'ArrowRight') setSliderPosition(prev => Math.min(100, prev + 5));
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Dragging
  const startResize = useCallback(() => setIsResizing(true), []);
  const stopResize = useCallback(() => setIsResizing(false), []);

  const resize = useCallback((e: MouseEvent | TouchEvent) => {
    if (isResizing && containerRef.current) {
      const { left, width } = containerRef.current.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const position = ((clientX - left) / width) * 100;
      setSliderPosition(Math.min(100, Math.max(0, position)));
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('touchmove', resize);
      window.addEventListener('mouseup', stopResize);
      window.addEventListener('touchend', stopResize);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('touchmove', resize);
      window.removeEventListener('mouseup', stopResize);
      window.removeEventListener('touchend', stopResize);
    };
  }, [isResizing, resize, stopResize]);

  if (!isOpen || !itemA || !itemB) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-x-0 bottom-0 top-[60px] md:top-[70px] z-[90] bg-black/95 backdrop-blur-md flex flex-col shadow-2xl rounded-t-xl border-t border-white/10 overflow-hidden"
        >
            {/* Header / Nav */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/10 bg-black/40 z-50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg text-primary border border-white/5">
                        <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">Comparison Studio</h2>
                        <div className="flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                             <p className="text-xs text-white/50 font-medium">Live Side-by-Side View</p>
                        </div>
                    </div>
                </div>
                <Button 
                    variant="destructive" 
                    size="sm"
                    className="rounded-full shadow-lg hover:bg-red-600/90 gap-2 px-4" 
                    onClick={onClose}
                >
                    <X className="w-4 h-4" />
                    {/* <span className="hidden sm:inline font-bold">Close</span> */}
                </Button>
            </div>

            <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                {/* Visual Slider Area */}
                <div className="flex-1 relative flex items-center justify-center bg-black p-4 md:p-8 overflow-hidden h-full">
                    <div 
                        ref={containerRef}
                        className="relative w-full h-full max-w-4xl max-h-[85vh] mx-auto select-none rounded-2xl overflow-hidden shadow-2xl border border-white/10 group cursor-ew-resize bg-black"
                        onMouseDown={startResize}
                        onTouchStart={startResize}
                    >
                        {/* Image B (Background - Right Side primarily active) */}
                        <div className="absolute inset-0 w-full h-full bg-black">
                            <Image 
                                key={`main-${itemB.id}`}
                                src={itemB.url} 
                                alt="Version B" 
                                fill 
                                className="object-fill pointer-events-none select-none" 
                                priority
                                quality={100}
                            />
                            <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-xl px-4 py-1.5 rounded-full text-xs font-bold text-zinc-300 border border-white/10 z-20 shadow-xl">
                                Image B
                            </div>
                        </div>

                        {/* Image A (Foreground - Left Side primarily active) */}
                        <div 
                            className="absolute inset-0 w-full h-full overflow-hidden bg-black"
                            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                        >
                            <Image 
                                key={`main-${itemA.id}`}
                                src={itemA.url} 
                                alt="Version A" 
                                fill 
                                className="object-fill pointer-events-none select-none" 
                                priority
                                quality={100}
                            />
                            <div className="absolute top-4 left-4 bg-primary/90 backdrop-blur-xl px-4 py-1.5 rounded-full text-xs font-bold text-white border border-white/10 z-20 shadow-xl">
                                Image A
                            </div>
                        </div>

                        {/* The Handle */}
                        <div 
                            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-20 shadow-[0_0_20px_rgba(0,0,0,0.8)]"
                            style={{ left: `${sliderPosition}%` }}
                        >
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-2xl flex items-center justify-center transform hover:scale-110 transition-transform duration-200">
                                <SlidersHorizontal className="w-5 h-5 text-black rotate-90" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Panel (Bottom on Mobile, Right on Desktop) */}
                <div className="w-full md:w-[420px] bg-zinc-950 border-t md:border-t-0 md:border-l border-white/10 flex flex-col h-1/2 md:h-full z-40 shadow-2xl">
                    <div className="p-6 overflow-y-auto custom-scrollbar">
                        <div className="flex items-center gap-2 mb-6">
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Tale of the Tape</h3>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>
                        
                        <div className="space-y-8">
                            {/* Comparison Table */}
                            <div className="space-y-6">
                                {/* Model */}
                                <div>
                                    <div className="grid grid-cols-2 gap-4 mb-2">
                                        <span className="text-xs font-bold text-primary">IMAGE A</span>
                                        <span className="text-xs font-bold text-zinc-500 text-right">IMAGE B</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 bg-white/5 p-3 rounded-lg border border-white/5">
                                        <p className="text-sm font-medium text-white line-clamp-2" title={itemA.modelName}>{itemA.modelName || 'Unknown Model'}</p>
                                        <p className="text-sm font-medium text-zinc-300 text-right line-clamp-2" title={itemB.modelName}>{itemB.modelName || 'Unknown Model'}</p>
                                    </div>
                                    {itemA.modelName !== itemB.modelName && (
                                         <p className="text-[10px] text-yellow-500/80 mt-1 flex items-center gap-1 justify-center">
                                            <span className="w-1 h-1 rounded-full bg-yellow-500" /> Different Models detected
                                         </p>
                                    )}
                                </div>

                                {/* Prompt */}
                                <div className="space-y-3">
                                    <span className="text-xs font-bold text-zinc-500 uppercase">Prompt Analysis</span>
                                    
                                    {itemA.prompt === itemB.prompt ? (
                                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2 text-green-400">
                                                <span className="text-xs font-bold uppercase">Identical Prompts</span>
                                                <div className="h-px flex-1 bg-green-500/20" />
                                            </div>
                                            <p className="text-xs text-zinc-300 italic leading-relaxed">"{itemA.prompt}"</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-8 h-8 bg-primary/20 blur-xl" />
                                                <p className="text-[10px] text-primary font-bold mb-1">PROMPT A</p>
                                                <p className="text-xs text-zinc-300 italic leading-relaxed">"{itemA.prompt}"</p>
                                            </div>
                                            <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                                                <p className="text-[10px] text-zinc-500 font-bold mb-1 text-right">PROMPT B</p>
                                                <p className="text-xs text-zinc-400 italic leading-relaxed text-right">"{itemB.prompt}"</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Education Section */}
                            <div className="pt-6 border-t border-white/10">
                                 <h4 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
                                    <Info className="w-4 h-4 text-blue-400" />
                                    PRO TIPS
                                 </h4>
                                 <div className="grid gap-3">
                                     <div className="p-3 rounded-lg bg-zinc-900 border border-white/5 hover:border-white/10 transition-colors">
                                         <p className="text-xs font-bold text-blue-400 mb-1">🧪 Model vs. Model</p>
                                         <p className="text-[11px] text-zinc-400 leading-relaxed">
                                             Keep the prompt EXACTLY the same and switch models (e.g., Flux vs. Realism) to see which engine handles your composition better.
                                         </p>
                                     </div>
                                     <div className="p-3 rounded-lg bg-zinc-900 border border-white/5 hover:border-white/10 transition-colors">
                                         <p className="text-xs font-bold text-purple-400 mb-1">🎛️ Parameter Tuning</p>
                                         <p className="text-[11px] text-zinc-400 leading-relaxed">
                                             Change just ONE variable (like Guidance Scale) to see how it affects image sharpness and adherence to the prompt.
                                         </p>
                                     </div>
                                 </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
