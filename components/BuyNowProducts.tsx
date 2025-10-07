import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useSetCoinBalance } from "@/lib/userStore";
import Image from "next/image";
import { Loader2 } from "lucide-react";

interface BuyNowProductsProps {
  product: Product;
  user: User;
}
interface Product {
  price?: number;
  id: string;
}

interface User {
  coinBalance: number;
  // Add other properties if needed
}

const BuyNowProducts = ({ product, user }: BuyNowProductsProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const setCoinBalance = useSetCoinBalance();

  const router = useRouter();

  const handleBuyNow = () => {
    if (user) {
      if (user.coinBalance >= product.price) {
        setIsModalOpen(true);
      } else {
        toast.error("Insufficient Credits to buy the product");
      }
    } else {
      toast.error("Please login to Buy Product");
    }
  };

  const handleConfirmPurchase = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/purchaseProduct`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
          body: JSON.stringify({
            productId: product.id,
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setLoading(false)
        setIsModalOpen(false);
        toast.success(
          "Product Purchase Successful and Credits have been deducted."
        );
        router.push(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/thank-you?purchaseId=${result.purchase.id}`
        );
      } else {
        setLoading(false)
        toast.error(result.message);
      }

      try {
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, {
          credentials: "include",
        });

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        setCoinBalance(data.data.coinBalance);
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        toast.error("Failed to update balance. Please try again.");
      }
    } catch (error) {
      toast.error(`An error occurred while purchasing the product`);
    }
  };

  return (
    <>
      <button
        onClick={handleBuyNow}
        className="bg-primary text-primary-foreground w-full rounded-md h-10 font-semibold hover:bg-primary/90"
      >
        Buy Now
      </button>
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
              {product?.price === 0 ? (
                "This asset is free and No credits will be deducted for this asset. Confirm your purchase"
              ) : (
                <div>
                  The Assets Price of {product?.price}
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
              )}
            </p>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button variant="outline" onClick={() => setIsModalOpen(false) } disabled={loading}>
                Close
              </Button>
              <Button variant="outline" onClick={handleConfirmPurchase} disabled={loading}>
                {loading ? <span className='flex items-center'>Purchasing <Loader2 className='w-5 h-5 ml-2 spin-animation' /></span> : 'Confirm'}
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}
    </>
  );
};

export default BuyNowProducts;
