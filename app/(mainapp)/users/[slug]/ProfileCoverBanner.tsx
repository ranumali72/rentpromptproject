"use client";

import { useEffect, useRef, useState } from "react";

// Same clip as the landing page's "Create. Earn. Explore." banner (SignupDiscountBanner).
const DEFAULT_COVER_VIDEO =
  "https://assets.rentprompts.com/create_a_small_intraction_20260925194817_gwr_video_mvp-a4d32d69681f.mp4";

interface ProfileCoverBannerProps {
  coverImage: string | null;
}

const ProfileCoverBanner = ({ coverImage }: ProfileCoverBannerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // The video is server-rendered, so loadeddata can fire before hydration.
    if (video.readyState >= 2) setIsVideoReady(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  }, []);

  if (coverImage) {
    return (
      <div
        className="relative w-full h-[230px] md:h-[270px] rounded-3xl overflow-hidden shadow-lg bg-slate-900 bg-no-repeat bg-cover"
        style={{
          backgroundImage: `url(${encodeURI(coverImage)})`,
          backgroundPosition: "center calc(70% - 2px)",
        }}
      >
        {/* Subtle dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/20" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[230px] md:h-[270px] rounded-3xl overflow-hidden shadow-lg bg-[#0c051a]">
      {/* Gradient placeholder — visible while the video loads, and the whole
          banner if it never does. */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e0b4b] via-[#3b1580] to-[#7c1d6f]" />
      <div className="pointer-events-none absolute -left-20 -top-28 h-80 w-80 rounded-full bg-violet-500/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-fuchsia-500/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />

      {/* Stays opacity-0 until it has a frame: an unloaded <video> paints
          opaque black, which would hide the gradient behind it. */}
      <video
        ref={videoRef}
        src={DEFAULT_COVER_VIDEO}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        onLoadedData={() => setIsVideoReady(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          isVideoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Tint the video toward the brand gradient and darken the bottom edge
          where the avatar overlaps. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-900/40 via-transparent to-fuchsia-900/40 mix-blend-multiply" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c051a]/80 via-[#0c051a]/10 to-transparent" />
    </div>
  );
};

export default ProfileCoverBanner;
