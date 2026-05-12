"use client";

import React, { useRef, useState, useEffect } from "react";

const R2 = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2;

export interface ReelItem {
  id: string;
  personName: string;
  designation?: string;
  videoUrl: string;
  thumbnailUrl?: string;
}

// ────────────────────────────────────────────────────────────
// 🎬 ACADEMY REELS DATA — Sirf yahan edit karo
//
// Nayi video add karna ho:
//   1. Payload Media mein video upload karo
//   2. Filename neeche paste karo
//   3. Dono pages (ai-academy + workshop) automatic update ho jayenge!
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
  //   {
  //   id: "5",
  //   personName: "ANSHIKA MATHUR",
  //   designation: "Designation 5",
  //   videoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/downloaded-video (3)-78d5ef842b89.mp4`,
  // },
  // {
  //   id: "6",
  //   personName: "PRIYA PATIDAR",
  //   designation: "Designation 6",
  //   videoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Demo_Video_Tutorial-dfedb4f07f0b.webm`,
  // },
  // {
  //   id: "7",
  //   personName: "TISHA JOSHI",
  //   designation: "Designation 7",
  //   videoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/8120416-hd_1080_1920_25fps-506cab3088ab.mp4`,
  // },
  // {
  //   id: "8",
  //   personName: "GARIMA GOSWAMI",
  //   designation: "Designation 8",
  //   videoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Sample Video-eb084412966d-2f37676cca9a-0583c16ff9e8.mp4`,
  // },
];

// ── Inline SVG Icons ─────────────────────────────────────────
const IconPlay = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="white" stroke="none">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);
const IconPause = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="white" stroke="none">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);
const IconVolumeX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" stroke="none" />
    <line x1="23" y1="9" x2="17" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
    <line x1="17" y1="9" x2="23" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);
const IconVolume = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" stroke="none" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
  </svg>
);
const IconMaximize = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

// ── Single Card Component ─────────────────────────────────────
const ReelCard = ({ 
  item,
  instanceId,
  isMobile, 
  isUnmuted, 
  onUnmute 
}: { 
  item: ReelItem;
  instanceId: string;
  isMobile: boolean;
  isUnmuted: boolean;
  onUnmute: (id: string) => void;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const width = isMobile ? 180 : 250;
  const height = isMobile ? 320 : 445;

  // Sync muted state with parent
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isUnmuted;
    }
  }, [isUnmuted]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();

    // If in fullscreen, let native controls handle it
    if (document.fullscreenElement === videoRef.current ||
        (document as any).webkitFullscreenElement === videoRef.current) return;

    const v = videoRef.current;
    if (!v) return;

    if (v.paused) {
      // Video is paused → play and unmute
      v.play().catch(() => {});
      setIsPlaying(true);
      onUnmute(instanceId);
    } else if (v.muted) {
      // Video is playing muted (autoplay state) → just unmute, don't pause
      onUnmute(instanceId);
    } else {
      // Video is playing and unmuted → pause
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (!isUnmuted) {
      onUnmute(instanceId);
    } else {
      onUnmute(""); // Mute all
    }
  };

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (v) {
      if (v.requestFullscreen) v.requestFullscreen();
      else if ((v as any).webkitRequestFullscreen) (v as any).webkitRequestFullscreen();
      else if ((v as any).webkitEnterFullscreen) (v as any).webkitEnterFullscreen(); // iOS
      
      // Auto unmute and notify parent when going fullscreen
      onUnmute(instanceId);
    }
  };

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFS = () => {
      const v = videoRef.current;
      const isFS = document.fullscreenElement === v || (document as any).webkitFullscreenElement === v;
      setIsFullscreen(isFS);
      if (isFS) {
        onUnmute(instanceId);
      }
    };
    document.addEventListener("fullscreenchange", handleFS);
    document.addEventListener("webkitfullscreenchange", handleFS);
    return () => {
      document.removeEventListener("fullscreenchange", handleFS);
      document.removeEventListener("webkitfullscreenchange", handleFS);
    };
  }, [onUnmute, instanceId]);

  // Auto-mute when scrolling away
  useEffect(() => {
    const card = videoRef.current?.parentElement;
    if (!card) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && isUnmuted) {
          onUnmute(""); // Mute this and all others
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [isUnmuted, onUnmute, instanceId]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={togglePlay} // Clicking the card toggles play and unmutes
      style={{
        position: "relative",
        flexShrink: 0,
        borderRadius: "20px",
        overflow: "hidden",
        width: width,
        height: height,
        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: isHovered ? "translateY(-10px) scale(1.02)" : "scale(1)",
        boxShadow: isHovered ? "0 25px 50px rgba(0,0,0,0.5)" : "none",
        background: "#18181b",
        marginRight: isMobile ? 16 : 28,
        cursor: "pointer"
      }}
    >
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={item.thumbnailUrl}
        loop autoPlay muted playsInline preload="metadata"
        controlsList="nodownload"
        style={{ 
          position: "absolute", 
          inset: 0, 
          width: "100%", 
          height: "100%", 
          // Normal mode: cover. Fullscreen: contain (to avoid cutting)
          objectFit: isFullscreen ? "contain" : "cover",
          background: isFullscreen ? "black" : "transparent"
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)", zIndex: 1 }} />

      {/* Controls visible on hover */}
      <div style={{ 
        position: "absolute", inset: 0, zIndex: 10,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "16px", opacity: isHovered ? 1 : 0, transition: "opacity 0.3s"
      }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={toggleMute} style={miniBtnStyle}>
            {!isUnmuted ? <IconVolumeX /> : <IconVolume />}
          </button>
          <button onClick={toggleFullscreen} style={miniBtnStyle}>
            <IconMaximize />
          </button>
        </div>

        {/* Large Center Play Button (YouTube Style) */}
        <div 
          onClick={togglePlay}
          style={{ 
            position: "absolute", 
            top: "50%", 
            left: "50%", 
            transform: "translate(-50%, -50%)",
            opacity: isPlaying ? 0 : 1,
            transition: "opacity 0.3s ease, transform 0.3s ease",
            scale: isPlaying ? "0.8" : "1",
            zIndex: 20
          }}
        >
          <div style={{
            width: isMobile ? 64 : 80,
            height: isMobile ? 64 : 80,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 30px rgba(0,0,0,0.2)"
          }}>
            <div style={{ marginLeft: 5 }}>
              <svg width={isMobile ? 32 : 40} height={isMobile ? 32 : 40} viewBox="0 0 24 24" fill="white">
                <path d="M5 3l14 9-14 9V3z" />
              </svg>
            </div>
          </div>
        </div>

        <div />
      </div>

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

const miniBtnStyle: React.CSSProperties = {
  width: 36, height: 36, borderRadius: "50%",
  background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.3)",
  backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", padding: 0
};

const playBtnStyle: React.CSSProperties = {
  width: 56, height: 56, borderRadius: "50%", background: "rgba(255,255,255,0.2)",
  backdropFilter: "blur(10px)", border: "1.5px solid rgba(255,255,255,0.4)",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer"
};

// ── Main Carousel Component ────────────────────────────────────
interface VideoReelCarouselProps {
  reels: ReelItem[];
  badge?: string;
  title?: React.ReactNode;
  subtitle?: string;
}

const VideoReelCarousel = ({ 
  reels, 
  badge = "Real students. Real results.", 
  title, 
  subtitle = "They didn’t just learn AI — they used it to start earning." 
}: VideoReelCarouselProps) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [unmutedReelId, setUnmutedReelId] = useState<string>("");

  useEffect(() => {
    // <= 1366px = mobile/tablet (includes iPad Pro at 1024px) → always marquee
    const check = () => setIsMobile(window.innerWidth <= 1366);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!reels?.length) return null;

  const MARQUEE_THRESHOLD = 4; // Desktop: marquee only if MORE than 4 videos
  // Mobile/iPad: always marquee. Desktop: only if > 4 videos
  const useMarquee = isMobile || reels.length > MARQUEE_THRESHOLD;

  // Double the reels only for marquee (seamless loop)
  const displayReels = useMarquee ? [...reels, ...reels] : reels;



  return (
    <section 
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="max-w-[1400px] mx-auto px-4 sm:px-6"
      // style={{ width: "100%", padding: isMobile ? "48px 0" : "80px 0", background: "#09090b", overflow: "hidden" }}
    >
      <div className="relative py-8 sm:py-12 md:py-16 overflow-hidden">
        <div style={{ marginBottom: isMobile ? 32 : 56 }}>
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">{badge}</p>
             <h2 className="heading-2 mb-2 text-secondary-foreground">
       People Who Actually Built
      </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">{subtitle}</p>
        </div>
     

      {useMarquee ? (
        // ── Marquee Slider (6+ videos) ──────────────────────────
        <div style={{ width: "100%", overflow: "hidden" }}>
          <div 
            style={{ 
              display: "flex", 
              width: "max-content",
              animation: `marquee 40s linear infinite`,
              animationPlayState: isPaused ? "paused" : "running"
            }}
          >
            {displayReels.map((reel, idx) => {
              const instanceId = `${reel.id}-${idx}`;
              return (
                <ReelCard 
                  key={instanceId}
                  item={reel}
                  instanceId={instanceId}
                  isMobile={isMobile}
                  isUnmuted={unmutedReelId === instanceId}
                  onUnmute={setUnmutedReelId}
                />
              );
            })}
          </div>
        </div>
      ) : (
        // ── Static Centered Layout (5 or fewer videos) ──────────
        <div style={{ 
          maxWidth: 1400, 
          margin: "0 auto", 
          padding: isMobile ? "0 16px" : "0 32px",
          display: "flex", 
          gap: isMobile ? 16 : 28, 
          justifyContent: "center",
          flexWrap: isMobile ? "nowrap" : "wrap",
          overflowX: isMobile ? "auto" : "visible",
          scrollbarWidth: "none",
        }}>
          {reels.map((reel, idx) => {
            const instanceId = `${reel.id}-${idx}`;
            return (
              <ReelCard 
                key={instanceId}
                item={reel}
                instanceId={instanceId}
                isMobile={isMobile}
                isUnmuted={unmutedReelId === instanceId}
                onUnmute={setUnmutedReelId}
              />
            );
          })}
        </div>
      )}

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
       </div>
    </section>
  );
};

export default VideoReelCarousel;
