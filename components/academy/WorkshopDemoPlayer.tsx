'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';

interface WorkshopDemoPlayerProps {
  videoUrl: string | null;
  thumbnailUrl: string;
  className?: string;
  imageSizes?: string;
}

export default function WorkshopDemoPlayer({
  videoUrl,
  thumbnailUrl,
  className = '',
  imageSizes = '(max-width: 768px) 100vw, 800px',
}: WorkshopDemoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUserInteracted, setIsUserInteracted] = useState(false);

  // Pause + mute when scrolled out of view
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          v.muted = true;
          setIsPlaying(false);
          v.pause();
        }
      },
      { threshold: 0.1 },
    );
    obs.observe(v);
    return () => obs.disconnect();
  }, [isLoaded]);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLoaded) { setIsLoaded(true); setIsUserInteracted(true); return; }
    if (document.fullscreenElement) return;
    const v = videoRef.current;
    if (!v) return;
    const rect = (e.currentTarget).getBoundingClientRect();
    if (e.clientY - rect.top > rect.height - 54) return;
    if (v.paused) { v.muted = false; setIsUserInteracted(true); v.play().catch(() => {}); }
    else v.pause();
  };

  const handlePlayBtn = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoaded) { setIsLoaded(true); setIsUserInteracted(true); return; }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.muted = false; setIsUserInteracted(true); v.play().catch(() => {}); }
    else v.pause();
  };

  return (
    <div
      className={`relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.6)] ${className}`}
    >
      {videoUrl ? (
        <div
          ref={containerRef}
          className="relative w-full h-full group cursor-pointer"
          onMouseEnter={() => setIsLoaded(true)}
          onTouchStart={() => setIsLoaded(true)}
          onClick={handleContainerClick}
        >
          {isLoaded ? (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              controlsList="nodownload"
              preload="auto"
              autoPlay
              playsInline
              muted={!isUserInteracted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-cover"
              poster={thumbnailUrl}
            />
          ) : (
            <div className="absolute inset-0">
              <Image src={thumbnailUrl} alt="Workshop preview" fill priority sizes={imageSizes} className="object-cover" />
            </div>
          )}

          {/* Play / pause overlay */}
          <div className={`absolute inset-0 flex items-center justify-center z-10 pointer-events-none transition-opacity duration-300 ${isPlaying && isLoaded ? 'opacity-0' : 'opacity-100'}`}>
            <div
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-black/40 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-2xl cursor-pointer pointer-events-auto active:scale-95 transition-transform"
              onClick={handlePlayBtn}
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 sm:w-6 sm:h-6">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 sm:ml-1">
                  <path d="M5 3l14 9-14 9V3z" />
                </svg>
              )}
            </div>
          </div>
        </div>
      ) : (
        <Image src={thumbnailUrl} alt="Workshop preview" fill priority sizes={imageSizes} className="object-cover" />
      )}
    </div>
  );
}
