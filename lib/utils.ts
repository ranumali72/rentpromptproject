import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(
  price: number | string,
  options: {
    currency?: 'USD' | 'EUR' | 'GBP' | 'BDT'
    notation?: Intl.NumberFormatOptions['notation']
  } = {}
) {
  const { currency = 'USD', notation = 'compact' } = options

  const numericPrice =
    typeof price === 'string' ? parseFloat(price) : price

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation,
    maximumFractionDigits: 2,
  }).format(numericPrice)
}

// Function to get the status color class based on the status type
export const getStatusColorClass = (
  value: string,
  type: 'status' | 'approvedForSale'
): string => {
  const formattedValue = value?.toLowerCase();

  // Uses the app-wide --status-success/warning/danger tokens (see globals.css)
  // so product/blog badges match the ones on the AI-app dashboard and elsewhere.
  switch (formattedValue) {
    case 'pending':
      return 'bg-status-warning/10 text-status-warning border border-status-warning/25 hover:bg-status-warning/20 active:scale-95 transition-colors';

    case 'completed':
    case 'approved':
      return 'bg-status-success/10 text-status-success border border-status-success/25 hover:bg-status-success/20 active:scale-95 transition-colors';

    case 'rejected':
    case 'expired':
    case 'denied':
      return 'bg-status-danger/10 text-status-danger border border-status-danger/25 hover:bg-status-danger/20 active:scale-95 transition-colors';

    default:
      return 'bg-secondary text-muted-foreground border border-border hover:bg-secondary/80 transition-colors';
  }
};

// Product descriptions are stored as raw HTML in a plain textarea (sellers are
// told they "can use markup"). Meta/OG/Twitter descriptions and JSON-LD need
// plain text, so strip tags, collapse whitespace, and cap to a sane length —
// otherwise platforms render the literal <p>/<br> markup in share previews.
export const stripHtml = (html: string, maxLength?: number): string => {
  if (!html) return "";
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  if (!maxLength || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
};

// Creator-supplied link fields are free text — an unvalidated href is stored XSS.
// Returns a normalised http(s) URL, or null so callers can fall back to plain text.
export const safeExternalUrl = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;
  // Bare domains ("example.com") are common in these fields — assume https.
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

// Strict coercion: Number(null) and Number("") are both 0, which would read as free.
const toNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

/**
 * Effective price in credits — null, never 0, so an unparseable price is not
 * published as "free". Discount rule mirrors the price components. 1 credit = 1 INR.
 */
export const productOfferPrice = (product: any): number | null => {
  const base = toNumber(product?.price);
  const discounted = toNumber(product?.discountedPrice);
  if (base !== null && discounted !== null && discounted >= 0 && discounted < base) {
    return discounted;
  }
  if (base !== null && base >= 0) return base;
  if (discounted !== null && discounted >= 0) return discounted;
  return null;
};

export const getProfileImageUrl = (profileImage: any): string => {
  const defaultImage = "https://assets.rentprompts.com/rentprompts_avatar_fixed-98dbc2dd294e.webp";
  if (!profileImage) return defaultImage;
  
  if (typeof profileImage === "string") {
    const value = profileImage.trim();
    // A relationship Payload could NOT resolve — most often because the media document
    // was deleted while the user still references it — comes back as a bare ObjectId
    // string. Passing that to next/image throws ("Failed to parse src ..."), which takes
    // the entire page down: on the current data 70 of the 83 users with an avatar point
    // at a missing media doc, and every one of their public profile pages crashed.
    // Anything that isn't a usable image source is treated as "no avatar".
    if (/^(https?:\/\/|\/|data:)/i.test(value)) {
      return value;
    }
    return defaultImage;
  }
  
  if (typeof profileImage === "object") {
    if (profileImage.url) {
      return profileImage.url;
    }
    const thumb = profileImage.sizes?.thumbnail?.url ?? profileImage.sizes?.card?.url;
    if (thumb) {
      return thumb;
    }
  }
  
  return defaultImage;
};

/** True when a media URL (or data URL) points at a video file, e.g. a .webm thumbnail. */
export const isVideoUrl = (url: unknown): boolean => {
  if (typeof url !== "string") return false;
  // Data URLs can be megabytes of base64 — decide from the prefix, never regex-scan them.
  if (url.startsWith("data:")) return url.startsWith("data:video/");
  return /\.(webm|mp4|m4v|mov|ogv)(?:$|[?#])/i.test(url);
};

export interface RatingInfo {
  rating: number | undefined;
  count: number;
}

export function calculateRating(item: any): RatingInfo {
  if (!item) return { rating: undefined, count: 0 };

  const ratingsArray = Array.isArray(item.userRatings)
    ? item.userRatings.filter(Boolean)
    : [];

  const derivedRating = (() => {
    if (typeof item.rating === "number" && item.rating > 0) {
      return item.rating;
    }
    if (typeof item.rating === "string") {
      const parsed = Number(item.rating);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
    if (!ratingsArray.length) return undefined;
    const total = ratingsArray.reduce((sum: number, entry: any) => {
      if (!entry) return sum;
      const ratingValue =
        typeof entry === "number"
          ? entry
          : typeof entry === "object" && entry !== null
          ? Number(entry.rating ?? 0)
          : 0;
      return sum + (Number.isFinite(ratingValue) ? ratingValue : 0);
    }, 0);
    const average = total / ratingsArray.length;
    return average > 0 ? average : undefined;
  })();

  return {
    rating: derivedRating,
    count: ratingsArray.length,
  };
}
