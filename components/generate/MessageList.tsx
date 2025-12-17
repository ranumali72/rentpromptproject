import React from 'react';
import { cn } from "@/lib/utils";
import { Download, Share2, Bookmark, MoreVertical, Copy, ExternalLink, Globe, Pin, RefreshCw, Pencil, Volume2 } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { TextOutputFormatter } from "@/components/generate/TextOutputFormatter";
import { WebSearchSources } from "@/components/generate/WebSearchSources";
import { Message } from "./MultiGenChatbot"; // Ensure this is exported from parent or types file
import axios from 'axios';

interface MessageListProps {
  messages: Message[];
  isGenerating: boolean;
  isStreaming?: boolean; // New: indicates active text streaming
  setPrompt: (prompt: string) => void;
  setAttachedImages: (images: string[]) => void;
  setPinnedContexts: React.Dispatch<React.SetStateAction<any[]>>;
  handlePublishClick: (msg: Message) => void;
  handleMessageDownload: (msg: Message) => void;
  modelSettings?: any;
  scrollToBottomRef: React.RefObject<HTMLDivElement>;

}

export const MessageList: React.FC<MessageListProps> = ({ 
  messages, 
  isGenerating, 
  isStreaming = false,
  setPrompt, 
  setAttachedImages, 
  setPinnedContexts, 
  handlePublishClick, 
  handleMessageDownload, 
  modelSettings, 
  scrollToBottomRef,

}) => {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-6 w-full max-w-5xl mx-auto z-10">
      {(messages || []).map((msg, idx) => (
        <div key={idx} className={cn("flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-2", msg.role === "user" ? "items-end" : "items-start")}>
          
          {/* Content Bubble */}
          <div className={cn(
            "rounded-2xl shadow-sm max-w-[95%] md:max-w-[85%]",
            msg.role === "user" 
              ? "bg-primary text-primary-foreground rounded-tr-none p-2" 
              : (msg.type === "image" || msg.type === "audio" || msg.type === "video")
                ? "p-0 bg-transparent border-0 shadow-none" // No wrapper for media
                : "bg-muted/40 border border-border/50 rounded-tl-none p-3" // Text bubble only
          )}>
            {/* User Content Check (Image + Text) */}
            {msg.role === "user" && typeof msg.content === 'object' && msg.content.image ? (
              <div className="flex flex-col gap-2">
                <img src={msg.content.image} alt="User Upload" className="max-w-[200px] rounded-lg border border-primary-foreground/20" />
                <p className="whitespace-pre-wrap">{msg.content.prompt}</p>
              </div>
            ) : (
              msg.role === "user" && <p className="whitespace-pre-wrap">{msg.content}</p>
            )}

            {/* Assistant Content based on Type */}
            {msg.role === "assistant" && (
              <div className="w-full">
                {msg.type === "text" && (
                  <div className="relative min-h-[2rem]">
                    {/* Web Sources - show above content */}
                    {msg.sources && msg.sources.length > 0 && (
                      <WebSearchSources sources={msg.sources} className="mb-3" />
                    )}
                    
                    {/* Show loading animation when streaming but no content yet */}
                    {isStreaming && idx === messages.length - 1 && (!msg.content || msg.content === "") ? (
                      <div className="flex items-center gap-3 py-2">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                        <span className="text-sm text-muted-foreground/80">
                          {msg.sources && msg.sources.length > 0 ? "Analyzing sources..." : "Generating..."}
                        </span>
                      </div>
                    ) : (
                      <>
                        <TextOutputFormatter content={typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)} />
                        {/* Smooth blinking cursor for streaming */}
                        {isStreaming && idx === messages.length - 1 && msg.role === "assistant" && (
                          <span className="inline-block w-[3px] h-[1.2em] bg-primary animate-[pulse_1s_ease-in-out_infinite] ml-0.5 align-text-bottom rounded-[1px]" />
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Enhanced Image Output */}
                {msg.type === "image" && (
                  <div className="space-y-2">
                    {/* Image - Clean without border */}
                    <div className="relative">
                      {/* Only render image if content exists and is valid URL */}
                      {msg.content && msg.content.startsWith('http') ? (
                        <div className="relative">
                          {/* Loading skeleton - shown while image loads */}
                          <div className="absolute inset-0 bg-secondary/50 animate-pulse rounded-lg flex items-center justify-center" 
                               style={{ display: 'none' }} 
                               id={`skeleton-${msg.timestamp}`}>
                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                          </div>
                          <img 
                            src={msg.content} 
                            alt="AI Generated" 
                            className="rounded-xl max-w-full sm:max-w-lg shadow-lg w-full object-contain" 
                            onLoad={(e) => {
                              // Hide skeleton when loaded
                              const skeleton = document.getElementById(`skeleton-${msg.timestamp}`);
                              if (skeleton) skeleton.style.display = 'none';
                              (e.target as HTMLImageElement).style.opacity = '1';
                            }}
                            onError={(e) => {
                              // Show error state
                              (e.target as HTMLImageElement).style.display = 'none';
                              const parent = (e.target as HTMLImageElement).parentElement;
                              if (parent) {
                                parent.innerHTML = '<div class="flex items-center justify-center h-48 text-muted-foreground text-sm">Failed to load image</div>';
                              }
                            }}
                            style={{ opacity: 1, transition: 'opacity 0.3s ease' }}
                          />
                        </div>
                      ) : (
                        /* Show loading state when image URL is not yet available */
                        <div className="flex flex-col items-center justify-center h-48 sm:h-64 w-full sm:w-96 rounded-lg bg-secondary/30">
                          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mb-3" />
                          <span className="text-sm text-muted-foreground">Loading image...</span>
                        </div>
                      )}
                    </div>

                    {/* Action Bar - All icons on left, icons only */}
                    <div className="flex items-center gap-1 px-1 mt-2">
                      {/* Model Name */}
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium mr-2">
                        {msg.modelName || "Image"}
                      </span>
                      
                      {/* Copy */}
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          toast.success('URL copied!');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Regenerate */}
                      {idx > 0 && (
                        <button
                          onClick={() => {
                            const prevUserMsg = messages[idx - 1];
                            if (prevUserMsg && prevUserMsg.role === 'user') {
                              const content = typeof prevUserMsg.content === 'object' ? prevUserMsg.content.prompt : prevUserMsg.content;
                              setPrompt(content);
                              if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.images) {
                                setAttachedImages(prevUserMsg.content.images);
                              } else if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.image) {
                                setAttachedImages([prevUserMsg.content.image]);
                              }
                              toast.success('Prompt loaded!');
                            }
                          }}
                          className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                          title="Regenerate"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}

                      {/* Pin */}
                      <button
                        onClick={() => {
                          const pinnedItem = { id: Date.now().toString(), type: 'image', content: msg.content };
                          setPinnedContexts(prev => [...prev, pinnedItem]);
                          toast.success('Pinned to context');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin to context"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <button
                        onClick={() => handleMessageDownload(msg)}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {/* Share */}
                      <button
                        onClick={async () => {
                          if (navigator.share) {
                            try {
                              await navigator.share({ 
                                title: 'AI Generated Image', 
                                text: 'Check out this AI generated image!', 
                                url: msg.content 
                              });
                            } catch (err) {
                              navigator.clipboard.writeText(msg.content);
                              toast.success('Link copied!');
                            }
                          } else {
                            navigator.clipboard.writeText(msg.content);
                            toast.success('Link copied!');
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButton 
                        output={msg.content}
                        mediaType="image"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />
                        }}
                      />



                      {/* More Options */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => window.open(msg.content, '_blank')}
                            className="gap-2 cursor-pointer"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Open in New Tab
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handlePublishClick(msg)}
                            className="gap-2 cursor-pointer text-purple-500 font-medium"
                          >
                            <Globe className="w-4 h-4" />
                            Publish to Community
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}

                {/* Enhanced Video Output */}
                {msg.type === "video" && (
                  <div className="space-y-3 w-full max-w-lg">
                    {/* Video Container */}
                    <div className="relative rounded-xl overflow-hidden bg-black shadow-lg">
                      <video controls src={msg.content} className="w-full rounded-xl" />
                    </div>

                    {/* Action Bar - All icons on left, icons only */}
                    <div className="flex items-center gap-1 px-1 mt-2">
                      {/* Model Name */}
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium mr-2">
                        {msg.modelName || "Video"}
                      </span>

                      {/* Copy */}
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          toast.success('URL copied!');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Pin */}
                      <button
                        onClick={() => {
                          const pinnedItem = { id: Date.now().toString(), type: 'video', content: msg.content };
                          setPinnedContexts(prev => [...prev, pinnedItem]);
                          toast.success('Pinned!');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <button
                        onClick={() => handleMessageDownload(msg)}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {/* Share */}
                      <button
                        onClick={async () => {
                          if (navigator.share) {
                            try {
                              await navigator.share({ 
                                title: 'AI Generated Video', 
                                text: 'Check out this AI generated video!', 
                                url: msg.content 
                              });
                            } catch (err) {
                              navigator.clipboard.writeText(msg.content);
                              toast.success('Link copied!');
                            }
                          } else {
                            navigator.clipboard.writeText(msg.content);
                            toast.success('Link copied!');
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButton 
                        output={msg.content}
                        mediaType="video"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />
                        }}
                      />

                      {/* More Options */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => window.open(msg.content, '_blank')}
                            className="gap-2 cursor-pointer"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Open in New Tab
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}

                {/* Audio Output */}
                {msg.type === "audio" && (
                  <div className="w-full max-w-sm space-y-2">
                    {/* Clean Audio Player */}
                    <audio 
                      controls 
                      src={msg.content} 
                      className="w-full h-12 rounded-lg"
                    />

                    {/* Action Bar - Model name + icons */}
                    <div className="flex items-center gap-1">
                      {/* Model Name */}
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium mr-2">
                        {msg.modelName || "Audio"}
                      </span>

                      {/* Copy */}
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          toast.success('URL copied!');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Pin */}
                      <button
                        onClick={() => {
                          const pinnedItem = { id: Date.now().toString(), type: 'audio', content: msg.content };
                          setPinnedContexts(prev => [...prev, pinnedItem]);
                          toast.success('Pinned!');
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <button
                        onClick={() => handleMessageDownload(msg)}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {/* Share */}
                      <button
                        onClick={async () => {
                          if (navigator.share) {
                            try {
                              await navigator.share({ 
                                title: 'AI Generated Audio', 
                                text: 'Check out this AI generated audio!', 
                                url: msg.content 
                              });
                            } catch (err) {
                              navigator.clipboard.writeText(msg.content);
                              toast.success('Link copied!');
                            }
                          } else {
                            navigator.clipboard.writeText(msg.content);
                            toast.success('Link copied!');
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButton 
                        output={msg.content}
                        mediaType="audio"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />
                        }}
                      />

                      {/* More Options */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => window.open(msg.content, '_blank')}
                            className="gap-2 cursor-pointer"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Open in New Tab
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Text Output Action Bar - OUTSIDE bubble, at same level as User Message Actions */}
          {msg.role === "assistant" && msg.type === "text" && !isStreaming && msg.content && (
            <div className="flex items-center gap-1 mt-2">
              {/* Model Name */}
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium mr-2">
                {msg.modelName || "Text"}
              </span>
              
              {/* Copy Button */}
              <button
                onClick={() => {
                  const content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
                  navigator.clipboard.writeText(content);
                  toast.success('Copied!');
                }}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Copy"
              >
                <Copy className="w-4 h-4" />
              </button>

              {/* Pin Button */}
              <button
                onClick={() => {
                  const content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
                  const pinnedItem = { id: Date.now().toString(), type: 'text', content: content };
                  setPinnedContexts(prev => [...prev, pinnedItem]);
                  toast.success('Pinned!');
                }}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Pin"
              >
                <Pin className="w-4 h-4" />
              </button>

              {/* Regenerate Button */}
              {idx > 0 && (
                <button
                  onClick={() => {
                    const prevUserMsg = messages[idx - 1];
                    if (prevUserMsg && prevUserMsg.role === 'user') {
                      const content = typeof prevUserMsg.content === 'object' ? prevUserMsg.content.prompt : prevUserMsg.content;
                      setPrompt(content);
                      if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.images) {
                        setAttachedImages(prevUserMsg.content.images);
                      } else if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.image) {
                        setAttachedImages([prevUserMsg.content.image]);
                      }
                      toast.success('Prompt loaded!');
                    }
                  }}
                  className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                  title="Regenerate"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* User Message Actions - Below Content */}
          {msg.role === "user" && (
            <div className="flex items-center gap-1 mt-0.5">
              {/* Edit Button */}
              <button
                onClick={() => {
                  const content = typeof msg.content === 'object' ? msg.content.prompt : msg.content;
                  setPrompt(content);
                  if (typeof msg.content === 'object' && msg.content.image) {
                    setAttachedImages([msg.content.image]);
                  } else if (typeof msg.content === 'object' && msg.content.images) {
                    setAttachedImages(msg.content.images);
                  }
                  toast.success('Loaded to input for editing');
                }}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Edit prompt"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>

              {/* Copy Button */}
              <button
                onClick={() => {
                  const content = typeof msg.content === 'object' ? msg.content.prompt : msg.content;
                  navigator.clipboard.writeText(content);
                  toast.success('Copied to clipboard!');
                }}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Copy to clipboard"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              {/* Pin Button */}
              <button
                onClick={() => {
                  const content = typeof msg.content === 'object' ? msg.content.prompt : msg.content;
                  let type = 'text';
                  let finalContent = content;
                  
                  if (typeof msg.content === 'object' && msg.content.image) {
                    type = 'image';
                    finalContent = msg.content.image;
                  }
                  
                  const pinnedItem = { id: Date.now().toString(), type: type, content: finalContent };
                  setPinnedContexts(prev => [...prev, pinnedItem]);
                  toast.success('Pinned to context');
                }}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Pin to context"
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Show bottom loader only for non-text (non-streaming) generation */}
      {isGenerating && !isStreaming && (
        <div className="flex flex-col items-start gap-2 animate-pulse">
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
            Assistant
          </div>
          <div className="bg-muted/40 border border-border/50 rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span className="text-sm text-muted-foreground">Generating magic...</span>
          </div>
        </div>
      )}

      <div ref={scrollToBottomRef} />
    </div>
  );
};