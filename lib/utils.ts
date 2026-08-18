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

  switch (formattedValue) {
    case 'pending':
      return 'bg-amber-500/20 text-amber-300 border border-amber-400/40 ring-1 ring-amber-400/20 hover:bg-amber-500/30 active:scale-95 shadow-sm transition-colors';

    case 'completed':
      return 'bg-green-600 text-white hover:bg-green-700 active:scale-95 shadow-md transition-all';

    case 'approved':
      return 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-md transition-all';

    case 'rejected':
      case 'expired':
        case 'denied':
          return 'bg-red-600 text-white hover:bg-red-700 active:scale-95 shadow-md transition-all';

    default:
      return 'bg-indigo-500 text-white hover:bg-indigo-600 active:scale-95 shadow-md transition-all';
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

export const getProfileImageUrl = (profileImage: any): string => {
  const defaultImage = "https://assets.rentprompts.com/rentprompts_avatar_fixed-98dbc2dd294e.webp";
  if (!profileImage) return defaultImage;
  
  if (typeof profileImage === "string") {
    return profileImage;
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
