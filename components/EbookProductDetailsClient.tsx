"use client";
// Ebook-only PDP — other categories use the untouched shared template (see isEbook in product/[slug]/page.tsx).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Star, X, Download, FileText, BookOpen, PenTool, FolderOpen, Calendar, Link2, Package, ShieldCheck } from "lucide-react";
import { CheckCircleIcon } from "@heroicons/react/outline";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";

import { calculateRating, safeExternalUrl } from "@/lib/utils";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import {
  formatGuestPrice,
  guestCurrencyForCountry,
  GuestCurrency,
} from "@/lib/utils/guestCurrency";
import { useTrackView } from "@/app/hooks/use-track-view";
import { metaViewContent } from "@/lib/analytics";
import StickyHeader from "./StickyHeader";
import ScrollAnimations from "./ScrollAnimations";
import { BackButton } from "./ui/helper/backbutton";
import type { Product, User } from "@/server/payload-types";
import ImageSlider from "@/components/ImageSlider";
import ProductLikeButton from "@/components/ProductLikeButton";
import StarRating from "@/components/RatingStar";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import MobileStickyCtaBar, { CtaPriceLabel, effectiveProductPrice } from "@/components/MobileStickyCta";
import DescriptionToggle from "./DescriptionToggle";

// Below-the-fold / interaction-triggered — no first-paint benefit from SSR.
const ProductShareButton = dynamic(() => import("./ProductShareButton"), { ssr: false });
const ProductCommentsSection = dynamic(() => import("./ProductCommentsSection"), { ssr: false });
const FAQSection = dynamic(() => import("./FAQSection"), { ssr: false });

// The generated Product type predates these fields — cast locally instead of hand-editing it.
type EbookExtras = {
  tagline?: string | null;
  pageCount?: number | null;
  verificationBadge?: string | null;
  whatsInside?: ({ item?: string | null; id?: string | null } | null)[] | null;
  qualifiers?: {
    forYou?: ({ text?: string | null; id?: string | null } | null)[] | null;
  } | null;
  preview_file?: { url?: string | null } | null;
};

type RelatedProduct = {
  id: string;
  name?: string;
  slug?: string;
  price?: number;
  discountedPrice?: number;
  rating?: number;
  user_name?: string;
  images?: { url?: string; sizes?: { thumbnail?: string; card?: string } }[];
};

const EBOOK_FAQS = [
  {
    question: "What format will I get?",
    answer:
      "Downloadable PDF, EPUB, or ZIP file — available instantly once your purchase is confirmed.",
  },
  {
    question: "How do I access my purchase?",
    answer:
      "Once your purchase is confirmed, the file becomes available from your account — no separate download link needed.",
  },
  {
    question: "Can I use it on multiple devices?",
    answer: "Yes — download the file to any device you use. There's no device limit.",
  },
  {
    question: "Is checkout secure?",
    answer: "Yes, all purchases go through a secure checkout flow.",
  },
  {
    // Must match /refundpolicy: no unconditional refund promise.
    question: "What if something's wrong with my purchase?",
    answer:
      "Contact support and we'll help sort it out. Refunds are handled under the RentPrompts Refund Policy — where a purchase is eligible, support will arrange it.",
  },
];

// Module-level so it keeps a stable identity — an inline definition here would remount on every re-render.
const CoinIcon = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="Coin"
    width={size}
    height={size}
    className={className}
  />
);

function EbookPriceBlock({
  product,
  isGuest,
  guestCurrency,
  align = "left",
  compact = false,
}: {
  product: Product;
  isGuest: boolean;
  guestCurrency: GuestCurrency;
  align?: "left" | "center" | "right";
  /** Slim sizing for the sticky bottom bar, vs. the large hero/CTA display. */
  compact?: boolean;
}) {
  const hasDiscount =
    typeof product?.discountedPrice === "number" &&
    product.discountedPrice >= 0 &&
    product.discountedPrice < (product.price || 0);
  const coinSize = compact ? 16 : 32;

  if (hasDiscount) {
    const discountPercentage = Math.round(
      (((product.price as number) - (product.discountedPrice as number)) / (product.price as number)) * 100
    );

    return (
      <div className={`flex flex-col ${align === "center" ? "items-center" : align === "right" ? "items-end" : "items-start"} ${compact ? "gap-0.5" : "gap-1.5"}`}>
        {discountPercentage > 0 && (
          <span className={`rounded-full bg-status-success/15 text-status-success font-bold uppercase tracking-wider ${compact ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-1 text-xs"}`}>
            {discountPercentage}% off
          </span>
        )}
        <div className="flex items-end gap-2">
          <span className={`text-muted-foreground font-semibold line-through opacity-80 ${compact ? "text-xs mb-0.5" : "text-base sm:text-lg mb-1.5"}`}>
            {isGuest
              ? formatGuestPrice(product.price as number, guestCurrency)
              : Number(product.price).toLocaleString()}
          </span>
          <span className={`flex items-center gap-1.5 font-bold text-foreground leading-none ${compact ? "text-lg sm:text-xl" : "text-4xl sm:text-5xl"}`}>
            {product.discountedPrice === 0
              ? "FREE"
              : isGuest
              ? formatGuestPrice(product.discountedPrice as number, guestCurrency)
              : Number(product.discountedPrice).toLocaleString()}
            {Number(product.discountedPrice) > 0 && !isGuest && <CoinIcon size={coinSize} />}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className={`font-bold text-foreground leading-none ${compact ? "text-lg sm:text-xl" : "text-4xl sm:text-5xl"}`}>
        {Number(product?.price ?? 0) === 0
          ? "FREE"
          : isGuest
          ? formatGuestPrice(product.price as number, guestCurrency)
          : Number(product.price).toLocaleString()}
      </span>
      {Number(product?.price ?? 0) > 0 && !isGuest && <CoinIcon size={coinSize} className="mt-0.5" />}
    </div>
  );
}

// Module-level (avoids remounting the Swiper on unrelated re-renders); frame ratio is measured once from the first cover image and held fixed across slides.
function EbookCoverImage({
  validUrls,
  selectedIndex,
  onImageClick,
  onActiveIndexChange,
  className = "",
}: {
  validUrls: string[];
  selectedIndex: number;
  onImageClick: (index: number) => void;
  // Syncs the active thumbnail when the slider changes slide on its own (swipe/chevrons).
  onActiveIndexChange?: (index: number) => void;
  className?: string;
}) {
  const [ratio, setRatio] = useState(3 / 4);
  const firstUrl = validUrls[0];

  useEffect(() => {
    if (!firstUrl) return;
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (cancelled || !img.naturalWidth || !img.naturalHeight) return;
      // Clamped so one unusually extreme upload can't blow out the hero layout.
      const measured = Math.min(Math.max(img.naturalWidth / img.naturalHeight, 0.55), 1.6);
      setRatio(measured);
    };
    img.src = firstUrl;
    return () => {
      cancelled = true;
    };
  }, [firstUrl]);

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <ImageSlider
        urls={validUrls}
        selectedIndex={selectedIndex}
        onImageClick={onImageClick}
        onSlideChange={onActiveIndexChange}
        objectFit="contain"
        rounded={false}
      />
    </div>
  );
}

function TrustBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-card rounded-lg border border-border p-5 space-y-4 ${className}`}>
      <div>
        <h4 className="flex items-center gap-2 font-semibold text-foreground text-sm mb-1.5">
          <Package className="w-4 h-4 text-white" /> Delivery: Instant Download
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Your files will be available to download from your account immediately after payment is confirmed.
        </p>
      </div>
      <div className="h-px w-full bg-border" />
      <div>
        <h4 className="flex items-center gap-2 font-semibold text-foreground text-sm mb-1.5">
          <ShieldCheck className="w-4 h-4 text-white" /> Purchase Protection
        </h4>
        {/* Must match /refundpolicy: support always, refund only if eligible. */}
        <p className="text-xs text-muted-foreground leading-relaxed">
          Shop confidently. If anything&apos;s wrong with your purchase, our support
          team will help sort it out.
        </p>
      </div>
    </div>
  );
}

// Pure presentational — fetch happens once in the parent (see relatedItems state below).
function EbookRelatedList({
  items,
  loaded,
  isGuest,
  guestCurrency,
}: {
  items: RelatedProduct[];
  loaded: boolean;
  isGuest: boolean;
  guestCurrency: GuestCurrency;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, items, loaded]);

  // Scrolls by ~80% of the visible width so the previous last card stays in view as an anchor.
  const scrollByPage = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (loaded && items.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4 sm:mb-5">
        <h3 className="text-lg sm:text-xl font-semibold text-foreground">More from RentPrompts</h3>
        <Link
          href="/marketplace?tab=ebook"
          className="flex items-center gap-0.5 text-sm font-semibold text-white hover:underline shrink-0"
        >
          View all <ChevronRight className="w-4 h-4 text-white" />
        </Link>
      </div>

      {/* Card width steps up per breakpoint so a partial card always peeks at the trailing edge. */}
      <div className="relative -mx-4 sm:mx-0">
        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="flex overflow-x-auto gap-3 sm:gap-4 pt-1 pb-4 snap-x snap-mandatory hide-scrollbar px-4 sm:px-0"
        >
          {(loaded ? items : Array.from({ length: 5 })).map((item: RelatedProduct | undefined, i) => {
            if (!item) {
              return (
                <div key={`ph-${i}`} className="w-36 sm:w-44 md:w-48 shrink-0 snap-start flex flex-col gap-2.5">
                  <div className="w-full aspect-[3/4] rounded-2xl bg-muted animate-pulse border border-border" />
                  <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                  <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
                </div>
              );
            }
            const cover =
              item.images?.[0]?.sizes?.card ||
              item.images?.[0]?.sizes?.thumbnail ||
              item.images?.[0]?.url;

            const hasDisc =
              typeof item.discountedPrice === "number" &&
              item.discountedPrice >= 0 &&
              item.discountedPrice < (item.price || 0);
            const shownPrice = hasDisc ? item.discountedPrice : item.price;
            const discountPct = hasDisc
              ? Math.round((((item.price || 0) - (item.discountedPrice as number)) / (item.price || 1)) * 100)
              : 0;

            return (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="w-36 sm:w-44 md:w-48 shrink-0 snap-start group flex flex-col gap-2.5"
              >
                <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border shadow-sm transition-all duration-300 group-hover:shadow-lg group-hover:border-primary/30 group-hover:-translate-y-1">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={item.name ?? ""}
                      fill
                      sizes="(max-width: 640px) 144px, (max-width: 768px) 176px, 192px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-accent text-muted-foreground">
                      <BookOpen className="w-8 h-8 opacity-25" />
                    </div>
                  )}
                  {discountPct > 0 && (
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-status-success text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                      {discountPct}% off
                    </span>
                  )}
                </div>
                <div className="flex flex-col min-w-0 gap-1.5">
                  {/* min-h reserves 2 lines of leading-snug text-sm so the price row lands at the same
                      height whether a title wraps to 1 or 2 lines — otherwise shorter titles pull
                      their price up and the row looks uneven across the carousel. */}
                  <p className="min-h-[2.5rem] text-sm font-semibold text-foreground line-clamp-2 leading-snug">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-base font-bold text-foreground tabular-nums">
                      {Number(shownPrice ?? 0) === 0 ? (
                        "Free"
                      ) : isGuest ? (
                        formatGuestPrice(shownPrice as number, guestCurrency)
                      ) : (
                        <>
                          {Number(shownPrice).toLocaleString()}
                          <CoinIcon size={15} />
                        </>
                      )}
                    </span>
                    {hasDisc && (
                      <span className="flex items-center gap-0.5 text-xs text-muted-foreground line-through tabular-nums">
                        {isGuest
                          ? formatGuestPrice(item.price as number, guestCurrency)
                          : Number(item.price).toLocaleString()}
                        {!isGuest && <CoinIcon size={10} />}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        {/* Fades the trailing edge to reinforce that more cards sit off-screen */}
        {canScrollRight && (
          <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent" />
        )}
        {/* Arrows sit over the card art (aligned to the cover, not the title/price rows).
            Hidden on touch widths, where swiping is the natural gesture. */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            aria-label="Scroll left"
            className="hidden sm:flex absolute left-2 top-[35%] -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-lg backdrop-blur transition hover:bg-background hover:scale-105"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            aria-label="Scroll right"
            className="hidden sm:flex absolute right-2 top-[35%] -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-lg backdrop-blur transition hover:bg-background hover:scale-105"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

interface EbookProductDetailsClientProps {
  product: Product;
  user: User | null;
  validUrls: string[];
  label: string;
  likes: number;
  isInitiallyLiked: boolean;
  userName: string;
  userImage: string;
  createdAt: string;
  initialUserRating?: number;
  guestCountry?: string | null;
  /** productCategory.value — used to query "More from RentPrompts" by category. */
  categoryValue?: string;
}

const EbookProductDetailsClient = ({
  product,
  user,
  validUrls,
  label,
  likes,
  isInitiallyLiked,
  userName,
  userImage,
  createdAt,
  initialUserRating = 0,
  guestCountry,
  categoryValue,
}: EbookProductDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFullImageOpen, setIsFullImageOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  // Free-text field: normalise to http(s) or drop it (blocks `javascript:`).
  const affiliatedUrl = safeExternalUrl((product as any)?.affiliated_with);
  const [isLiked, setIsLiked] = useState(isInitiallyLiked);
  // useState, not useMemo — refreshRating (below) writes a fresh average back in after rating.
  const [ratingInfo, setRatingInfo] = useState(() => calculateRating(product));
  const [relatedItems, setRelatedItems] = useState<RelatedProduct[]>([]);
  const [relatedLoaded, setRelatedLoaded] = useState(false);

  const [isTitleExpanded, setIsTitleExpanded] = useState(false);
  const isTitleTooLong = (product?.name?.length ?? 0) > 55;
  const displayTitle = capitalizeFirstLetter(product?.name);
  const truncatedTitle = isTitleTooLong
    ? `${displayTitle.slice(0, 55).replace(/\s+\S*$/, "")}…`
    : displayTitle;

  const isGuest = !user;
  const visitorCountry = useGuestCountry(isGuest, guestCountry);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const extras = product as unknown as EbookExtras;
  const whatsInside = useMemo(
    () =>
      (extras.whatsInside ?? []).filter(
        (i): i is { item: string; id?: string | null } => Boolean(i?.item),
      ),
    [extras.whatsInside],
  );
  const forYou = useMemo(
    () =>
      (extras.qualifiers?.forYou ?? []).filter(
        (q): q is { text: string; id?: string | null } => Boolean(q?.text),
      ),
    [extras.qualifiers?.forYou],
  );
  const refreshRating = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/productbyslug/${product.slug}?t=${Date.now()}`,
      );
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          setRatingInfo(calculateRating(json.data));
        }
      }
    } catch (err) {
      console.error("Error refreshing rating:", err);
    }
  }, [product.slug]);

  const ownerId =
    typeof product?.user === "object" && product?.user ? product.user.id : null;
  const isOwner = ownerId && user?.id ? ownerId === user.id : false;
  const productAny = product as unknown as Record<string, unknown>;
  const fileMeta = productAny?.product_files as Record<string, unknown> | undefined;
  
  let fileFormat = null;
  if (typeof fileMeta?.mimeType === "string") {
    if (fileMeta.mimeType.includes("pdf")) fileFormat = "PDF";
    else if (fileMeta.mimeType.includes("epub")) fileFormat = "EPUB";
    else if (fileMeta.mimeType.includes("zip")) fileFormat = "ZIP";
    else fileFormat = fileMeta.mimeType.split("/").pop()?.toUpperCase() || "FILE";
  }
  const fileSizeMB = typeof fileMeta?.filesize === "number" ? (fileMeta.filesize / (1024 * 1024)).toFixed(1) : null;
  const pageCount = typeof productAny?.pageCount === "number" ? productAny.pageCount : null;

  useEffect(() => {
    if (!isFullImageOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setSelectedImageIndex((prev) => (prev === 0 ? validUrls.length - 1 : prev - 1));
      } else if (e.key === "ArrowRight") {
        setSelectedImageIndex((prev) => (prev === validUrls.length - 1 ? 0 : prev + 1));
      } else if (e.key === "Escape") {
        setIsFullImageOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullImageOpen, validUrls.length]);

  useEffect(() => {
    if (!isPreviewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsPreviewOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPreviewOpen]);

  useTrackView({
    targetId: product.id,
    type: "products",
    enabled: !isOwner,
  });

  useEffect(() => {
    if (!product.id) return;
    metaViewContent({
      contentIds: [String(product.id)],
      contentName: product.name ?? undefined,
      value: Number(product.price) || 0,
      currency: "INR",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // Always constrains to listingCategory=e-book; admin category is a soft refinement on top, with a fallback if that combo is empty.
  useEffect(() => {
    let cancelled = false;

    const fetchEbooks = async (withCategory: boolean) => {
      const params = new URLSearchParams();
      params.append("limit", "10");
      params.append("page", "1");
      params.append("listingCategory", "e-book");
      if (withCategory && categoryValue) params.append("category", categoryValue);
      params.append("excludeId", product.id);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${params.toString()}`,
      );
      if (!res.ok) return [];
      const json = await res.json();
      return Array.isArray(json?.items) ? json.items : [];
    };

    (async () => {
      try {
        let items = await fetchEbooks(true);
        if (!cancelled && items.length === 0 && categoryValue) {
          items = await fetchEbooks(false);
        }
        if (!cancelled) setRelatedItems(items);
      } catch {
        // Related list is non-critical — leave it empty rather than surface an error.
      } finally {
        if (!cancelled) setRelatedLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [categoryValue, product.id]);

  const normalizeCategoryValue = (value: unknown): string | null => {
    if (!value) return null;
    if (typeof value === "string") {
      const cleaned = value.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
      return cleaned.length ? cleaned : null;
    }
    if (typeof value === "object" && value !== null) {
      const candidate = value as Record<string, unknown>;
      const keys = ["label", "name", "title", "value", "slug"] as const;
      for (const key of keys) {
        const raw = candidate[key];
        if (typeof raw === "string" && raw.trim().length) {
          return raw.replace(/[-_]/g, " ").trim();
        }
      }
    }
    return null;
  };

  const gatherCategoryLabels = (candidate: unknown): string[] => {
    if (Array.isArray(candidate)) {
      return candidate
        .map((item) => normalizeCategoryValue(item))
        .filter((item): item is string => Boolean(item));
    }
    const single = normalizeCategoryValue(candidate);
    return single ? [single] : [];
  };

  const categoryLabels = Array.from(
    new Set(
      [
        productAny?.category,
        productAny?.categories,
        product.productCategory,
        product.listingCategory,
        label,
      ]
        .flatMap((candidate) => gatherCategoryLabels(candidate))
        .filter((item): item is string => Boolean(item)),
    ),
  );
  const primaryCategory = categoryLabels[0] ?? "eBook";
  const categoryDisplay = categoryLabels.length ? categoryLabels.join(", ") : "Unknown";
  // "eBook" is always appended below, so drop primaryCategory if it's just another spelling of "e-book".
  const isEbookLikeLabel = /^e[\s-]?book$/i.test(primaryCategory.trim());
  const formatLine = [
    isEbookLikeLabel ? null : primaryCategory,
    "eBook",
    extras.pageCount ? `${extras.pageCount} pages` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const handleLikeChange = useCallback((nextLikes: number, likeStatus: boolean) => {
    setLikeCount(nextLikes);
    setIsLiked(likeStatus);
  }, []);

  const productUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/product/${product?.slug}`;

  const handleCoverImageClick = useCallback((index: number) => {
    setSelectedImageIndex(index);
    setIsFullImageOpen(true);
  }, []);

  // Rendered twice with different wrappers — its own rail row on desktop, folded into the
  // Item details card on mobile — so the markup lives here instead of being duplicated below.
  const creatorTag = (
    <>
      {userImage ? (
        <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-accent border border-border shrink-0 shadow-sm">
          <Image src={userImage} alt={userName || "Creator"} fill sizes="48px" className="object-cover" />
        </div>
      ) : (
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 text-white flex items-center justify-center shrink-0 border border-primary/20 shadow-sm">
          <PenTool className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <span className="text-muted-foreground text-[10px] sm:text-[11px] font-black uppercase tracking-wider block mb-0.5">
          Created by
        </span>
        <Link
          href={`/users/${userName}`}
          className="font-bold text-foreground hover:text-primary transition-colors hover:underline text-sm sm:text-base truncate block"
          title={userName || "Anonymous"}
        >
          {userName || "Anonymous"}
        </Link>
      </div>
    </>
  );

  return (
    <>
      {isFullImageOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setIsFullImageOpen(false)}
        >
          <button
            onClick={(e) => { e.stopPropagation(); setIsFullImageOpen(false); }}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors z-[110]"
            aria-label="Close full image"
          >
            <X className="w-6 h-6" />
          </button>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] left-4 lg:left-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => { e.stopPropagation(); setSelectedImageIndex((prev) => (prev === 0 ? validUrls.length - 1 : prev - 1)); }}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div
            className="relative w-full h-full max-w-6xl max-h-[85vh] flex items-center justify-center p-4 lg:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={validUrls[selectedImageIndex]}
              className="object-contain"
              fill
              sizes="100vw"
              alt="Full image"
            />
          </div>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] right-4 lg:right-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => { e.stopPropagation(); setSelectedImageIndex((prev) => (prev === validUrls.length - 1 ? 0 : prev + 1)); }}
              aria-label="Next image"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}

      {isPreviewOpen && extras.preview_file?.url && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div
            className="relative w-full h-full max-w-5xl max-h-[90vh] bg-background rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-border bg-card shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-white shrink-0" />
                <span className="font-bold text-foreground text-sm truncate">{product?.name} — Preview</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <BuyNowProductWrapper product={product} user={user} size="sm" />
                <button
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={extras.preview_file.url}
              title={`${product?.name || "Ebook"} preview`}
              className="flex-1 w-full bg-white"
            />
          </div>
        </div>
      )}

      <div className="bg-background text-foreground pt-12 pb-32">
        <div className="max-w-6xl mx-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <BackButton
              label="Back to Marketplace"
              fallbackUrl="/marketplace?displayProducts=true"
              className="mb-4"
            />

            <div className="flex flex-col items-center max-w-4xl mx-auto text-center mt-8">
              
              {/* Category Pill */}
              {categoryDisplay && (
                <div className="mb-6 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white">
                  FOR {categoryDisplay}
                </div>
              )}

              {/* Title truncated to a string, not CSS line-clamp — line-clamp's per-line clipping cut descenders at this size/weight. */}
              <div className="mb-6">
                {/* Not an <h1> (server component owns it). text-3xl == the 1.875rem
                    globals.css forced on mobile, so sizing is unchanged. */}
                <div
                  className="text-3xl md:text-5xl lg:text-6xl font-black leading-[1.4] tracking-tight text-foreground [text-wrap:balance] pb-1"
                  title={displayTitle}
                >
                  {isTitleExpanded ? displayTitle : truncatedTitle}
                </div>
                {isTitleTooLong && (
                  <button
                    onClick={() => setIsTitleExpanded((v) => !v)}
                    className="mt-2 text-sm font-semibold text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  >
                    {isTitleExpanded ? "Show less" : "Show full title"}
                  </button>
                )}
              </div>

              {/* Subtitle: only the dedicated tagline field, never derived from the description */}
              {extras.tagline && (
                <div className="text-xl sm:text-2xl leading-snug text-foreground/80 max-w-2xl mx-auto mb-10 [text-wrap:balance]">
                  {extras.tagline}
                </div>
              )}

              {/* Centered Cover Image — scales up at wider breakpoints instead of
                  staying pinned to a mobile-sized box on desktop */}
              <div className="w-full max-w-[400px] sm:max-w-[460px] lg:max-w-[540px] mx-auto mb-4">
                <EbookCoverImage
                  validUrls={validUrls}
                  selectedIndex={selectedImageIndex}
                  onImageClick={handleCoverImageClick}
                  onActiveIndexChange={setSelectedImageIndex}
                />
                {validUrls.length > 1 && (
                  <div className="flex justify-center gap-2 items-center mt-4">
                    {validUrls.slice(0, 5).map((url, i) => (
                      <div
                        key={i}
                        onClick={() => setSelectedImageIndex(i)}
                        className={`w-11 h-11 bg-accent rounded overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer ${
                          selectedImageIndex === i ? "ring-2 ring-primary/60" : ""
                        }`}
                      >
                        <Image
                          src={url}
                          width={44}
                          height={44}
                          alt={`Product image ${i + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Ratings & Social Bar */}
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 sm:gap-6 mb-3 sm:mb-6">
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <StarRating
                    user={user}
                    productId={product?.id}
                    initialRating={initialUserRating}
                    onRatingSubmit={refreshRating}
                  />
                  {typeof ratingInfo.rating === "number" && ratingInfo.rating > 0 ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm sm:text-base font-bold text-foreground">
                        {ratingInfo.rating.toFixed(1)}
                      </span>
                      {ratingInfo.count > 0 && (
                        <span className="text-xs text-muted-foreground">
                          ({ratingInfo.count})
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground">No ratings yet</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <ProductLikeButton
                    productId={product.id}
                    initialLikes={likeCount}
                    isInitiallyLiked={isLiked}
                    userId={user?.id ?? null}
                    onLikeChange={handleLikeChange}
                  />
                  <ProductShareButton
                    productName={product?.name}
                    productUrl={productUrl}
                    productImage={validUrls[0]}
                  />
                </div>
              </div>

              {/* Sits under the rating/like/share row so it catches someone still deciding, before the pricing CTA. */}
              {extras.preview_file?.url && (
                <button
                  onClick={() => setIsPreviewOpen(true)}
                  className="mb-6 sm:mb-16 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full border-2 border-primary/30 bg-primary/5 text-white font-bold text-xs sm:text-sm hover:bg-primary/10 hover:border-primary/50 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Read Free Preview
                </button>
              )}

              {/* The rest of the content: 2-column hybrid layout for trust building */}
              <div className="w-full text-left lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-12 lg:items-start mt-8">
                
                {/* Left Column: Main Reading Content */}
                <div className="flex flex-col gap-10">

                  {/* About — starts the left column; the creator tag now lives in the right column */}
                  {/* 72px matches TOP_OFFSET in BlogTableOfContents.tsx — the codebase's existing "clear the sticky header" value */}
                  <div id="about-ebook" className="scroll-mt-[72px]">
                    <h3 className="text-lg font-semibold text-foreground mb-3">About this eBook</h3>
                    <DescriptionToggle description={product?.description} />
                  </div>

                  {/* What's inside */}
                  {whatsInside.length > 0 && (
                    <div className="rounded-2xl border border-border bg-card p-6 sm:p-7">
                      <div className="flex items-center gap-2.5 mb-5">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-white shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground">
                          What&apos;s inside
                        </h3>
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 list-none">
                        {whatsInside.map((b, i) => (
                          <li key={b.id ?? i} className="flex items-start gap-3">
                            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-status-success/15 text-status-success shrink-0 mt-0.5">
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="text-sm font-medium text-foreground leading-snug">{b.item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Qualifier */}
                  {forYou.length > 0 && (
                    <div className="rounded-2xl border border-status-success/20 bg-status-success/[0.04] p-6 sm:p-7">
                      <div className="flex items-center gap-2.5 mb-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-status-success/15 text-status-success shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                        <h3 className="text-lg font-semibold text-status-success">
                          This is for you if
                        </h3>
                      </div>
                      <ul className="space-y-2.5 list-none">
                        {forYou.map((q, i) => (
                          <li key={q.id ?? i} className="flex items-start gap-3 text-sm text-foreground/90">
                            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-status-success/15 text-status-success shrink-0 mt-0.5">
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="leading-snug">{q.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Column: Creator, Details & TrustBlock */}
                <div className="flex flex-col gap-8 mt-10 lg:mt-0">
                  {/* Desktop only — unbordered, since a lone attribution row in card chrome reads as an empty stub next to the dense panel below. */}
                  <div className="hidden lg:flex items-center gap-2.5 sm:gap-3">
                    {creatorTag}
                  </div>

                  {/* Product details */}
                  <div className="bg-card rounded-lg border border-border p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Item details</h3>

                    {/* Mobile only — the rail stacks below the content there, so the creator rides inside this card instead of floating above it. */}
                    <div className="flex lg:hidden items-center gap-2.5 sm:gap-3 pb-5 mb-5 border-b border-border">
                      {creatorTag}
                    </div>

                    <h4 className="font-semibold text-foreground text-sm mb-3">Highlights</h4>
                    <ul className="space-y-3 text-sm text-muted-foreground mb-6">
                      <li className="flex items-center gap-3">
                        <Download className="w-4 h-4 shrink-0" />
                        <span>Digital download</span>
                      </li>
                      {fileFormat && (
                        <li className="flex items-center gap-3">
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>Digital file type: {fileFormat}</span>
                        </li>
                      )}
                      {pageCount && (
                        <li className="flex items-center gap-3">
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>Length: {pageCount} pages</span>
                        </li>
                      )}
                    </ul>

                    <h4 className="font-semibold text-foreground text-sm mb-3 pt-4 border-t border-border">Details</h4>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                      {categoryDisplay && (
                        <li className="flex items-center gap-3">
                          <FolderOpen className="w-4 h-4 shrink-0" />
                          <span>Category: <span className="text-foreground font-medium uppercase">{categoryDisplay}</span></span>
                        </li>
                      )}
                      <li className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span suppressHydrationWarning>Published: <span className="text-foreground">{getRelativeTime(createdAt)}</span></span>
                      </li>
                      {affiliatedUrl && (
                        <li className="flex items-center gap-3">
                          <Link2 className="w-4 h-4 shrink-0" />
                          <span>
                            Affiliated:{" "}
                            <Link
                              href={affiliatedUrl}
                              className="text-primary hover:underline font-medium"
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                            >
                              View Link
                            </Link>
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>
                  
                  <TrustBlock />
                </div>
              </div>

              {/* MASSIVE CALL TO ACTION (Below the trust elements) */}
              <div className="mt-16 mb-16 w-full max-w-4xl mx-auto">
                <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-bl from-primary/15 via-card to-card p-8 sm:p-12 flex flex-col items-center text-center shadow-2xl shadow-primary/5">
                  {/* Single glow anchored top-right, matching the reference — was two symmetric corner blobs. */}
                  <div className="absolute -top-24 -right-24 w-[500px] h-[500px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

                  <div className="text-xs font-black uppercase tracking-widest text-white mb-3 relative z-10">
                    Get the full eBook
                  </div>
                  <h3 className="text-2xl sm:text-4xl font-black text-foreground mb-8 [text-wrap:balance] relative z-10">
                    {capitalizeFirstLetter(product?.name)}
                  </h3>
                  
                  <div className="mb-10 flex justify-center w-full relative z-10">
                    <EbookPriceBlock product={product} isGuest={isGuest} guestCurrency={guestCurrency} align="center" />
                  </div>
                  
                  <div className="w-full max-w-sm flex flex-col items-center gap-3 relative z-10">
                    <BuyNowProductWrapper product={product} user={user} size="xl" className="w-full" />
                  </div>
                  
                  <p className="text-sm font-medium text-muted-foreground mt-8 relative z-10">
                    Instant Download &middot; Lifetime Access &middot; Buyer Support
                  </p>
                </div>
              </div>

              {/* Reviews, FAQ, and Related Items stack cleanly below the pricing block */}
              <div className="w-full max-w-3xl mx-auto flex flex-col gap-12">
                {/* ProductCommentsSection renders its own card chrome + review-count header;
                    this label just gives that block a section title in the page flow. */}
                <ScrollAnimations animation="slideUp" delay={200}>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Ratings &amp; Reviews</h2>
                  <ProductCommentsSection productId={product.id} user={user} />
                </ScrollAnimations>

                {/* FAQ */}
                <ScrollAnimations animation="slideUp" delay={300}>
                  <div>
                    <FAQSection faqs={EBOOK_FAQS} />
                  </div>
                </ScrollAnimations>

                <EbookRelatedList
                  items={relatedItems}
                  loaded={relatedLoaded}
                  isGuest={isGuest}
                  guestCurrency={guestCurrency}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: the same full-width "Buy Now - price" bar as every other product page. */}
      <MobileStickyCtaBar>
        <BuyNowProductWrapper
          product={product}
          user={user}
          size="xl"
          className="btn-shake w-full"
          mobileLabel={
            <CtaPriceLabel
              verb="Buy Now"
              price={effectiveProductPrice(product)}
              guestCurrency={isGuest ? guestCurrency : null}
            />
          }
        />
      </MobileStickyCtaBar>

      {/* Sticky Bottom Action Bar (tablet / desktop) */}
      <div className="hidden md:block fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-t border-border p-2.5 sm:p-3 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">

          {/* Thumbnail hidden below sm: to leave room for the title on narrow phones; min-w-0 is required for truncate to work in a flex row. */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 overflow-hidden pr-2 sm:pr-4">
            {validUrls[0] && (
              <div className="hidden sm:block relative w-10 h-10 rounded-lg overflow-hidden shrink-0 shadow-sm border border-border bg-accent">
                <Image
                  src={validUrls[0]}
                  alt={product?.name || "Product Image"}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
            )}
            <h4 className="font-bold text-foreground text-xs sm:text-sm truncate min-w-0">
              {product?.name}
            </h4>
          </div>

          {/* Right Side: Price & Action Buttons */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="flex-shrink-0">
              <EbookPriceBlock product={product} isGuest={isGuest} guestCurrency={guestCurrency} compact />
            </div>
            <div className="shrink-0 flex items-center gap-2 sm:gap-3">
              {extras.preview_file?.url && (
                <button
                  onClick={() => setIsPreviewOpen(true)}
                  className="hidden sm:flex px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border border-border shadow-sm items-center gap-2"
                >
                  Free Preview
                </button>
              )}
              <BuyNowProductWrapper product={product} user={user} size="md" />
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
};

export default EbookProductDetailsClient;
