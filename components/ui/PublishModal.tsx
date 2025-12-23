"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Share2, Sparkles, Loader2, Globe, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { toast } from 'sonner';
import { publishGeneration, getPublishLimit } from '@/services/community/communityServices';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
      prompt: string;
      image: string;
      modelId?: string; // or name if ID not available
      modelName?: string; 
  } | null;
}

export const PublishModal = ({ isOpen, onClose, data }: PublishModalProps) => {
  const [prompt, setPrompt] = useState(data?.prompt || '');
  const [loading, setLoading] = useState(false);
  const [limitLoading, setLimitLoading] = useState(true);
  const [publishLimit, setPublishLimit] = useState({
    remaining: 5,
    dailyLimit: 5,
    publishedToday: 0,
    canPublish: true,
  });
  
  // Fetch publish limit when modal opens
  useEffect(() => {
    if (isOpen) {
      setLimitLoading(true);
      getPublishLimit().then((limit) => {
        setPublishLimit(limit);
        setLimitLoading(false);
      });
    }
  }, [isOpen]);

  // Sync prop data only when opening or when data changes
  React.useEffect(() => {
      if (data) {
          setPrompt(data.prompt);
      }
  }, [data]);

  const handlePublish = async () => {
      if (!data) return;
      if (!prompt.trim()) {
          toast.error("Prompt cannot be empty");
          return;
      }
      if (!publishLimit.canPublish) {
          toast.error("Daily limit reached. Try again tomorrow!");
          return;
      }
      
      setLoading(true);
      try {
          await publishGeneration({
              prompt,
              images: [data.image], // We might need to handle actual upload in service if this is just a URL
              modelId: data.modelId || 'unknown' 
          });
          toast.success("Published to Community Gallery!");
          // Update local limit state
          setPublishLimit(prev => ({
            ...prev,
            remaining: prev.remaining - 1,
            publishedToday: prev.publishedToday + 1,
            canPublish: prev.remaining - 1 > 0,
          }));
          onClose();
      } catch (error: any) {
          console.error("Publish failed", error);
          // Extract specific error message from backend response
          const errorMessage = error?.response?.data?.errors?.[0]?.message 
            || error?.response?.data?.message 
            || error?.message 
            || "Failed to publish. Please try again.";
          toast.error(errorMessage);
      } finally {
          setLoading(false);
      }
  };

  if (!isOpen || !data) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="relative w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
          >
             {/* Header */}
             <div className="flex items-center justify-between p-4 border-b border-border shrink-0">
                <div className="flex items-center gap-2">
                   <Globe className="w-5 h-5 text-primary" />
                   <h2 className="text-lg font-bold">Share to Community</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-8 w-8">
                   <X className="w-4 h-4" />
                </Button>
             </div>

             {/* Publish Limit Banner */}
             <div className={`px-4 py-3 border-b border-border flex items-center justify-between ${
               !publishLimit.canPublish ? 'bg-destructive/10' : 'bg-primary/5'
             }`}>
               {limitLoading ? (
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                   <Loader2 className="w-4 h-4 animate-spin" />
                   <span>Checking limit...</span>
                 </div>
               ) : (
                 <>
                   <div className="flex items-center gap-2 text-sm">
                     {!publishLimit.canPublish ? (
                       <>
                         <AlertCircle className="w-4 h-4 text-destructive" />
                         <span className="text-destructive font-medium">Daily limit reached!</span>
                       </>
                     ) : (
                       <>
                         <Sparkles className="w-4 h-4 text-primary" />
                         <span className="text-muted-foreground">Today's publishes</span>
                       </>
                     )}
                   </div>
                   <div className="flex items-center gap-1.5">
                     {/* Publish dots indicator */}
                     {/* {Array.from({ length: publishLimit.dailyLimit }).map((_, i) => (
                       <div
                         key={i}
                         className={`w-2.5 h-2.5 rounded-full transition-colors ${
                           i < publishLimit.publishedToday
                             ? 'bg-primary'
                             : 'bg-muted-foreground/20'
                         }`}
                       />
                     ))} */}
                     <span className="ml-2 text-sm font-medium">
  {publishLimit.remaining > 0 
    ? `${publishLimit.remaining} publish${publishLimit.remaining === 1 ? '' : 'es'} remaining`
    : 'No publishes left today'
  }
</span>
                   </div>
                 </>
               )}
             </div>

             {/* Content - Scrollable area */}
             <div className="p-6 space-y-6 overflow-y-auto no-scrollbar">
                 {/* Image Preview with Loading State */}
                 <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-border bg-muted/30 shrink-0">
                     {/* Loading skeleton - shows behind image */}
                     <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                       <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                     </div>
                     <Image 
                       src={data.image} 
                       alt="Preview" 
                       fill 
                       className="object-contain z-10" 
                       onLoad={(e) => {
                         // Hide skeleton when loaded
                         const skeleton = (e.target as HTMLImageElement).previousElementSibling;
                         if (skeleton) (skeleton as HTMLElement).style.display = 'none';
                       }}
                     />
                 </div>

                 {/* Form */}
                 <div className="space-y-3">
                     <Label>Prompt</Label>
                     <Textarea 
                       value={prompt}
                       onChange={(e) => setPrompt(e.target.value)}
                       placeholder="Describe your generation..."
                       className="min-h-[100px] resize-none"
                       disabled={!publishLimit.canPublish}
                     />
                     <p className="text-xs text-muted-foreground text-right">
                        {prompt.length} characters
                     </p>
                 </div>
                 
                 <div className="bg-primary/5 p-3 rounded-lg border border-primary/10 text-xs text-muted-foreground flex items-start gap-2">
                     <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                     <p>
                         Sharing allows others to view, like, and remix your creation. 
                         You will earn <span className="text-primary font-bold">Credits</span> when people remix your work!
                     </p>
                 </div>
             </div>

             {/* Footer */}
             <div className="p-4 bg-muted/30 border-t border-border flex justify-end gap-2 shrink-0">
                 <Button variant="ghost" onClick={onClose} disabled={loading}>
                     Cancel
                 </Button>
                 <Button 
                   onClick={handlePublish} 
                   disabled={loading || !publishLimit.canPublish || limitLoading} 
                   className="gap-2"
                 >
                     {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                     {!publishLimit.canPublish ? 'Limit Reached' : 'Publish'}
                 </Button>
             </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
