"use client";

import React, { useRef, useState, useEffect } from "react";

const R2 = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2;

const isSlowConnection = () => {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as any).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  const type = conn.effectiveType;
  return type === "slow-2g" || type === "2g" || type === "3g";
};

export interface ReelItem {
  id: string;
  personName: string;
  designation?: string;
  videoUrl: string;
}

// ────────────────────────────────────────────────────────────
// 🎬 ACADEMY REELS DATA — 
// ────────────────────────────────────────────────────────────
export const ACADEMY_CAROUSEL: ReelItem[] = [
  {
    id: "1",
    personName: "HARSHA SIDDHARTH",
    designation: "BE student -> AI Builder",
    videoUrl: `https://assets.rentprompts.com/WhatsApp%20Video%202026-04-30%20at%207-1025354bd7fb.mp4`,
  },
  {
    id: "2",
    personName: "AYUSHI GURJAR",
    designation: "Developer -> Tech VP ",
    videoUrl: `https://assets.rentprompts.com/WhatsApp%20Video%202026-05-05%20at%2012-a05184987fe8.mp4`,
  },
  {
    id: "3",
    personName: "DIPTI PAWAR ",
    designation: "Aspirant -> Founder",
    videoUrl: `https://assets.rentprompts.com/WhatsApp%20Video%202026-05-05%20at%2012-e96c721bb45f.mp4`,
  },
  {
    id: "4",
    personName: "AVANISH PATIDAR",
    designation: "Developer -> CTO",
    videoUrl: `https://assets.rentprompts.com/WhatsApp%20Video%202026-04-30%20at%207-bb1bed4860ba.mp4`,
  },
];

// ── Inline SVG Icons ─────────────────────────────────────────
const IconVolumeX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" stroke="none" />
    <line x1="23" y1="9" x2="17" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="17" y1="9" x2="23" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
const IconVolume = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" stroke="none" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
  </svg>
);
const IconMaximize = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

// ── Style constants ───────────────────────────────────────────
const miniBtnStyle: React.CSSProperties = {
  width: 36, height: 36, borderRadius: "50%",
  background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.3)",
  backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", padding: 0
};



// ── Single Card ───────────────────────────────────────────────
// Behavior:
//   • Card scrolls into view   → native seek-thumbnail displays instantly (metadata only)
//   • User hovers              → video starts downloading, plays from 0s unmuted
//   • User clicks              → full video plays with sound (this card is "active")
//   • Another card is clicked  → this card goes BACK to native seek-thumbnail
//   • Card scrolls out         → preview pauses (bandwidth saved)
const ReelCard = ({
  item,
  instanceId,
  isMobile,
  isUnmuted,
  onUnmute,
  isActivePlay,  // true = this card owns full-play
  onActivate,    // call when user claims full-play ownership
}: {
  item: ReelItem;
  instanceId: string;
  isMobile: boolean;
  isUnmuted: boolean;
  onUnmute: (id: string) => void;
  isActivePlay: boolean;
  onActivate: () => void;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const wasActiveRef = useRef(false);  // did this card ever enter full-play?
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [inView, setInView] = useState(false);

  const width = isMobile ? 180 : 250;
  const height = isMobile ? 320 : 445;

  // ── 1. Hover-based Sound and Playback Control ──────────────
  useEffect(() => {
    if (isActivePlay) return;
    const v = videoRef.current;
    if (!v) return;

    if (isHovered) {
      // Hover: seek to 1.5s (start of speech) and request parent to unmute this card
      try {
        v.currentTime = 1.5;
      } catch (e) {}
      onUnmute(instanceId);
    } else {
      // Unhover: if this card was the unmuted one, request mute
      if (isUnmuted) {
        onUnmute("");
      }
    }
  }, [isHovered, isActivePlay, instanceId, onUnmute, isUnmuted]);

  // ── 2. Strict Mute and Playback Sync with isUnmuted and isActivePlay ─
  useEffect(() => {
    if (!inView) return;
    const v = videoRef.current;
    if (!v) return;

    if (isUnmuted) {
      v.muted = false;
      v.play().catch(() => {});
      if (isActivePlay) {
        setIsPlaying(true);
      }
    } else {
      v.muted = true;
      if (isActivePlay) {
        // If it was the active playing video but loses unmuted focus, pause it!
        v.pause();
        setIsPlaying(false);
      } else {
        // Keep looping silently in background once loaded and in view
        v.play().catch(() => {});
      }
    }
  }, [isUnmuted, isActivePlay, inView]);

  // ── 3. isActivePlay → false: go back to silent loop ─────────
  useEffect(() => {
    if (isActivePlay) {
      wasActiveRef.current = true;
      return;
    }
    if (!wasActiveRef.current) return;  // never was active
    const v = videoRef.current;
    if (!v) return;
    wasActiveRef.current = false;
    setIsPlaying(false);
    
    // Resume silent looping
    v.muted = true;
    try {
      v.currentTime = 1.5;
    } catch (e) {}
    v.play().catch(() => {});
  }, [isActivePlay]);

  // ── 4. Card click: claim ownership OR pause/play ────────────
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (document.fullscreenElement === v || (document as any).webkitFullscreenElement === v) return;

    if (!isActivePlay) {
      // Claim full-play
      onActivate();
      onUnmute(instanceId);
      return;
    }

    // Already active: toggle pause/play
    if (v.paused) {
      onUnmute(instanceId);
      v.play().catch(() => { });
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  // ── 5. Mute button ─────────────────────────────────────────
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isUnmuted) onUnmute(instanceId);
    else onUnmute("");
  };

  // ── 6. Fullscreen ──────────────────────────────────────────
  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (!isActivePlay) {
      onActivate();
      onUnmute(instanceId);
    }
    if (v.requestFullscreen) v.requestFullscreen();
    else if ((v as any).webkitRequestFullscreen) (v as any).webkitRequestFullscreen();
    else if ((v as any).webkitEnterFullscreen) (v as any).webkitEnterFullscreen();
    onUnmute(instanceId);
  };

  // ── 7. Fullscreen change ────────────────────────────────────
  useEffect(() => {
    const onFS = () => {
      const v = videoRef.current;
      const isFS = document.fullscreenElement === v || (document as any).webkitFullscreenElement === v;
      setIsFullscreen(isFS);
      if (isFS) onUnmute(instanceId);
    };
    document.addEventListener("fullscreenchange", onFS);
    document.addEventListener("webkitfullscreenchange", onFS);
    return () => {
      document.removeEventListener("fullscreenchange", onFS);
      document.removeEventListener("webkitfullscreenchange", onFS);
    };
  }, [onUnmute, instanceId]);

  // ── 8. Pre-warming Intersection Observer for lazy-loading and resource saving ─
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        const v = videoRef.current;
        if (v) {
          v.muted = !isUnmuted;
          v.play().catch(() => {});
        }
      } else {
        const v = videoRef.current;
        if (v) {
          v.pause();
        }
      }
    }, {
      rootMargin: "300px", // Warm up 300px before appearing
      threshold: 0.01
    });
    obs.observe(card);
    return () => obs.disconnect();
  }, [isUnmuted]);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      style={{
        position: "relative", flexShrink: 0, borderRadius: "20px",
        overflow: "hidden", width, height,
        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: isHovered ? "translateY(-10px) scale(1.02)" : "scale(1)",
        boxShadow: isHovered ? "0 25px 50px rgba(0,0,0,0.5)" : "none",
        background: "#18181b", marginRight: isMobile ? 16 : 28, cursor: "pointer"
      }}
    >
      {inView ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          playsInline
          autoPlay
          muted
          loop
          preload="auto"
          controlsList="nodownload"
          onLoadedMetadata={(e) => {
            try {
              e.currentTarget.currentTime = 1.5;
            } catch (err) {}
          }}
          onPlay={() => { if (isActivePlay) setIsPlaying(true); }}
          onPause={() => { if (isActivePlay) setIsPlaying(false); }}
          onWaiting={() => setIsBuffering(true)}
          onCanPlay={() => setIsBuffering(false)}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            objectFit: isFullscreen ? "contain" : "cover",
            background: isFullscreen ? "black" : "transparent",
            opacity: 1, transition: "opacity 0.5s"
          }}
        />
      ) : (
        /* Premium tech gradient initial placeholder during offscreen to save bandwidth */
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(135deg, #18181b 0%, #09090b 100%)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: "24px", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "20px"
        }}>
          <div style={{
            width: isMobile ? 56 : 72, height: isMobile ? 56 : 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: isMobile ? 20 : 26, fontWeight: 800,
            boxShadow: "0 12px 24px rgba(124, 58, 237, 0.25)",
            marginBottom: 16
          }}>
            {item.personName.split(" ").map(n => n[0]).join("")}
          </div>
          {/* Pulsing loading bar */}
          <div style={{
            width: 32, height: 3, borderRadius: 1.5,
            background: "rgba(255,255,255,0.1)",
            overflow: "hidden", position: "relative"
          }}>
            <div style={{
              position: "absolute", left: 0, top: 0, bottom: 0, width: "50%",
              background: "rgba(255,255,255,0.4)", borderRadius: 1.5,
              animation: "reel-spin 1.5s infinite linear"
            }} />
          </div>
        </div>
      )}

      {/* Dark gradient overlay */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)",
        pointerEvents: "none"
      }} />

      {/* Buffering spinner */}
      {isBuffering && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 25,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            border: "3px solid rgba(255,255,255,0.15)",
            borderTopColor: "rgba(255,255,255,0.8)",
            animation: "reel-spin 0.7s linear infinite"
          }} />
        </div>
      )}

      {/* Top controls: mute + fullscreen (on hover) */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 10,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "16px", opacity: isHovered ? 1 : 0, transition: "opacity 0.3s"
      }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          {isActivePlay && (
            <button onClick={toggleMute} style={miniBtnStyle}>
              {!isUnmuted ? <IconVolumeX /> : <IconVolume />}
            </button>
          )}
          <button onClick={toggleFullscreen} style={miniBtnStyle}>
            <IconMaximize />
          </button>
        </div>
        <div />
      </div>

      {/* Center play button */}
      {isActivePlay && (
        <div
          onClick={handleClick}
          style={{
            position: "absolute", top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            opacity: (isPlaying && !isHovered) ? 0 : 1,
            transition: "opacity 0.3s ease",
            zIndex: 20,
            pointerEvents: isPlaying && !isHovered ? "none" : "auto"
          }}
        >
          <div style={{
            width: isMobile ? 64 : 80, height: isMobile ? 64 : 80, borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 30px rgba(0,0,0,0.3)",
            transition: "background 0.3s"
          }}>
            <div style={{ marginLeft: isPlaying ? 0 : 5 }}>
              {isPlaying ? (
                <svg width={isMobile ? 28 : 36} height={isMobile ? 28 : 36} viewBox="0 0 24 24" fill="white">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg width={isMobile ? 28 : 36} height={isMobile ? 28 : 36} viewBox="0 0 24 24" fill="white">
                  <path d="M5 3l14 9-14 9V3z" />
                </svg>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Name + Designation */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px", zIndex: 5 }}>
        <p style={{ color: "#fff", fontSize: isMobile ? 14 : 17, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", margin: 0 }}>
          {item.personName}
        </p>
        {item.designation && (
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: isMobile ? 11 : 13, marginTop: 4 }}>
            {item.designation}
          </p>
        )}
      </div>
    </div>
  );
};

// ── Main Carousel ─────────────────────────────────────────────
interface VideoReelCarouselProps {
  reels: ReelItem[];
  badge?: string;
  title?: React.ReactNode;
  subtitle?: string;
}

const VideoReelCarousel = ({
  reels,
  badge = "Real learners. Real results.",
  title,
  subtitle = "They didn't just learn AI — they used it to start earning.",
}: VideoReelCarouselProps) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [unmutedReelId, setUnmutedReelId] = useState("");
  // Only ONE card can be in full-play at a time; others stay in muted preview loop
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!reels?.length) return null;

  // Scroll only when there are multiple reels to scroll through
  const useScroll = (isMobile && reels.length > 1) || reels.length > 4;
  // Duplicate for seamless looping only when there are enough cards (≥ 3)
  const loopReels = useScroll && reels.length >= 3 ? [...reels, ...reels] : reels;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!useScroll) return;
    let animationFrameId: number;
    let accumulator = 0;

    const scrollStep = () => {
      if (!isPaused && scrollRef.current) {
        // Accumulate sub-pixels to ensure smooth integer scrolling
        accumulator += 0.5;
        if (accumulator >= 1) {
          scrollRef.current.scrollLeft += 1;
          accumulator -= 1;
        }

        // Loop back to start if hit the end
        if (scrollRef.current.scrollLeft >= (scrollRef.current.scrollWidth - scrollRef.current.clientWidth - 1)) {
          scrollRef.current.scrollLeft = 0;
        }
      }
      animationFrameId = requestAnimationFrame(scrollStep);
    };

    animationFrameId = requestAnimationFrame(scrollStep);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, useScroll]);

  const renderCard = (reel: ReelItem, idx: number, forceMobile = false) => {
    const instanceId = `${reel.id}-${idx}`;
    return (
      <ReelCard
        key={instanceId}
        item={reel}
        instanceId={instanceId}
        isMobile={forceMobile || isMobile}
        isUnmuted={unmutedReelId === instanceId}
        onUnmute={setUnmutedReelId}
        isActivePlay={activeId === instanceId}
        onActivate={() => setActiveId(instanceId)}
      />
    );
  };

  const handleInteractionStart = () => {
    setIsPaused(true);
    setIsInteracting(true);
  };

  const handleInteractionEnd = () => {
    setIsPaused(false);
    setIsInteracting(false);
  };

  return (
    <section
      onMouseEnter={handleInteractionStart}
      onMouseLeave={handleInteractionEnd}
      onTouchStart={handleInteractionStart}
      onTouchEnd={handleInteractionEnd}
      className="max-w-[1400px] mx-auto px-4 sm:px-6"
    >
      <div className="relative py-8 sm:py-12 md:py-16 overflow-hidden">
        <div style={{ marginBottom: isMobile ? 32 : 56 }}>
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            {badge}
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            People Who Actually Built
          </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">{subtitle}</p>
        </div>

        {useScroll ? (
          // Scrollable list: mobile + tablet (also desktop if > 4 videos)
          <div
            ref={scrollRef}
            className={`flex flex-nowrap overflow-x-auto gap-4 sm:gap-6 pb-6 pt-2 no-scrollbar ${isInteracting ? 'snap-x snap-mandatory' : ''}`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
          >
            {loopReels.map((reel, idx) => (
              <div key={idx} className={`${isInteracting ? 'snap-start' : ''} shrink-0`}>
                {renderCard(reel, idx, isMobile)}
              </div>
            ))}
          </div>
        ) : (
          // Static 4-card grid: large desktop only
          <div className="flex flex-nowrap justify-center">
            {reels.slice(0, 4).map((reel, idx) => renderCard(reel, idx, false))}
          </div>
        )}

        <style jsx>{`
          @keyframes reel-spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </section>
  );
};

export default VideoReelCarousel;
