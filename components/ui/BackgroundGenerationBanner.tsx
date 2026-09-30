"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, XCircle, X, ImageIcon, Type, Music, Video, ExternalLink } from 'lucide-react';
import { useActiveGeneration, useClearGeneration, useIsInFullChatMode } from '@/lib/backgroundGenerationStore';
import { cn } from '@/lib/utils';

const typeIcons = {
  text: Type,
  image: ImageIcon,
  audio: Music,
  video: Video,
};

export const BackgroundGenerationBanner: React.FC = () => {
  const router = useRouter();
  const activeGeneration = useActiveGeneration();
  const clearGeneration = useClearGeneration();
  const isInFullChatMode = useIsInFullChatMode();

  // Don't show banner if:
  // 1. No active generation
  // 2. User is in full chat mode (can see generation there directly)
  if (!activeGeneration) return null;
  if (isInFullChatMode) return null;

  const { type, status, prompt, modelName, startedAt } = activeGeneration;
  const Icon = typeIcons[type] || Loader2;

  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  const elapsedText = elapsed > 60
    ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`
    : `${elapsed}s`;

  const handleClick = () => {
    // Navigate to dedicated ai-chat page
    const chatId = activeGeneration.chatId;
    if (chatId) {
      router.push(`/generate/ai-chat?chatId=${chatId}`);
    } else {
      router.push('/generate/ai-chat');
    }
    
    // Clear the banner after navigation if generation is completed or has error
    if (status === 'completed' || status === 'error') {
      // Delay clearing slightly to allow navigation to complete
      setTimeout(() => {
        clearGeneration();
      }, 500);
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearGeneration();
  };

  const statusColors = {
    pending: 'bg-yellow-500/10 border-yellow-500/30',
    generating: 'bg-primary/10 border-primary/30',
    completed: 'bg-green-500/10 border-green-500/30',
    error: 'bg-red-500/10 border-red-500/30',
  };

  const statusTextColors = {
    pending: 'text-yellow-500',
    generating: 'text-primary',
    completed: 'text-green-500',
    error: 'text-red-500',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        onClick={handleClick}
        className={cn(
          "fixed top-[calc(5rem+var(--rp-announcement-h,0px))] right-4 z-[100] cursor-pointer",
          "flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md",
          "hover:scale-[1.02] transition-transform duration-200",
          statusColors[status]
        )}
      >
        {/* Icon */}
        <div className={cn("p-2 rounded-full bg-background/50", statusTextColors[status])}>
          {status === 'generating' ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : status === 'completed' ? (
            <CheckCircle className="w-5 h-5" />
          ) : status === 'error' ? (
            <XCircle className="w-5 h-5" />
          ) : (
            <Icon className="w-5 h-5" />
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col min-w-[200px] max-w-[300px]">
          <div className="flex items-center gap-2">
            <span className={cn("text-sm font-semibold", statusTextColors[status])}>
              {status === 'generating' && `Generating ${type}...`}
              {status === 'completed' && `${type.charAt(0).toUpperCase() + type.slice(1)} Ready!`}
              {status === 'error' && 'Generation Failed'}
              {status === 'pending' && 'Preparing...'}
            </span>
            {status === 'generating' && (
              <span className="text-xs text-muted-foreground">({elapsedText})</span>
            )}
          </div>
          <span className="text-xs text-muted-foreground truncate">
            {prompt.length > 40 ? prompt.substring(0, 40) + '...' : prompt}
          </span>
          <span className="text-xs text-muted-foreground/70">
            {modelName}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {status === 'completed' && (
            <div className="p-1.5 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30 transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          )}
          <button
            onClick={handleDismiss}
            className="p-1.5 rounded-lg hover:bg-background/50 transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BackgroundGenerationBanner;
