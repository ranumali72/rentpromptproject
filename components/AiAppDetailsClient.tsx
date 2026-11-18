"use client";
import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, X, ChevronLeft, ChevronRight, Star } from "lucide-react";
import StarRating from "@/components/RatingStar";
import ShareButton from "@/components/ui/ShareButton";
import ScrollAnimations from "@/components/ScrollAnimations";
import { cn, calculateRating, safeExternalUrl, isVideoUrl } from "@/lib/utils";
import AiAppCommentsSection from "@/components/AiAppCommentsSection";
import LikeButton from "@/components/RappLikeButton";
import GetPrompt from "@/components/ui/GetPrompt";
import { Skeleton } from "@/components/ui/skeleton";
// import AiAppWishlistButton from "@/components/AiAppWishlistButton";
import AiAppStickyHeader from "@/components/AiAppStickyHeader";
import dynamic from "next/dynamic";
import ImageSlider from "@/components/ImageSlider";import DescriptionToggle from "@/components/DescriptionToggle";
import BuyPrompt from "@/components/ui/GetPrompt";
import FaqAccordion from "@/components/FaqAccordion";
import { aiAppFaqs } from "@/lib/faq";
import { BackButton } from "./ui/helper/backbutton";
import { useTrackView } from "@/app/hooks/use-track-view";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useAiAppAnalytics } from "@/app/hooks/use-ai-app-analytics";

// Skeleton loader component for RentForm
const RentFormSkeleton = () => (
  <div className="space-y-6 p-4 sm:p-6 min-h-[530px]">
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] min-h-[510px] items-stretch">
      {/* Input Section Skeleton */}
      <div className="animate-pulse flex flex-col gap-6 rounded-2xl border-2 border-border bg-background/40 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="h-6 w-40 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
            <div className="h-4 w-full rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
          </div>
        </div>

        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-32 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
              <div className="h-20 w-full rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
              <div className="h-3 w-48 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
            </div>
          ))}
        </div>

        <div className="pt-2">
          <div className="h-12 w-full rounded-xl border-2 border-border bg-background/40 px-2 py-1" />
        </div>
      </div>

      {/* Output Section Skeleton */}
      <div className="flex flex-col rounded-2xl border-2 border-border bg-card/40 p-4 sm:p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="h-6 w-36 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
            <div className="h-4 w-full rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
          </div>
        </div>

        <div className="mt-6 flex-1">
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border-2 border-border bg-background/40 px-6 py-12">
            <div className="h-10 w-10 rounded-full border-2 border-border bg-background/40" />
            <div className="mt-3 h-5 w-48 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
            <div className="mt-2 h-4 w-64 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const RentForm = dynamic(() => import("@/components/rent/RentForm"), {
  ssr: false,
  loading: () => <RentFormSkeleton />,
});

interface AiAppDetailsClientProps {
  rapp: any;
  user: any;
  validUrls: string[];
  likes: number;
  isInitiallyLiked: boolean;
  promptCost: number | null;
  totalPrice: number;
  reviewsContent: string;
  reviewsArray: any[];
  createdTimeLabel: string;
  initialUserRating: number;
}

const AiAppDetailsClient = ({
  rapp,
  user,
  validUrls,
  likes,
  isInitiallyLiked,
  promptCost,
  totalPrice,
  reviewsContent,
  reviewsArray,
  createdTimeLabel,
  initialUserRating,
}: AiAppDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFullImageOpen, setIsFullImageOpen] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);
  const [liked, setLiked] = useState(isInitiallyLiked);
  const [ratingInfo, setRatingInfo] = useState(() => calculateRating(rapp));

  const refreshRating = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getRappSlug/${rapp.slug}?t=${Date.now()}`
      );
      if (response.ok) {
        const json = await response.json();
        if (json) {
          setRatingInfo(calculateRating(json));
        }
      }
    } catch (err) {
      console.error("Error refreshing rating:", err);
    }
  }, [rapp.slug]);

  const [creatorDetails, setCreatorDetails] = useState<any>(null);
  const [creatorAppsData, setCreatorAppsData] = useState<any[]>([]);
  const [isLoadingCreator, setIsLoadingCreator] = useState(false);
  const [hasLoadedCreator, setHasLoadedCreator] = useState(false);
  const generateSectionRef = useRef<HTMLDivElement | null>(null);
  const creatorSectionRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { requireAuth } = useAuthGuard();
  const analytics = useAiAppAnalytics(rapp.id, rapp.name, rapp.modelType);

  // Keyboard navigation for full-image lightbox
  useEffect(() => {
    if (!isFullImageOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setSelectedImageIndex((prev) =>
          prev === 0 ? validUrls.length - 1 : prev - 1,
        );
      } else if (e.key === "ArrowRight") {
        setSelectedImageIndex((prev) =>
          prev === validUrls.length - 1 ? 0 : prev + 1,
        );
      } else if (e.key === "Escape") {
        setIsFullImageOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullImageOpen, validUrls.length]);

  // Analytics: Track Views (backend dedup via views collection)
  useTrackView({
    targetId: rapp.id,
    type: "rapps",
    enabled: true,
  });

  // Analytics: AI_APP_VIEWED on mount, AI_APP_ABANDONED on unmount
  useEffect(() => {
    analytics.trackViewed();
    return () => {
      analytics.trackAbandoned();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLikeChange = useCallback((nextLikes: number, isLike: boolean) => {
    setLikeCount(nextLikes);
    setLiked(isLike);
  }, []);

  const heroMeta = useMemo(
    () => [
      { label: "Model type", value: rapp.modelType },
      { label: "Model name", value: rapp.modelName },
      { label: "Created", value: createdTimeLabel },
      { label: "Likes", value: `${likeCount}` },
    ],
    [createdTimeLabel, likeCount, rapp.modelName, rapp.modelType],
  );

  const defaultCreatorImage =
    "https://assets.rentprompts.com/rentprompts_avatar_fixed-98dbc2dd294e.webp";
  const creator = useMemo(() => {
    if (rapp.creator && typeof rapp.creator === "object") {
      return rapp.creator as Record<string, any>;
    }
    return null;
  }, [rapp.creator]);

  const creatorImageUrl = useMemo(() => {
    if (creator) {
      const profileImage = creator.profileImage;
      if (typeof profileImage === "string" && profileImage) {
        // If it is a string, it might be an unpopulated ID. Ensure it's a valid relative or absolute URL.
        if (profileImage.startsWith("http") || profileImage.startsWith("/")) {
          return profileImage;
        }
      } else if (profileImage && typeof profileImage === "object") {
        if (profileImage.url) {
          return profileImage.url as string;
        }
        const thumb =
          profileImage.sizes?.thumbnail?.url ?? profileImage.sizes?.card?.url;
        if (thumb) {
          return thumb as string;
        }
      }
    }

    if (rapp.creatorProfile?.url) {
      return rapp.creatorProfile.url;
    }

    if (
      typeof rapp.creatorProfile === "string" &&
      (rapp.creatorProfile.startsWith("http") ||
        rapp.creatorProfile.startsWith("/"))
    ) {
      return rapp.creatorProfile;
    }

    return defaultCreatorImage;
  }, [creator, rapp.creatorProfile]);

  const creatorDisplayName =
    creator?.user_name ?? creator?.name ?? rapp.creatorName ?? "Creator";
  const creatorBioDescription =
    rapp.creatorAbout ??
    creator?.bio ??
    creator?.description ??
    creator?.about ??
    null;

  const creatorDetailsAvailable = Boolean(creatorBioDescription?.trim());

  const creatorSlug =
    creator?.user_name ?? creator?.slug ?? rapp.creatorName ?? null;
  const creatorProfilePath = creatorSlug ? `/users/${creatorSlug}` : null;

  // Free-text field: normalise to http(s) or drop it (blocks `javascript:`).
  const affiliatedUrl = safeExternalUrl(rapp.affiliated_with);

  const creatorApps = useMemo(() => {
    const rawApps = creator?.rapps ?? rapp.creatorApps ?? [];
    if (!Array.isArray(rawApps)) {
      return [] as {
        id: string;
        name: string;
        slug?: string;
        thumbnail?: string;
      }[];
    }

    const apps: {
      id: string;
      name: string;
      slug?: string;
      thumbnail?: string;
    }[] = [];

    for (const item of rawApps) {
      if (!item || typeof item === "string") continue;
      const candidate = item as Record<string, any>;
      const id =
        candidate.id ?? candidate._id ?? candidate.slug ?? candidate.name;
      const name = candidate.name ?? candidate.title ?? candidate.slug;
      const slug = candidate.slug ?? candidate.handle ?? candidate._id;
      if (!id || !name || id === rapp.id || slug === rapp.slug) continue;
      const thumbnail =
        candidate.thumbnail ??
        candidate.images?.[0]?.url ??
        candidate.images?.[0]?.image?.url ??
        null;
      apps.push({
        id: String(id),
        name: String(name),
        slug: slug ? String(slug) : undefined,
        thumbnail,
      });
      if (apps.length >= 3) break;
    }

    return apps;
  }, [creator?.rapps, rapp.creatorApps, rapp.id, rapp.slug]);

  // Lazy load creator details when section becomes visible
  useEffect(() => {
    // Guard on every identifier the fetch accepts, not creatorId alone.
    if (hasLoadedCreator) return;
    if (!rapp.creatorId && !rapp.userId && !rapp.creatorName && !rapp.user) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasLoadedCreator) {
          setIsLoadingCreator(true);
          setHasLoadedCreator(true);

          // Fetch creator details and apps in parallel
          const creatorId = rapp.creatorId || rapp.userId;
          const creatorSlug = rapp.creatorName || rapp.user;

          Promise.all([
            // Fetch creator details - using dedicated creator-profile endpoint for minimal data
            creatorId || creatorSlug
              ? fetch(
                  creatorSlug
                    ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/creator-profile/${encodeURIComponent(creatorSlug)}`
                    : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${creatorId}`,
                  // No Content-Type on these body-less GETs: it only forced a
                  // CORS preflight (extra OPTIONS round trip) per request.
                  {
                    method: "GET",
                  },
                )
                  .then((res) => (res.ok ? res.json() : null))
                  .catch(() => null)
              : Promise.resolve(null),

            // Fetch creator apps
            creatorId
              ? fetch(
                  `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-user-approved-rapps/${creatorId}`,
                  // No Content-Type on these body-less GETs: it only forced a
                  // CORS preflight (extra OPTIONS round trip) per request.
                  {
                    method: "GET",
                  },
                )
                  .then((res) => (res.ok ? res.json() : null))
                  .catch(() => null)
              : Promise.resolve(null),
          ])
            .then(([creatorData, appsData]) => {
              if (creatorData) {
                const creatorDoc = creatorData?.doc ?? creatorData;
                setCreatorDetails(creatorDoc);
              }

              if (appsData?.docs) {
                const apps = appsData.docs
                  .filter(
                    (app: any) =>
                      app && app.id !== rapp.id && app.slug !== rapp.slug,
                  )
                  .slice(0, 3)
                  .map((app: any) => ({
                    id: app.id,
                    name: app.name,
                    slug: app.slug,
                    thumbnail:
                      app.images?.[0]?.url ||
                      app.images?.[0]?.image?.url ||
                      null,
                  }));
                setCreatorAppsData(apps);
              }
            })
            .finally(() => {
              setIsLoadingCreator(false);
            });
        }
      },
      { threshold: 0.1, rootMargin: "200px" },
    );

    if (creatorSectionRef.current) {
      observer.observe(creatorSectionRef.current);
    }

    return () => {
      if (creatorSectionRef.current) {
        observer.unobserve(creatorSectionRef.current);
      }
    };
  }, [
    rapp.creatorId,
    rapp.userId,
    rapp.creatorName,
    rapp.user,
    rapp.id,
    rapp.slug,
    hasLoadedCreator,
  ]);

  const handleTryNowClick = useCallback(() => {
    const doScroll = () => {
      const generateSection = generateSectionRef.current;
      if (generateSection && typeof window !== "undefined") {
        const headerOffset = 120;
        const extraPadding = 16;
        const rect = generateSection.getBoundingClientRect();
        const elementTop = rect.top + window.scrollY;
        const elementHeight = rect.height;
        const viewportHeight = window.innerHeight;

        let targetScrollTop = elementTop - headerOffset;
        if (elementHeight + headerOffset > viewportHeight) {
          const overflowAmount = elementHeight + headerOffset - viewportHeight;
          targetScrollTop -= overflowAmount;
        }

        const elementBottomPosition = elementTop + elementHeight;
        const projectedViewportBottom = targetScrollTop + viewportHeight;
        if (elementBottomPosition + extraPadding > projectedViewportBottom) {
          const adjustment =
            elementBottomPosition + extraPadding - projectedViewportBottom;
          targetScrollTop += adjustment;
        }

        window.scrollTo({
          top: targetScrollTop >= 0 ? targetScrollTop : 0,
          behavior: "smooth",
        });
      }
    };

    if (!requireAuth("signin", doScroll)) return;
    doScroll();
  }, [requireAuth]);

  return (
    <>
      {isFullImageOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setIsFullImageOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFullImageOpen(false);
            }}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors z-[110]"
            aria-label="Close full image"
          >
            <X className="w-6 h-6" />
          </button>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] left-4 lg:left-8 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex((prev) =>
                  prev === 0 ? validUrls.length - 1 : prev - 1,
                );
              }}
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div
            className="relative w-full h-full max-w-6xl max-h-[85vh] flex items-center justify-center p-4 lg:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {isVideoUrl(validUrls[selectedImageIndex]) ? (
              <video
                key={validUrls[selectedImageIndex]}
                src={validUrls[selectedImageIndex]}
                className="h-full w-full object-contain"
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                ref={(el) => {
                  // React only sets `muted` as an initial attribute; force it so a
                  // WebM with an audio track can never make sound (no controls to unmute).
                  if (el) el.muted = true;
                }}
              />
            ) : (
              <Image
                src={validUrls[selectedImageIndex]}
                className="object-contain"
                fill
                unoptimized
                alt="Full Image"
              />
            )}
          </div>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] right-4 lg:right-8 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex((prev) =>
                  prev === validUrls.length - 1 ? 0 : prev + 1,
                );
              }}
              aria-label="Next Image"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}

      <div className="min-h-screen bg-background pt-16 md:pt-20">
        <AiAppStickyHeader
          appId={rapp.id}
          appName={rapp.name}
          appSlug={rapp.slug}
          totalPrice={totalPrice}
          previewImage={validUrls?.[0]}
          likes={likeCount}
          isInitiallyLiked={liked}
          userId={user?.id ?? null}
          onLikeChange={handleLikeChange}
          onTryNow={handleTryNowClick}
        />
        <div className="bg-card border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-8 md:py-10 lg:pl-14 lg:pr-8">
            <ScrollAnimations animation="slideUp" delay={100}>
              <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                <div className="relative w-full pb-4 lg:w-1/2">
                  <div className="mb-1.5 -mt-10 flex justify-start">
                    <BackButton
                      className="mb-0 sm:mb-2"
                      fallbackUrl="/marketplace"
                    />
                  </div>
                  <div className="overflow-hidden rounded-2xl bg-transparent">
                    <div className="h-[320px] sm:h-[420px]">
                      <ImageSlider
                        urls={validUrls}
                        selectedIndex={selectedImageIndex}
                        showBlurBackground={false}
                        unoptimized
                        onImageClick={(index) => {
                          setSelectedImageIndex(index);
                          setIsFullImageOpen(true);
                        }}
                      />
                    </div>
                  </div>
                  {validUrls.length > 1 && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {validUrls.slice(0, 6).map((url, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setSelectedImageIndex(index);
                          }}
                          className={cn(
                            "h-16 w-16 overflow-hidden rounded-none border transition hover:scale-105",
                            selectedImageIndex === index
                              ? "border-primary ring-2 ring-primary/40"
                              : "border-border",
                          )}
                        >
                          {isVideoUrl(url) ? (
                            <video
                              src={url}
                              muted
                              loop
                              playsInline
                              autoPlay
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Image
                              src={
                                typeof url === "string" &&
                                (url.startsWith("http") || url.startsWith("/"))
                                  ? url
                                  : defaultCreatorImage
                              }
                              alt={`Preview ${index + 1}`}
                              width={64}
                              height={64}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="w-full space-y-6 lg:w-1/2">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1 space-y-3">
                      {/* On mobile the title and the type/model chips used to sit
                          side by side (flex + justify-between), which squeezed the
                          title into half the width and wrapped it. Stack them so the
                          title gets the full width and the chips run underneath. */}
                      <div className="flex flex-col gap-2 sm:block">
                        {/* Not an <h1> (server component owns it). Size + letter-spacing
                            pinned to match the old h1 exactly — see globals.css. */}
                        <div className="text-3xl md:text-4xl font-bold text-foreground leading-tight [letter-spacing:calc(var(--tracking-normal)_-_0.02em)]">
                          {rapp.name}
                        </div>
                        <div className="flex flex-row flex-wrap items-center gap-2 sm:hidden">
                          <span className="rounded-full bg-accent px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-accent-foreground whitespace-nowrap sm:px-3 sm:text-xs">
                            {rapp.modelType}
                          </span>
                          <span className="rounded-full bg-secondary/60 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground whitespace-nowrap sm:px-3 sm:text-xs">
                            {rapp.modelName}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 items-center gap-3 text-sm text-muted-foreground sm:flex sm:flex-row sm:items-center sm:gap-4">
                        <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-2 sm:col-span-auto">
                          <div className="h-10 w-10 overflow-hidden rounded-full">
                            <Image
                              src={creatorImageUrl}
                              alt="Creator avatar"
                              width={40}
                              height={40}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = defaultCreatorImage;
                              }}
                            />
                          </div>
                          {/* Guarded: used to link to the literal /users/undefined. */}
                          {creatorProfilePath ? (
                            <Link
                              prefetch={true}
                              href={creatorProfilePath}
                              className="text-muted-foreground transition-colors hover:text-foreground first-letter:uppercase"
                            >
                              {rapp.creatorName ?? creatorSlug}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground first-letter:uppercase">
                              Anonymous
                            </span>
                          )}
                          <div className="flex items-center gap-1 text-green-500">
                            <Check className="h-4 w-4" />
                            <span className="text-xs uppercase tracking-wide">
                              Approved
                            </span>
                          </div>
                          {ratingInfo.rating && ratingInfo.rating > 0 && (
                            <div className="flex items-center gap-1 bg-[#1e1a2f] border border-white/10 rounded-full px-2.5 py-0.5 text-xs text-white">
                              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                              <span className="font-semibold">{ratingInfo.rating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                        <span className="col-span-2 text-left text-xs uppercase tracking-wide text-muted-foreground sm:col-span-auto sm:text-left">
                          {createdTimeLabel}
                        </span>
                      </div>
                    </div>
                    <div className="hidden w-full items-center justify-end gap-2 sm:flex sm:w-auto sm:flex-col sm:items-start">
                      <span className="rounded-full bg-accent px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-accent-foreground whitespace-nowrap sm:px-3 sm:text-xs">
                        {rapp.modelType}
                      </span>
                      <span className="rounded-full bg-secondary/60 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground whitespace-nowrap sm:px-3 sm:text-xs">
                        {rapp.modelName}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {/* Price + Try Now + Like + Share */}
                    <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-1">
                          <span className="text-3xl sm:text-4xl font-bold text-white">
                            {totalPrice === 0 ? "FREE" : totalPrice}
                          </span>
                          {totalPrice !== 0 && (
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={40}
                              height={40}
                            />
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:gap-3">
                        <LikeButton
                          productId={rapp.id}
                          userId={user?.id ?? null}
                          initialLikes={likeCount}
                          isInitiallyLiked={liked}
                          onLikeChange={handleLikeChange}
                        />
                        <ShareButton
                          title={rapp.name}
                          url={`${process.env.NEXT_PUBLIC_SERVER_URL}/ai-apps/${rapp.slug}`}
                          headerText="Share this app"
                          shareText="Check out this AI app:"
                        />
                      </div>
                    </div>

                    {/* Get Prompt Button */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <button
                        type="button"
                        onClick={handleTryNowClick}
                        className="group relative inline-flex items-center justify-center rounded-[var(--radius)] bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold shadow-lg transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-w-[120px]"
                      >
                        <span className="relative z-10">Try Now</span>
                        <span className="pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-white/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      </button>
                      <BuyPrompt rapp={rapp} user={user} id={rapp.id} />
                    </div>

                    {/* Rating */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <StarRating
                          rappId={rapp.id}
                          user={user}
                          initialRating={initialUserRating}
                          onRatingSubmit={refreshRating}
                        />
                        <span className="text-sm text-muted-foreground">
                          {user ? "Rate this app" : "Login to rate"}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      <DescriptionToggle description={rapp.description} />
                    </div>

                    {rapp.affiliated_with && (
                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span>Affiliated with:</span>
                        <p>
                          {rapp.affiliated_with.substring(0, 50)}
                          {rapp.affiliated_with.length > 50 ? "…" : ""}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </ScrollAnimations>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:pl-14 lg:pr-8">
          <ScrollAnimations animation="slideUp" delay={250}>
            <div className="space-y-6">
              <div
                ref={generateSectionRef}
                className="rounded-none border-none bg-transparent shadow-none md:rounded-3xl md:bg-card md:shadow-xl"
              >
                <RentForm
                  rapp={rapp}
                  user={user}
                  onRunStarted={analytics.trackStarted}
                  onRunCompleted={analytics.trackCompleted}
                  onFormInteraction={analytics.trackInteraction}
                />
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Need help?
                <Link href="/contact-us" className="ml-1 text-primary underline">
                  Contact Support Team
                </Link>
              </p>
            </div>
          </ScrollAnimations>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-8">
            <div className="space-y-6 lg:col-span-2 lg:space-y-8">
              <ScrollAnimations animation="slideUp" delay={300}>
                <AiAppCommentsSection
                  rappId={rapp.id}
                  user={user}
                  reviewsContent={reviewsContent}
                  reviewsArray={reviewsArray}
                />
              </ScrollAnimations>

              {/* FAQ — static, same questions for every AI app (lib/faq.ts) */}
              <FaqAccordion faqs={aiAppFaqs(rapp?.name)} />
            </div>

            <div className="space-y-6">
              <ScrollAnimations animation="slideLeft" delay={200}>
                <div className="mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg md:mx-0 md:border md:border-border/60">
                  {/* Stays h3: globals.css resizes h2 on mobile. Outline is valid. */}
                  <h3 className="text-lg font-semibold text-foreground">
                    App Details
                  </h3>
                  <dl className="mt-4 space-y-3 text-sm text-muted-foreground">
                    {heroMeta.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between"
                      >
                        <dt>{item.label}</dt>
                        <dd className="text-foreground font-medium uppercase">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                    {affiliatedUrl && (
                      <div className="flex items-center justify-between">
                        <dt>Affiliated</dt>
                        <dd>
                          <a
                            href={affiliatedUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="text-primary underline"
                          >
                            Visit
                          </a>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </ScrollAnimations>

              <ScrollAnimations animation="slideLeft" delay={300}>
                <div
                  ref={creatorSectionRef}
                  className="mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg space-y-4 md:mx-0 md:border md:border-border/60"
                >
                  {isLoadingCreator ? (
                    // Skeleton loader for creator section - matches exact layout
                    <div className="animate-pulse space-y-4">
                      {/* Creator Profile Skeleton - with border like real content */}
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 rounded-full border-2 border-border bg-muted" />
                        <div className="flex-1 space-y-2">
                          <div className="h-5 w-32 rounded bg-muted" />
                          <div className="h-4 w-40 rounded bg-muted" />
                        </div>
                      </div>

                      {/* Bio Skeleton - with proper spacing and visibility */}
                      <div className="space-y-3 text-sm">
                        <div className="h-4 w-full rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                        <div className="h-4 w-[90%] rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                        <div className="h-4 w-[80%] rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                      </div>

                      {/* Apps Section Skeleton - matches real layout */}
                      <div className="space-y-3">
                        <div className="h-4 w-64 rounded-lg border-2 border-border bg-background/40 px-2 py-1 uppercase text-sm font-semibold" />
                        <div className="space-y-2">
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 rounded-lg border-2 border-border bg-background/40 px-3 py-2"
                            >
                              <div className="h-9 w-9 rounded-md border-2 border-border bg-background/40" />
                              <div className="h-4 flex-1 rounded-lg border-2 border-border bg-background/40" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-border md:border md:border-border/60">
                          <Image
                            src={
                              creatorDetails?.profileImage?.url ||
                              creatorDetails?.profileImage?.sizes?.thumbnail
                                ?.url ||
                              creatorImageUrl ||
                              defaultCreatorImage
                            }
                            alt={`${creatorDisplayName} avatar`}
                            width={56}
                            height={56}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = defaultCreatorImage;
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-lg font-semibold text-foreground leading-tight">
                            {creatorDetails?.user_name || creatorDisplayName}
                          </h3>
                          {creatorProfilePath && (
                            <Link
                              prefetch={true}
                              href={creatorProfilePath}
                              className="text-sm text-primary transition-colors hover:text-primary/80"
                            >
                              View creator profile
                            </Link>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                        {creatorDetails?.bio || creatorBioDescription ? (
                          <p>{creatorDetails?.bio || creatorBioDescription}</p>
                        ) : (
                          <p>
                            This creator hasn't shared additional details yet.
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                          Other AI apps by{" "}
                          {creatorDetails?.user_name || creatorDisplayName}
                        </h4>
                        {creatorAppsData.length > 0 ||
                        creatorApps.length > 0 ? (
                          <ul className="space-y-2">
                            {(creatorAppsData.length > 0
                              ? creatorAppsData
                              : creatorApps
                            ).map((app) => {
                              const thumbnailSrc =
                                typeof app.thumbnail === "string" &&
                                (app.thumbnail.startsWith("http") ||
                                  app.thumbnail.startsWith("/"))
                                  ? app.thumbnail
                                  : `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

                              const content = (
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-md border border-border/80 bg-background/40">
                                    <Image
                                      src={thumbnailSrc}
                                      alt={`${app.name} thumbnail`}
                                      fill
                                      sizes="36px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <span className="truncate text-sm">
                                    {app.name.length > 25
                                      ? `${app.name.substring(0, 25)}...`
                                      : app.name}
                                  </span>
                                </div>
                              );

                              return (
                                <li key={app.id}>
                                  {app.slug ? (
                                    <Link
                                      prefetch={true}
                                      href={`/ai-apps/${app.slug}`}
                                      className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground transition hover:border-primary/60 hover:text-foreground md:border md:border-border/40"
                                    >
                                      {content}
                                    </Link>
                                  ) : (
                                    <div className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground md:border md:border-border/40">
                                      {content}
                                    </div>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            No other apps published yet.
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </ScrollAnimations>

              <ScrollAnimations animation="slideLeft" delay={350}>
                <div className="mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg space-y-2 md:mx-0 md:border md:border-border/60">
                  <h3 className="text-lg font-semibold text-foreground">
                    What you get
                  </h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Ready-to-use workflow
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Lifetime updates
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Priority support
                    </li>
                  </ul>
                </div>
              </ScrollAnimations>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AiAppDetailsClient;
