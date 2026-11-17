import React, { useState, useEffect, useRef, memo } from "react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Share2,
  Bookmark,
  MoreVertical,
  Copy,
  ExternalLink,
  Globe,
  Pin,
  RefreshCw,
  Pencil,
  Volume2,
  Maximize2,
  X,
  Loader2,
  FileText,
  ImageOff,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { TextOutputFormatter } from "@/components/generate/TextOutputFormatter";
import { WebSearchSources } from "@/components/generate/WebSearchSources";
import { Message } from "./MultiGenChatbot"; // Ensure this is exported from parent or types file
import ImageFullScreenViewer from "@/components/ImageFullScreenViewer";
import axios from "axios";

async function shareMediaFile(
  url: string,
  _filename: string,
  title: string,
  text: string,
): Promise<void> {
  // navigator.share() requires *transient user activation*, and every await burns
  // it. The old order fetched the file first, so by the time share() was called the
  // activation was gone and it rejected with NotAllowedError — then returned without
  // a toast, which is why the button felt dead. So: attempt the richest share that
  // still holds activation FIRST, and guarantee feedback on every remaining path.
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (e: any) {
      // A real cancel is the user's decision — stay quiet.
      if (e?.name === "AbortError") return;
    }
  }

  // Richer file/image share is best-effort only; activation is already spent here.
  try {
    const isExternal =
      url.startsWith("http") && new URL(url).origin !== window.location.origin;
    const proxyUrl = isExternal
      ? `/api/download-proxy?url=${encodeURIComponent(url)}`
      : url;
    const response = await fetch(proxyUrl);
    const blob = await response.blob();
    if (blob.type.startsWith("image/") && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      toast.success("Image copied to clipboard!");
      return;
    }
  } catch {
    // fall through to the link copy
  }

  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied!");
    return;
  } catch {
    // fall through
  }
  toast.error("Couldn't share this — use the download button instead");
}

const DownloadButton = ({ onDownload }: { onDownload: () => void }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleClick = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await (onDownload() as unknown as Promise<void>);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isDownloading}
      className={`p-1.5 rounded-lg transition-all ${
        isDownloading
          ? "cursor-not-allowed"
          : "hover:bg-secondary/80 text-muted-foreground hover:text-foreground"
      }`}
      title="Download"
    >
      {isDownloading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Download className="w-4 h-4" />
      )}
    </button>
  );
};

// Renders a generated image, falling back to a clean "failed to load" card
// instead of the browser's native broken-image icon whenever `src` 404s or is
// otherwise unreachable — e.g. a generation that produced an instant preview
// but then failed at a later step, or an older chat-history entry whose asset
// has since expired/been removed. Local state per-instance (not lifted to the
// message list) since each image fails independently of its siblings.
const GeneratedImage = ({
  src,
  onOpenFullscreen,
}: {
  src: string;
  onOpenFullscreen: () => void;
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="rounded-2xl w-full aspect-video flex flex-col items-center justify-center gap-2 border border-white/10 bg-secondary/40 text-muted-foreground">
        <ImageOff className="w-8 h-8" />
        <span className="text-sm">Image failed to load</span>
      </div>
    );
  }

  return (
    <>
      <img
        src={src}
        alt="AI Generated"
        onClick={onOpenFullscreen}
        className="rounded-2xl w-full h-auto object-contain shadow-2xl border border-white/10 cursor-pointer"
        onLoad={(e) => {
          (e.target as HTMLImageElement).classList.add("opacity-100");
        }}
        onError={() => setFailed(true)}
      />
      {/* Fullscreen button – top-right corner */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onOpenFullscreen();
        }}
        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 hover:bg-black/80 text-white/80 hover:text-white transition-all backdrop-blur-sm hidden sm:flex"
        title="View fullscreen"
      >
        <Maximize2 className="w-4 h-4" />
      </button>
    </>
  );
};

const openFilePreview = async (fileUrl?: string) => {
  if (!fileUrl) return;
  if (fileUrl.startsWith("data:")) {
    // Open a blank window synchronously to prevent popup blockers
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write("<p>Loading file preview...</p>");
      newWindow.document.title = "File Preview";
    }

    try {
      // Use fetch to natively and safely parse the data URI (handles base64, URI encoding, etc.)
      const res = await fetch(fileUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      if (newWindow) {
        newWindow.location.href = blobUrl;
      } else {
        window.open(blobUrl, "_blank");
      }
    } catch (err) {
      console.error("Error opening base64 file", err);
      // Fallback
      if (newWindow) {
        newWindow.location.href = fileUrl;
      } else {
        window.open(fileUrl, "_blank");
      }
    }
  } else {
    window.open(fileUrl, "_blank");
  }
};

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
  activeTab?: string;
  selectedModel?: any; // For image pinning validation
  fullWidth?: boolean; // Allow full width output
  hideActionBar?: boolean; // Hide action bar for text messages
  /**
   * Gate for media actions that need a signed-in user (regenerate, pin, save).
   * Return false to abort — the guard is responsible for telling the user why
   * (login modal / toast). It receives the action itself so it can re-run it once
   * the user signs in, which is what preserves each action's own context and
   * destination instead of forcing everything down one generic path.
   * Omitted in the normal chat, where being here already implies a session.
   */
  mediaAuthGuard?: (retry: () => void) => boolean;
  /** Hide the "Publish to community" CTA — publishing someone else's shared media
   *  isn't a meaningful action, so the read-only shared page opts out. */
  hidePublish?: boolean;
  /** Hide "Pin to context" on user messages. Pinned context only means something
   *  to a live composer, which the read-only shared page doesn't have. */
  hidePinToContext?: boolean;
}

// SaveMediaButton owns its own click handler, so gate it in the capture phase rather
// than threading a prop through it. Module scope (not inline in the render body) so it
// isn't a fresh component type every render, which would remount it mid-save.
const SaveMediaButtonGuarded = ({
  guard,
  ...props
}: { guard?: (retry: () => void) => boolean } & React.ComponentProps<
  typeof SaveMediaButton
>) => {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      className="inline-flex"
      onClickCapture={(e) => {
        if (!guard) return;
        // Retry = click the real button again; by then the session exists and the
        // guard passes through, so the save completes right here on the page.
        const retry = () => ref.current?.querySelector("button")?.click();
        if (!guard(retry)) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <SaveMediaButton {...props} />
    </span>
  );
};

// Estimated completion for image generation. Providers don't report real progress for
// image tasks (Kie only does for sora2 video), so — like ChatGPT — this is a curve over
// elapsed time: it climbs quickly, slows down, and stays under 100% until the image
// actually arrives (this component unmounts then). Started on mount, so it measures
// from when the placeholder appears. 45s puts a ~5 min generation around 95%.
const IMAGE_PROGRESS_TAU_SECONDS = 45;
const IMAGE_PROGRESS_CAP_PERCENT = 95;

const ImageGenerationProgress = () => {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const tick = () => {
      const elapsedSeconds = (Date.now() - startedAt) / 1000;
      setPercent(
        Math.floor(
          IMAGE_PROGRESS_CAP_PERCENT *
            (1 - Math.exp(-elapsedSeconds / IMAGE_PROGRESS_TAU_SECONDS)),
        ),
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1 w-40 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400 transition-[width] duration-1000 ease-linear"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-[10px] font-bold tabular-nums text-white/50">
        {percent}%
      </span>
    </div>
  );
};

const MediaLoadingPlaceholder = ({
  type,
}: {
  type: "image" | "video" | "audio" | "text";
}) => {
  if (type === "audio") {
    return (
      <div className="relative w-full h-32 max-w-sm overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900/20 via-teal-900/10 to-cyan-900/20 border border-emerald-500/20 shadow-2xl">
        {/* Animated background glow */}
        <motion.div
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl"
        />

        {/* Equalizer Bars */}
        <div className="absolute inset-0 flex items-center justify-center gap-1.5 z-10">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height: ["20%", `${30 + Math.random() * 60}%`, "20%"],
              }}
              transition={{
                duration: 0.8 + Math.random() * 0.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.1,
              }}
              className="w-1.5 bg-gradient-to-t from-emerald-400 via-teal-400 to-cyan-300 rounded-full"
            />
          ))}
        </div>

        {/* Text overlay */}
        <div className="absolute bottom-4 left-0 right-0 flex flex-col items-center z-20">
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-xs font-bold text-emerald-300 uppercase tracking-[0.3em]"
          >
            Generating Audio
          </motion.p>
          <div className="flex gap-1 mt-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                className="w-1 h-1 rounded-full bg-emerald-400"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "video") {
    return (
      <div className="relative w-full aspect-video max-w-2xl overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/20 via-violet-900/10 to-indigo-900/20 border border-purple-500/20 shadow-2xl">
        {/* Animated gradient orbs */}
        <motion.div
          animate={{
            x: ["-20%", "120%"],
            y: ["-20%", "120%"],
            scale: [1, 1.5, 1],
            rotate: [0, 360],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute w-64 h-64 bg-gradient-to-br from-purple-500/30 to-violet-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            x: ["120%", "-20%"],
            y: ["120%", "-20%"],
            scale: [1.5, 1, 1.5],
            rotate: [360, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute w-64 h-64 bg-gradient-to-br from-indigo-500/30 to-blue-500/20 rounded-full blur-3xl"
        />

        {/* Film strip animation */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 border-4 border-purple-400/40 rounded-lg relative"
          >
            <div className="absolute inset-1 border-2 border-dashed border-purple-300/30 rounded" />
            <motion.div
              animate={{ scale: [1, 0.8, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-0 h-0 border-l-[16px] border-l-purple-400 border-y-[12px] border-y-transparent ml-1" />
            </motion.div>
          </motion.div>
        </div>

        {/* Text overlay */}
        <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center z-20">
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-sm font-bold text-purple-300 uppercase tracking-[0.3em]"
          >
            Creating Video
          </motion.p>
          <div className="flex gap-1.5 mt-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                className="w-1.5 h-1.5 rounded-full bg-purple-400"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default for image/text
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-white/[0.02] border border-white/5 shadow-2xl",
        "aspect-square max-w-lg",
      )}
    >
      <motion.div
        animate={{
          opacity: [0.4, 0.6, 0.4],
          scale: [1, 1.1, 1],
          rotate: [0, 90, 180, 270, 360],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -inset-[50%] bg-gradient-to-br from-indigo-500/20 via-fuchsia-500/10 to-blue-500/20 blur-[100px]"
      />

      <motion.div
        animate={{
          x: ["-100%", "100%"],
          y: ["-100%", "100%"],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-gradient-to-br from-transparent via-white/[0.03] to-transparent z-10"
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 gap-4">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                className="w-1.5 h-1.5 rounded-full bg-white/40"
              />
            ))}
          </div>
        </div>
        <motion.p
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[10px] text-white/40 font-bold uppercase tracking-[0.2em]"
        >
          Creating {type === "text" ? "response" : type}...
        </motion.p>
        {type === "image" && <ImageGenerationProgress />}
      </div>
    </div>
  );
};

export const MessageList = memo(function MessageList({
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
  activeTab,
  selectedModel,
  fullWidth = false,
  hideActionBar = false,
  mediaAuthGuard,
  hidePublish = false,
  hidePinToContext = false,
}: MessageListProps) {
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  // Set alongside fullscreenImage only when opening from a multi-output
  // message, so the fullscreen viewer can offer prev/next across every image
  // from that generation. Null for every single-image open (unchanged behavior).
  const [fullscreenGallery, setFullscreenGallery] = useState<{
    images: string[];
    index: number;
  } | null>(null);
  const [mounted, setMounted] = useState(false);
  // Which image is selected in a multi-output message's thumbnail strip,
  // keyed by message index. Defaults to 0 (first image) when absent.
  const [selectedMsgImageIndex, setSelectedMsgImageIndex] = useState<
    Record<number, number>
  >({});

  useEffect(() => {
    setMounted(true);
  }, []);

  // Wraps an action behind mediaAuthGuard when one is supplied. No guard (normal
  // chat) → runs straight through, so existing behaviour is untouched.
  const guarded = (fn: () => void) => () => {
    // Hand `fn` over as the retry: after a successful sign-in the guard replays this
    // exact action, so Regenerate still carries its prompt and Save still saves in
    // place — rather than every action collapsing into the same redirect.
    if (mediaAuthGuard && !mediaAuthGuard(fn)) return;
    fn();
  };

  // Helper function to handle image pinning with model validation
  const handlePinImage = (imageContent: string) => {
    // Check if model supports image input
    const modelSupportsImages =
      selectedModel?.mediaCapabilities?.image?.acceptsInput || selectedModel?.mediaCapabilities?.image?.optional;

    // Only meaningful when a model is actually selected. Hosts without a composer
    // (the read-only shared page) hand setAttachedImages off elsewhere, and would
    // otherwise trip this check on every pin.
    if (selectedModel && !modelSupportsImages) {
      toast.error(
        "This model does not support image input. Please change to a vision-enabled model to use pinned images.",
      );
      return;
    }

    setAttachedImages([imageContent]);
    toast.success("Pinned as input");
  };

  return (
    <>
      <div 
      className={cn(
        "flex-1 min-h-0 overflow-y-auto overflow-x-hidden no-scrollbar px-3 md:px-4 space-y-6 w-full mx-auto z-10",
        fullWidth
          ? "py-0 max-w-full"
          // Clears the floating Back/Share buttons, which are absolutely positioned
          // over this scroll area rather than reserving their own layout space.
          : "pt-20 pb-4 md:max-w-5xl"
      )}
    >
      {(messages || []).map((msg, idx) => (
        <div
          key={idx}
          className={cn(
            "flex flex-col gap-1 min-w-0 w-full animate-in fade-in slide-in-from-bottom-2",
            msg.role === "user" ? "items-end" : "items-start",
          )}
        >
          {/* Content Bubble */}
          <div
            className={cn(
              "rounded-2xl shadow-sm w-full min-w-0",
              !fullWidth ? "max-w-[95%] md:max-w-[85%]" : "max-w-full",
              msg.role === "user"
                ? "bg-transparent border-0 shadow-none p-0 text-white flex flex-col items-end"
                : msg.type === "image" ||
                    msg.type === "audio" ||
                    msg.type === "video"
                  ? "p-0 bg-transparent border-0 shadow-none" // No wrapper for media
                  : "bg-transparent border-0 shadow-none p-0", // Removed card style for Assistant Text
            )}
          >
            {/* User Content Check (Image + Video + Audio + Text + File) */}
            {msg.role === "user" &&
            // Check for images/video/audio/files in content (current session) OR in attachments (loaded history)
            ((typeof msg.content === "object" &&
              (msg.content.image ||
                msg.content.images?.length > 0 ||
                msg.content.video ||
                msg.content.videos?.length > 0 ||
                msg.content.audio ||
                msg.content.audios?.length > 0 ||
                msg.content.files?.length > 0)) ||
              (msg.attachments &&
                msg.attachments.some(
                  (a: any) =>
                    (a.type === "image" || a.type === "video" || a.type === "audio" || a.type === "file") && (a.url || a.data),
                ))) ? (
              <div className="flex flex-col gap-2 items-end w-full">
                {/* Media row: images + video + audio + files side by side on md+, stacked on mobile */}
                {((typeof msg.content === "object" &&
                  (msg.content.images?.length > 0 ||
                    msg.content.image ||
                    msg.content.video ||
                    msg.content.videos?.length > 0 ||
                    msg.content.audio ||
                    msg.content.audios?.length > 0 ||
                    msg.content.files?.length > 0)) ||
                  (msg.attachments &&
                    msg.attachments.some(
                      (a: any) =>
                        (a.type === "image" || a.type === "video" || a.type === "audio" || a.type === "file") && (a.url || a.data),
                    ))) && (
                  <div className="flex flex-col md:flex-row flex-wrap gap-2 justify-end items-end w-full">
                    {/* Images from content (current session: base64) */}
                    {typeof msg.content === "object" &&
                      (msg.content.images?.length > 0 || msg.content.image) && (
                        <>
                          {(msg.content.images && msg.content.images.length > 0
                            ? msg.content.images
                            : [msg.content.image].filter(Boolean)
                          ).map((imgUrl: string, imgIdx: number) => (
                            <img
                              key={imgIdx}
                              src={imgUrl}
                              alt={`User Upload ${imgIdx + 1}`}
                              onClick={() => setFullscreenImage(imgUrl)}
                              className="max-w-[120px] max-h-[120px] md:max-w-[200px] md:max-h-[200px] object-cover rounded-lg border border-white/10 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                            />
                          ))}
                        </>
                      )}

                    {/* Images from attachments (chat reload: no content images) */}
                    {!(
                      typeof msg.content === "object" &&
                      (msg.content.images?.length > 0 || msg.content.image)
                    ) &&
                      msg.attachments
                        ?.filter((a: any) => a.type === "image" && a.url)
                        .map((attachment: any, imgIdx: number) => (
                          <img
                            key={`att-img-${imgIdx}`}
                            src={attachment.url}
                            alt={
                              attachment.name || `Attached Image ${imgIdx + 1}`
                            }
                            onClick={() => setFullscreenImage(attachment.url)}
                            className="max-w-[120px] max-h-[120px] md:max-w-[200px] md:max-h-[200px] object-cover rounded-lg border border-white/10 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                          />
                        ))}

                    {/* Video(s) from content (current session) */}
                    {typeof msg.content === "object" &&
                      (msg.content.videos?.length > 0 || msg.content.video) && (
                        <>
                          {(msg.content.videos && msg.content.videos.length > 0
                            ? msg.content.videos
                            : [msg.content.video].filter(Boolean)
                          ).map((vidUrl: string, vidIdx: number) => (
                            <div
                              key={vidIdx}
                              className="relative rounded-lg overflow-hidden border border-violet-500/30 bg-black/40 w-[120px] md:w-[200px] flex-shrink-0"
                            >
                              <video
                                src={vidUrl}
                                className="w-full max-h-[120px] md:max-h-[200px] object-cover rounded-lg"
                                controls
                                muted
                              />
                              <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[10px] text-violet-300 font-medium uppercase tracking-wide">
                                Video Input
                              </div>
                            </div>
                          ))}
                        </>
                      )}

                    {/* Video(s) from attachments (chat reload: no content videos) */}
                    {!(
                      typeof msg.content === "object" &&
                      (msg.content.videos?.length > 0 || msg.content.video)
                    ) &&
                      msg.attachments
                        ?.filter((a: any) => a.type === "video" && a.url)
                        .map((attachment: any, vidIdx: number) => (
                          <div
                            key={`att-vid-${vidIdx}`}
                            className="relative rounded-lg overflow-hidden border border-violet-500/30 bg-black/40 w-[120px] md:w-[200px] flex-shrink-0"
                          >
                            <video
                              src={attachment.url}
                              className="w-full max-h-[120px] md:max-h-[200px] object-cover rounded-lg"
                              controls
                              muted
                            />
                            <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[10px] text-violet-300 font-medium uppercase tracking-wide">
                              Video Input
                            </div>
                          </div>
                        ))}

                    {/* Audio(s) from content (current session) */}
                    {typeof msg.content === "object" &&
                      (msg.content.audios?.length > 0 || msg.content.audio) && (
                        <>
                          {(msg.content.audios && msg.content.audios.length > 0
                            ? msg.content.audios
                            : [msg.content.audio].filter(Boolean)
                          ).map((audUrl: string, audIdx: number) => (
                            <div
                              key={audIdx}
                              className="relative rounded-lg overflow-hidden border border-emerald-500/30 bg-black/40 w-[200px] md:w-[240px] flex-shrink-0 p-2 pt-6"
                            >
                              <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[10px] text-emerald-300 font-medium uppercase tracking-wide">
                                Audio Input
                              </div>
                              <audio src={audUrl} controls className="w-full h-9" />
                            </div>
                          ))}
                        </>
                      )}

                    {/* Audio(s) from attachments (chat reload: no content audios) */}
                    {!(
                      typeof msg.content === "object" &&
                      (msg.content.audios?.length > 0 || msg.content.audio)
                    ) &&
                      msg.attachments
                        ?.filter((a: any) => a.type === "audio" && a.url)
                        .map((attachment: any, audIdx: number) => (
                          <div
                            key={`att-aud-${audIdx}`}
                            className="relative rounded-lg overflow-hidden border border-emerald-500/30 bg-black/40 w-[200px] md:w-[240px] flex-shrink-0 p-2 pt-6"
                          >
                            <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[10px] text-emerald-300 font-medium uppercase tracking-wide">
                              Audio Input
                            </div>
                            <audio src={attachment.url} controls className="w-full h-9" />
                          </div>
                        ))}

                    {/* Files from content (current session) */}
                    {typeof msg.content === "object" && msg.content.files?.length > 0 &&
                      msg.content.files.map((file: any, fileIdx: number) => (
                        <div
                          key={`file-${fileIdx}`}
                          onClick={() => {
                            const fileUrl = file.url || file.data;
                            openFilePreview(fileUrl);
                          }}
                          className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-2 rounded-xl flex-shrink-0 cursor-pointer hover:bg-blue-500/20 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-blue-200 truncate max-w-[150px]">
                            {file.name}
                          </span>
                        </div>
                      ))}

                    {/* Files from attachments (chat reload) */}
                    {!(typeof msg.content === "object" && msg.content.files?.length > 0) &&
                      msg.attachments
                        ?.filter((a: any) => a.type === "file")
                        .map((attachment: any, fileIdx: number) => (
                          <div
                            key={`att-file-${fileIdx}`}
                            onClick={() => {
                              const fileUrl = attachment.url || attachment.data;
                              openFilePreview(fileUrl);
                            }}
                            className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-2 rounded-xl flex-shrink-0 cursor-pointer hover:bg-blue-500/20 transition-colors"
                          >
                            <FileText className="w-4 h-4 text-blue-400" />
                            <span className="text-xs text-blue-200 truncate max-w-[150px]">
                              {attachment.name || `Attached File ${fileIdx + 1}`}
                            </span>
                          </div>
                        ))}
                  </div>
                )}

                {/* Display prompt text */}
                <p className="whitespace-pre-wrap text-[0.9375rem] leading-relaxed opacity-90 bg-white/[0.05] border border-white/10 text-white rounded-2xl px-4 py-2 w-fit">
                  {typeof msg.content === "object"
                    ? msg.content.prompt
                    : msg.content}
                </p>
              </div>
            ) : (
              msg.role === "user" && (
                <p className="whitespace-pre-wrap text-[0.9375rem] leading-relaxed opacity-90 bg-white/[0.05] border border-white/10 text-white rounded-2xl px-4 py-2 w-fit">
                  {msg.content}
                </p>
              )
            )}

            {/* Assistant Content based on Type */}
            {msg.role === "assistant" && (
              <div className="w-full min-w-0 max-w-full">
                {msg.type === "text" && (
                  <div
                    className="relative min-h-[2rem] min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                    style={{ overflowWrap: "anywhere", wordBreak: "break-word" }}
                  >
                    {/* Web Sources - show above content */}
                    {msg.sources && msg.sources.length > 0 && (
                      <WebSearchSources
                        sources={msg.sources}
                        className="mb-3"
                      />
                    )}

                    {/* Show loading animation when streaming but no content yet */}
                    {isStreaming &&
                    idx === messages.length - 1 &&
                    (!msg.content || msg.content === "") ? (
                      <div className="flex items-center gap-3 py-2">
                        <div className="flex gap-1">
                          <span
                            className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                            style={{ animationDelay: "0ms" }}
                          ></span>
                          <span
                            className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                            style={{ animationDelay: "150ms" }}
                          ></span>
                          <span
                            className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                            style={{ animationDelay: "300ms" }}
                          ></span>
                        </div>
                        <span className="text-sm text-muted-foreground/80">
                          {msg.sources && msg.sources.length > 0
                            ? "Analyzing sources..."
                            : "Generating..."}
                        </span>
                      </div>
                    ) : (
                      <>
                        <TextOutputFormatter
                          content={
                            typeof msg.content === "string"
                              ? msg.content
                              : JSON.stringify(msg.content)
                          }
                        />
                        {/* Smooth blinking cursor for streaming */}
                        {isStreaming &&
                          idx === messages.length - 1 &&
                          msg.role === "assistant" && (
                            <span className="inline-block w-[3px] h-[1.2em] bg-primary animate-[pulse_1s_ease-in-out_infinite] ml-0.5 align-text-bottom rounded-[1px]" />
                          )}
                      </>
                    )}
                  </div>
                )}

                {/* Enhanced Image Output */}
                {msg.type === "image" && (() => {
                  // Multi-output: `contentUrls` holds every image (>1 only),
                  // `content` always mirrors contentUrls[0]. Every existing
                  // single-image code path below keeps using `content` — this
                  // just decides what the CURRENTLY SELECTED image is.
                  const msgUrls =
                    Array.isArray(msg.contentUrls) && msg.contentUrls.length > 1
                      ? msg.contentUrls
                      : null;
                  const selectedIdx = msgUrls
                    ? (selectedMsgImageIndex[idx] ?? 0)
                    : 0;
                  const activeContent = msgUrls
                    ? (msgUrls[selectedIdx] ?? msg.content)
                    : msg.content;

                  return (
                  <div className="space-y-2">
                    {/* Image - Clean without border */}
                    <div className="relative max-w-lg w-full">
                      <AnimatePresence mode="wait">
                        {(() => {
                          const isValidUrl =
                            activeContent &&
                            typeof activeContent === "string" &&
                            (activeContent.startsWith("http") ||
                              activeContent.startsWith("data:image"));
                          return !isValidUrl;
                        })() ? (
                          <motion.div
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full"
                          >
                            <MediaLoadingPlaceholder type="image" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="image"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                            className="relative"
                          >
                            <GeneratedImage
                              src={activeContent}
                              onOpenFullscreen={() => {
                                setFullscreenImage(activeContent);
                                setFullscreenGallery(
                                  msgUrls ? { images: msgUrls, index: selectedIdx } : null,
                                );
                              }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Multi-output thumbnail strip */}
                      {msgUrls && (
                        <div className="flex gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                          {msgUrls.map((u, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() =>
                                setSelectedMsgImageIndex((prev) => ({
                                  ...prev,
                                  [idx]: i,
                                }))
                              }
                              className={`relative w-14 h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                                i === selectedIdx
                                  ? "border-primary"
                                  : "border-white/10 opacity-80 hover:opacity-100"
                              }`}
                              title={`Image ${i + 1}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={u}
                                alt={`Thumbnail ${i + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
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
                          navigator.clipboard.writeText(activeContent);
                          toast.success("URL copied!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Regenerate */}
                      {idx > 0 && (
                        <button
                          onClick={guarded(() => {
                            const prevUserMsg = messages[idx - 1];
                            if (prevUserMsg && prevUserMsg.role === "user") {
                              const content =
                                typeof prevUserMsg.content === "object"
                                  ? prevUserMsg.content.prompt
                                  : prevUserMsg.content;
                              setPrompt(content);
                              if (
                                typeof prevUserMsg.content === "object" &&
                                prevUserMsg.content.images
                              ) {
                                setAttachedImages(prevUserMsg.content.images);
                              } else if (
                                typeof prevUserMsg.content === "object" &&
                                prevUserMsg.content.image
                              ) {
                                setAttachedImages([prevUserMsg.content.image]);
                              }
                              toast.success("Prompt loaded!");
                            }
                          })}
                          className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                          title="Regenerate"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}

                      {/* Pin */}
                      <button
                        onClick={guarded(() => handlePinImage(activeContent))}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin as input"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <DownloadButton
                        onDownload={() =>
                          handleMessageDownload({ ...msg, content: activeContent })
                        }
                      />

                      {/* Share */}
                      <button
                        onClick={async () => {
                          try {
                            await shareMediaFile(activeContent, "shared-image.jpg", "AI Generated Image", "Check out this AI generated image!");
                          } catch {
                            navigator.clipboard.writeText(activeContent);
                            toast.success("Link copied!");
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButtonGuarded
                        guard={mediaAuthGuard}
                        output={activeContent}
                        mediaType="image"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />,
                        }}
                      />

                      {/* Publish – highlighted CTA */}
                      {!hidePublish && (
                      <button
                        onClick={guarded(() => handlePublishClick(msg))}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-xs font-semibold transition-all shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 ml-1"
                        title="Publish to community"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        Publish
                      </button>
                      )}
                    </div>
                  </div>
                  );
                })()}

                {/* Enhanced Video Output */}
                {msg.type === "video" && (
                  <div className="space-y-3 w-full max-w-3xl">
                    {/* Video Container */}
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-purple-900/10 to-violet-900/10 shadow-2xl border border-purple-500/20">
                      <AnimatePresence mode="wait">
                        {!msg.content || !msg.content.startsWith("http") ? (
                          <motion.div
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                          >
                            <MediaLoadingPlaceholder type="video" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="video"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                            className="relative group"
                          >
                            <video
                              controls
                              src={msg.content}
                              className="w-full aspect-video bg-black/50 rounded-2xl"
                              controlsList="nodownload"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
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
                          toast.success("URL copied!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Pin */}
                      <button
                        onClick={() => {
                          const pinnedItem = {
                            id: Date.now().toString(),
                            type: "video",
                            content: msg.content,
                          };
                          setPinnedContexts((prev) => [...prev, pinnedItem]);
                          toast.success("Pinned!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <DownloadButton onDownload={() => handleMessageDownload(msg)} />

                      {/* Share */}
                      <button
                        onClick={async () => {
                          if (navigator.share) {
                            try {
                              await navigator.share({ title: "AI Generated Video", text: "Check out this AI generated video!", url: msg.content });
                            } catch (e: any) {
                              if (e?.name !== "AbortError") {
                                navigator.clipboard.writeText(msg.content);
                                toast.success("Link copied!");
                              }
                            }
                            return;
                          }
                          navigator.clipboard.writeText(msg.content);
                          toast.success("Link copied!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButtonGuarded
                        guard={mediaAuthGuard}
                        output={msg.content}
                        mediaType="video"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />,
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
                            onClick={() => window.open(msg.content, "_blank")}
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
                  <div className="w-full max-w-md space-y-2">
                    <AnimatePresence mode="wait">
                      {!msg.content || !msg.content.startsWith("http") ? (
                        <motion.div
                          key="placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <MediaLoadingPlaceholder type="audio" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="audio"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.8 }}
                          className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-900/10 to-teal-900/10 border border-emerald-500/20 shadow-xl p-4"
                        >
                          {/* Gradient background */}
                          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5" />

                          <audio
                            controls
                            src={msg.content}
                            className="w-full relative z-10"
                            style={{
                              filter: "hue-rotate(150deg) saturate(1.2)",
                            }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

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
                          toast.success("URL copied!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Copy URL"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Pin */}
                      <button
                        onClick={() => {
                          const pinnedItem = {
                            id: Date.now().toString(),
                            type: "audio",
                            content: msg.content,
                          };
                          setPinnedContexts((prev) => [...prev, pinnedItem]);
                          toast.success("Pinned!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Pin"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      {/* Download */}
                      <DownloadButton onDownload={() => handleMessageDownload(msg)} />

                      {/* Share */}
                      <button
                        onClick={async () => {
                          if (navigator.share) {
                            try {
                              await navigator.share({ title: "AI Generated Audio", text: "Check out this AI generated audio!", url: msg.content });
                            } catch (e: any) {
                              if (e?.name !== "AbortError") {
                                navigator.clipboard.writeText(msg.content);
                                toast.success("Link copied!");
                              }
                            }
                            return;
                          }
                          navigator.clipboard.writeText(msg.content);
                          toast.success("Link copied!");
                        }}
                        className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save */}
                      <SaveMediaButtonGuarded
                        guard={mediaAuthGuard}
                        output={msg.content}
                        mediaType="audio"
                        sourceType="model"
                        modelName={msg.modelName}
                        asDropdownItem={false}
                        className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-1.5 w-auto h-auto rounded-lg"
                        buttonProps={{
                          children: <Bookmark className="w-4 h-4" />,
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
                            onClick={() => window.open(msg.content, "_blank")}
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
          {msg.role === "assistant" &&
            msg.type === "text" &&
            !isStreaming &&
            msg.content && (
              <div className="flex items-center gap-1 mt-2">
                {/* Model Name - Subtle label */}
                {!hideActionBar && (
                <span className="text-[10px] text-muted-foreground hover:text-white/40 uppercase tracking-[0.2em] font-bold mr-3">
                  {msg.modelName || "AI Assistant"}
                </span>
                )}

                {/* Copy Button */}
                <button
                  onClick={() => {
                    const content =
                      typeof msg.content === "string"
                        ? msg.content
                        : JSON.stringify(msg.content);
                    navigator.clipboard.writeText(content);
                    toast.success("Copied!");
                  }}
                  className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all"
                  title="Copy"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {/* Pin Button */}
                {!hideActionBar && (
                <button
                  onClick={() => {
                    const content =
                      typeof msg.content === "string"
                        ? msg.content
                        : JSON.stringify(msg.content);
                    const pinnedItem = {
                      id: Date.now().toString(),
                      type: "text",
                      content: content,
                    };
                    setPinnedContexts((prev) => [...prev, pinnedItem]);
                    toast.success("Pinned!");
                  }}
                  className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all"
                  title="Pin"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                )}

                {/* Regenerate Button */}
                {!hideActionBar && idx > 0 && (
                  <button
                    onClick={guarded(() => {
                      const prevUserMsg = messages[idx - 1];
                      if (prevUserMsg && prevUserMsg.role === "user") {
                        const content =
                          typeof prevUserMsg.content === "object"
                            ? prevUserMsg.content.prompt
                            : prevUserMsg.content;
                        setPrompt(content);
                        if (
                          typeof prevUserMsg.content === "object" &&
                          prevUserMsg.content.images
                        ) {
                          setAttachedImages(prevUserMsg.content.images);
                        } else if (
                          typeof prevUserMsg.content === "object" &&
                          prevUserMsg.content.image
                        ) {
                          setAttachedImages([prevUserMsg.content.image]);
                        }
                        toast.success("Prompt loaded!");
                      }
                    })}
                    className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all"
                    title="Regenerate"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

          {/* User Message Actions - Below Content */}
          {msg.role === "user" && (
            <div className="flex items-center gap-1 mt-0.5">
              {/* Edit Button */}
              <button
                onClick={guarded(() => {
                  const content =
                    typeof msg.content === "object"
                      ? msg.content.prompt
                      : msg.content;
                  setPrompt(content);
                  if (typeof msg.content === "object" && msg.content.image) {
                    setAttachedImages([msg.content.image]);
                  } else if (
                    typeof msg.content === "object" &&
                    msg.content.images
                  ) {
                    setAttachedImages(msg.content.images);
                  }
                  toast.success("Loaded to input for editing");
                })}
                className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all"
                title="Edit prompt"
              >
                <Pencil className="w-3 h-3" />
              </button>

              {/* Copy Button */}
              <button
                onClick={() => {
                  const content =
                    typeof msg.content === "object"
                      ? msg.content.prompt
                      : msg.content;
                  navigator.clipboard.writeText(content);
                  toast.success("Copied to clipboard!");
                }}
                className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all"
                title="Copy to clipboard"
              >
                <Copy className="w-3 h-3" />
              </button>

              {/* Pin Button */}
              {!hidePinToContext && (
              <button
                onClick={guarded(() => {
                  const content =
                    typeof msg.content === "object"
                      ? msg.content.prompt
                      : msg.content;

                  // Check if this is an image pin
                  if (typeof msg.content === "object" && msg.content.image) {
                    handlePinImage(msg.content.image);
                    return;
                  }

                  // Text pinning - no validation needed
                  const pinnedItem = {
                    id: Date.now().toString(),
                    type: "text",
                    content: content,
                  };
                  setPinnedContexts((prev) => [...prev, pinnedItem]);
                  toast.success("Pinned to context");
                })}
                className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                title="Pin to context"
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Show bottom loader only for non-text generation */}
      {isGenerating && !isStreaming && activeTab !== "text" && (
        <div className="flex flex-col items-start gap-3 mt-4">
          {/* Find last user message to determine generation type */}
          {(() => {
            const lastUserMsg = [...messages]
              .reverse()
              .find((m) => m.role === "user");
            const typeHint =
              lastUserMsg &&
              typeof lastUserMsg.content === "object" &&
              lastUserMsg.content.type
                ? lastUserMsg.content.type
                : activeTab || messages[messages.length - 1]?.type || "image";

            return <MediaLoadingPlaceholder type={typeHint as any} />;
          })()}
        </div>
      )}

      <div ref={scrollToBottomRef} className="h-4" />
    </div>

    {fullscreenImage && (
      <ImageFullScreenViewer
        imageSrc={fullscreenImage}
        images={fullscreenGallery?.images}
        initialIndex={fullscreenGallery?.index ?? 0}
        autoOpen={true}
        onClose={() => {
          setFullscreenImage(null);
          setFullscreenGallery(null);
        }}
      />
    )}
  </>
  );
});
