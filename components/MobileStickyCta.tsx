"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { formatGuestPrice, type GuestCurrency } from "@/lib/utils/guestCurrency";

/**
 * The mobile bottom call-to-action shared by product, e-book and AI-app pages: one full-width
 * button whose label carries the price — "Buy Now - 49 🪙", "Buy Now - FREE", "Try Now - 0.9 🪙".
 * Desktop keeps each page's own sticky header; this bar is `md:hidden`.
 */

/** Price a buyer actually pays: the discounted price when there is a real discount. */
export function effectiveProductPrice(
  product: { price?: number | null; discountedPrice?: number | null } | null | undefined,
  fallback?: number | null,
): number {
  const base = typeof product?.price === "number" ? product.price : Number(fallback ?? 0);
  const d = product?.discountedPrice;
  return typeof d === "number" && d >= 0 && d < base ? d : base;
}

/** "Buy Now - FREE" / "Buy Now - ₹49" (guest) / "Buy Now - 49 🪙" (Joules). */
export function CtaPriceLabel({
  verb,
  price,
  guestCurrency,
}: {
  verb: string;
  price: number;
  /** Set only for guests on pages that show localized prices. */
  guestCurrency?: GuestCurrency | null;
}) {
  if (!(Number(price) > 0)) return <>{verb} - FREE</>;
  if (guestCurrency) return <>{`${verb} - ${formatGuestPrice(price, guestCurrency)}`}</>;
  return (
    <span className="inline-flex items-center justify-center gap-1.5">
      <span>
        {verb} - {Number(price).toLocaleString()}
      </span>
      <Image
        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
        alt="Coin"
        width={18}
        height={18}
        className="inline-block shrink-0"
      />
    </span>
  );
}

/**
 * Mobile-only bar docked to the bottom, shown once the page is scrolled past 60px (same as the
 * product page's StickyHeader). Put a full-width button inside; add `btn-shake` to it for the
 * attention wiggle.
 */
export default function MobileStickyCtaBar({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-50 w-full bg-[hsl(var(--background))] backdrop-blur-md">
      <style jsx global>{`
        @keyframes shake {
          0%, 90%, 100% { transform: rotate(0deg); }
          92% { transform: rotate(3deg); }
          94% { transform: rotate(-3deg); }
          96% { transform: rotate(3deg); }
          98% { transform: rotate(-3deg); }
        }
        .btn-shake {
          animation: shake 3s infinite;
        }
      `}</style>
      <div className="px-4 py-3 bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))] border-t border-[hsl(var(--border))] shadow-[0_-4px_24px_rgba(0,0,0,0.3)] w-full">
        <div className="flex items-center w-full min-h-[52px]">{children}</div>
      </div>
    </div>
  );
}
