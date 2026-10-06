"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Heart, BadgeCheck, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

// ─── Like Button ──────────────────────────────────────────────────────────────
function LikeButtonInner({ userPortfolio, loginUser, onLikesChange, relation }: {
  userPortfolio: any;
  loginUser: any;
  onLikesChange: (n: number) => void;
  relation: { isFollowing: boolean; isLiked: boolean } | null;
}) {
  const [loading, setLoading] = useState(false);
  const [isLike, setIsLike] = useState(false);
  const { openModal } = useAuthModal();
  const { user: ctxUser } = useUser();
  const activeUser = ctxUser || loginUser;

  // Seeded from the shared relation-status fetch below rather than from a `likes` array
  // on the profile payload — that array is no longer shipped (see findByUserName).
  useEffect(() => {
    if (!activeUser) { setIsLike(false); return; }
    setIsLike(Boolean(relation?.isLiked));
  }, [activeUser, relation?.isLiked]);

  const handleLike = async () => {
    if (!activeUser) { openModal("signin"); return; }
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/likes-details/${userPortfolio?.id}`,
        { method: "GET", credentials: "include" }
      );
      if (!res.ok) { toast.error("Could not update like. Try again."); return; }
      const body = await res.json();
      setIsLike(body.isLikeUpdated);
      onLikesChange(body.likes);
    } catch {
      toast.error("There was a technical issue, please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      aria-label="Like profile"
      className={`p-2 rounded-full border transition-all cursor-pointer disabled:opacity-60 bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.10] ${
        isLike ? "text-red-500" : "text-slate-300 hover:text-white"
      }`}
    >
      <Heart className={`w-4 h-4 transition-all ${isLike ? "fill-red-500 text-red-500" : ""} ${loading ? "animate-pulse" : ""}`} />
    </button>
  );
}

// ─── Follow Button ────────────────────────────────────────────────────────────
function FollowButtonInner({ userPortfolio, loginUser, onFollowersChange, relation }: {
  userPortfolio: any;
  loginUser: any;
  onFollowersChange: (n: number) => void;
  relation: { isFollowing: boolean; isLiked: boolean } | null;
}) {
  const [loading, setLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const { openModal } = useAuthModal();
  const { user: ctxUser } = useUser();
  const activeUser = ctxUser || loginUser;

  useEffect(() => {
    if (!activeUser) { setIsFollowing(false); return; }
    setIsFollowing(Boolean(relation?.isFollowing));
  }, [activeUser, relation?.isFollowing]);

  const handleFollow = async () => {
    if (!activeUser) { openModal("signin"); return; }
    
    const prevIsFollowing = isFollowing;
    // Optimistic update
    setIsFollowing(!prevIsFollowing);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/follow-details/${userPortfolio?.id}`,
        { method: "GET", credentials: "include" }
      );
      if (!res.ok) throw new Error("Failed");
      const body = await res.json();
      
      setIsFollowing(body.isFollowingUpdated);
      onFollowersChange(body.Followers);
    } catch {
      setIsFollowing(prevIsFollowing);
      toast.error("There was a technical issue, please try again later.");
    }
  };

  return (
    <button
      onClick={handleFollow}
      className={`h-10 inline-flex items-center justify-center px-5 rounded-full text-sm font-semibold border transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
        isFollowing
          ? "bg-secondary text-secondary-foreground border-border hover:border-destructive/50 hover:text-destructive"
          : "bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
      }`}
    >
      {isFollowing ? "Unfollow" : "Follow"}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface ProfileInteractiveSectionProps {
  userPortfolio: any;
  loginUser: any;
  displayName: string;
  profession: string;
  isVerified: boolean;
  initialFollowers: number;
  initialFollowing: number;
  initialLikes: number;
  aiAppsCount: number;
  productsCount: number;
  skills?: string[];
  avatarNode?: React.ReactNode;
}

const ProfileInteractiveSection: React.FC<ProfileInteractiveSectionProps> = ({
  userPortfolio,
  loginUser,
  displayName,
  profession,
  isVerified,
  initialFollowers,
  initialFollowing,
  initialLikes,
  aiAppsCount,
  productsCount,
  skills = [],
  avatarNode,
}) => {
  const [followersCount, setFollowersCount] = useState(initialFollowers);
  const [likesCount, setLikesCount] = useState(initialLikes);

  // "Do I follow / have I liked this creator" — one small, never-cached request, fired
  // only for signed-in visitors. This replaces reading the creator's full followers and
  // likes arrays out of the page payload, which is what made a large creator's PUBLIC
  // profile slow for every visitor (see findByUserName on the backend).
  const { user: currentUser } = useUser();
  const viewer = currentUser || loginUser;
  const targetId = userPortfolio?.id;
  const [relation, setRelation] = useState<{ isFollowing: boolean; isLiked: boolean } | null>(null);

  useEffect(() => {
    if (!viewer?.id || !targetId) {
      setRelation(null);
      return;
    }
    let cancelled = false;
    fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/relation-status/${targetId}`,
      { credentials: "include", cache: "no-store" }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (cancelled || !body) return;
        setRelation({
          isFollowing: Boolean(body.isFollowing),
          isLiked: Boolean(body.isLiked),
        });
      })
      .catch(() => {
        // Fail soft — buttons simply start in their "not yet" state.
      });
    return () => {
      cancelled = true;
    };
  }, [viewer?.id, targetId]);

  const handleFollowersChange = useCallback((n: number) => setFollowersCount(n), []);
  const handleLikesChange = useCallback((n: number) => setLikesCount(n), []);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayName}'s Profile`,
          url: url,
        });
      } catch (err) {
        console.log("Error sharing", err);
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success("Profile URL copied to clipboard!");
    }
  };

  const stats = [
    { label: "Followers", value: followersCount, border: "border-purple-500/20 hover:border-purple-500/40" },
    { label: "Following", value: initialFollowing, border: "border-blue-500/20 hover:border-blue-500/40" },
    { label: "Likes",     value: likesCount,      border: "border-pink-500/20 hover:border-pink-500/40" },
  ];

  return (
    <div className="flex flex-col items-center md:flex-row md:items-start gap-4 md:gap-8 w-full">
      {/* ── Left: avatar, then name, then designation ── */}
      <div className="flex flex-col items-center md:items-start gap-2 shrink-0 min-w-0 max-w-full">
        {avatarNode && (
          <div className="relative">
            {avatarNode}
            {/* Like Button overlay on avatar border */}
            <div className="absolute bottom-2 -right-1 md:bottom-4 md:-right-2 z-30 bg-[#0c051a] rounded-full p-0.5">
              <LikeButtonInner
                relation={relation}
                userPortfolio={userPortfolio}
                loginUser={loginUser}
                onLikesChange={handleLikesChange}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap text-center md:text-left max-w-full">
          <h1 className="text-xl md:text-3xl font-extrabold text-white tracking-tight leading-tight max-w-full break-words">
            {displayName && displayName.length > 15 ? `${displayName.substring(0, 15)}...` : displayName}
          </h1>
          {isVerified && (
            <BadgeCheck className="w-5 h-5 text-emerald-500 fill-emerald-500/10 shrink-0" />
          )}
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/5 text-slate-300 border border-white/10 capitalize shadow-sm">
          {profession || "Creator"}
        </span>
      </div>

      {/* ── Right: stats, then share + follow, then skills ── */}
      <div className="flex-1 min-w-0 w-full flex flex-col items-center md:items-start gap-4 md:mt-20">
        {/* ── Inline Stats ── */}
        <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 text-[11px] md:text-xs text-slate-400 font-medium tracking-wide">
          {stats.map((stat, i) => (
            <React.Fragment key={stat.label}>
              <div className="flex items-center gap-1.5 hover:text-white transition-colors cursor-default">
                <strong className="text-white font-bold">{stat.value}</strong>
                <span className="uppercase tracking-wider">{stat.label}</span>
              </div>
              {i < stats.length - 1 && (
                <span className="w-1 h-1 rounded-full bg-slate-700/50 hidden sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* ── Follow / Share buttons ── */}
        <div className="flex items-center justify-center md:justify-start gap-2">
          <FollowButtonInner
            relation={relation}
            userPortfolio={userPortfolio}
            loginUser={loginUser}
            onFollowersChange={handleFollowersChange}
          />

          <button
            onClick={handleShare}
            className="h-10 w-10 inline-flex items-center justify-center shrink-0 bg-secondary/40 hover:bg-secondary border border-border text-foreground/80 hover:text-foreground rounded-full transition-all cursor-pointer"
            aria-label="Share profile"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* ── Skills ── */}
        {skills.length > 0 && (
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            {skills.map((skill, i) => (
              <span
                key={`${skill}-${i}`}
                className="bg-white/[0.03] border border-white/[0.06] text-white px-2.5 py-1.5 rounded-lg text-xs font-medium hover:border-white/[0.12] transition-colors capitalize"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileInteractiveSection;
