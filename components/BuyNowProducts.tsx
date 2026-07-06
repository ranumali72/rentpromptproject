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

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const productPrice =
      typeof (product as any).discountedPrice === "number"
        ? (product as any).discountedPrice
        : (product.price ?? 0);

    // Meta catalogue AddToCart — buy-intent signal for the catalogue match.
    // content_ids MUST equal this product's EXISTING Content ID in the Meta
    // catalogue (metaContentId, e.g. RP014). Fire only when set, so only
    // products send events (no catalogue changes → running ads untouched).
    const metaContentId = (product as any).metaContentId as string | undefined;
    if (metaContentId) {
      metaAddToCart({
        contentIds: [metaContentId],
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
        <span className="relative z-10 flex items-center gap-2">Buy Now</span>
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
          <div className="space-y-3 py-2 pb-2">
            <p className="text-2xl font-bold">
              {(() => {
                const effectivePrice = typeof (product as any).discountedPrice === 'number' && (product as any).discountedPrice >= 0 && (product as any).discountedPrice < (product.price || 0) 
                  ? (product as any).discountedPrice 
                  : (product.price ?? 0);
                
                return effectivePrice === 0 ? (
                  "This asset is free and No credits will be deducted for this asset. Confirm your purchase"
                ) : (
                  <div>
                    The Assets Price of {effectivePrice}
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      style={{
                        width: "25px",
                        height: "27px",
                        display: "inline",
                        margin: "0px 4px 4px 2px",
                      }}
                      width={25}
                      height={27}
                    />
                    Credits will be deducted from your account for this purchase.
                  </div>
                );
              })()}
            </p>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                disabled={loading}
              >
                Close
              </Button>
              <Button
                variant="outline"
                onClick={handleConfirmPurchase}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center">
                    Purchasing{" "}
                    <Loader2 className="w-5 h-5 ml-2 spin-animation" />
                  </span>
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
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

