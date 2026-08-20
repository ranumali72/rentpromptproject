import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useSetCoinBalance } from "@/lib/userStore";
import Image from "next/image";
import {
  ArrowRight,
  Bolt,
  Download,
  Hexagon,
  Loader2,
  ShoppingBasketIcon,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { ShoppingCartIcon } from "@heroicons/react/outline";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import ProductEnrollmentModal from "@/components/ProductEnrollmentModal";
import { useUser } from "@/app/context/UserContext";
import { metaAddToCart } from "@/lib/analytics";

type BuyNowButtonSize = "xl" | "lg" | "md" | "sm" | "fit";

interface BuyNowProductsProps {
  product: Partial<Product> | Product;
  user: User | null;
  size?: BuyNowButtonSize;
  className?: string;
  icon?: Boolean;
  mobileLabel?: React.ReactNode;
}
interface Product {
  price?: number;
  discountedPrice?: number;
  id: string;
  name?: string;
  slug?: string;
  images?: Array<{ image?: { url?: string } }>;
}

interface User {
  coinBalance?: number;
  // Add other properties if needed
}

const SIZE_CLASS_MAP: Record<BuyNowButtonSize, string> = {
  xl: "w-full sm:w-auto sm:min-w-[240px] px-6 py-3 text-base font-semibold",
  lg: "min-w-[270px] px-4.5 py-2.5 text-xs sm:text-sm",
  md: "min-w-[120px] px-4 py-2.5 text-xs sm:text-sm",
  sm: "min-w-[110px] px-3 sm:px-4 sm:py-1.5 text-sm",
  fit: "w-full px-3 sm:py-1 text-[10px] sm:text-sm h-[35px]",
};

const BuyNowProducts = ({
  product,
  user,
  size = "lg",
  className,
  icon,
  mobileLabel,
}: BuyNowProductsProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const setCoinBalance = useSetCoinBalance();
  const redirectToSignIn = useRedirectToSignIn();
  const { user: contextUser } = useUser();
  const activeUser = contextUser || user;

  const router = useRouter();

  // Get product image for modal
  const productImage = (product as any)?.images?.[0]?.image?.url || "";
  const productName = (product as any)?.name || "This asset";

  // Purchase summary values
  const price = product?.price ?? 0;

  // Honour a product-level discount for DISPLAY so the modal shows the same
  // amount that is actually deducted on purchase (the discounted price is used
  // in both the credit purchase and the guest Razorpay flow below).
  const effectivePrice =
    typeof (product as any).discountedPrice === "number" &&
    (product as any).discountedPrice >= 0 &&
    (product as any).discountedPrice < price
      ? (product as any).discountedPrice
      : price;
  const effectiveIsFree = effectivePrice === 0;

  // Trim floating-point noise (e.g. 1.20 -> 1.2)
  const formatCredits = (value: number) =>
    Number.isInteger(value) ? value : parseFloat(value.toFixed(2));

  // Reusable inline credit coin icon
  const CoinIcon = ({ size = 16 }: { size?: number }) => (
    <Image
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
      alt="Credit"
      width={size}
      height={size}
      className="inline-block shrink-0"
      style={{ width: size, height: size }}
    />
  );

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const productPrice =
      typeof (product as any).discountedPrice === "number"
        ? (product as any).discountedPrice
        : (product.price ?? 0);

    // Meta catalogue AddToCart — buy-intent signal for the catalogue match rate.
    // content_ids = the Payload product.id, which is also this item's Content ID
    // (retailer_id) in the Meta catalogue.
    if (product.id) {
      metaAddToCart({
        contentIds: [String(product.id)],
        contentName: product.name,
        value: productPrice,
        currency: "INR",
      });
    }

    if (activeUser) {
      // Logged-in user: existing credit-based flow
      const availableCredits = (activeUser as any).coinBalance ?? 0;
      if (availableCredits >= productPrice) {
        setIsModalOpen(true);
      } else {
        toast.error("Insufficient Credits to buy the product");
        router.push(`/pricing`);
      }
    } else {
      // Guest user: open enrollment modal for Razorpay payment
      setIsGuestModalOpen(true);
    }
  };

  const handleConfirmPurchase = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/purchaseProduct`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            productId: product.id,
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setLoading(false);
        setIsModalOpen(false);
        toast.success(
          "Product Purchase Successful and Credits have been deducted."
        );
        router.push(`/thank-you?purchaseId=${result.purchase.id}`);
      } else {
        setLoading(false);
        toast.error(result.message);
      }

      try {
        const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (storedToken) {
          headers["Authorization"] = `Bearer ${storedToken}`;
        }
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            credentials: "include",
            headers,
          }
        );

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        const userData = data.data || data.user || data;
        if (userData && typeof userData.coinBalance !== "undefined") {
          setCoinBalance(userData.coinBalance);
        }
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        // Silently fail to avoid showing an alarming error toast on successful purchase
      }
    } catch (error) {
      toast.error(`An error occurred while purchasing the product`);
    }
  };

  return (
    <>
      <button
        onClick={(e) => handleBuyNow(e)}
        className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden border border-border border-transparent rounded-[var(--radius)] bg-primary text-primary-foreground hover:bg-primary/90 tracking-wide shadow-lg transition duration-300 ${SIZE_CLASS_MAP[size]
          } ${className ?? ""}`}
      >
        {/* {icon && <ShoppingCart className="w-4 h-4" />} */}
        <span className="relative z-10 flex items-center gap-2">{mobileLabel || "Buy Now"}</span>
        {/* <span className="pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" /> */}
      </button>

      {/* Logged-in user modal (credit-based purchase) */}
      {isModalOpen && (
        <SpaceModal
          title=""
          description=""
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setErrorMessage(null); // Reset error message on close
          }}
        >
          <div className="space-y-5 pb-1 pt-1">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-tight">
                  Confirm your purchase
                </h2>
                <p className="text-sm text-muted-foreground">
                  Review your order before you confirm
                </p>
              </div>
            </div>

            {/* Product preview */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card/50 p-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {productImage ? (
                  <Image
                    src={productImage}
                    alt={productName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ShoppingBasketIcon className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 break-words text-sm font-medium normal-case">
                  {productName}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Zap className="h-3 w-3 shrink-0" /> Instant access after
                  purchase
                </p>
              </div>
              {effectiveIsFree ? (
                <span className="shrink-0 rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-semibold text-green-500">
                  Free
                </span>
              ) : (
                <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold">
                  {formatCredits(effectivePrice)}
                  <CoinIcon />
                </span>
              )}
            </div>

            {effectiveIsFree && (
              <p className="text-sm text-muted-foreground">
                This asset is free — no credits will be deducted.
              </p>
            )}

            {errorMessage && (
              <p className="text-sm text-red-500">{errorMessage}</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleConfirmPurchase}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center">
                    Processing
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  </span>
                ) : effectiveIsFree ? (
                  "Get it now"
                ) : (
                  <span className="flex items-center gap-1">
                    Confirm &amp; Pay {formatCredits(effectivePrice)}
                    <CoinIcon size={14} />
                  </span>
                )}
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Secure checkout · Credits are non-refundable
            </p>
          </div>
        </SpaceModal>
      )}

      {/* Guest user modal (Razorpay payment) */}
      <ProductEnrollmentModal
        isOpen={isGuestModalOpen}
        onClose={() => setIsGuestModalOpen(false)}
        product={{
          id: product.id,
          name: (product as any)?.name || "Product",
          price: typeof (product as any).discountedPrice === 'number' && (product as any).discountedPrice >= 0 && (product as any).discountedPrice < (product.price || 0) 
            ? (product as any).discountedPrice 
            : (product.price ?? 0),
          slug: (product as any)?.slug,
          image: productImage,
        }}
      />
    </>
  );
};

export default BuyNowProducts;

