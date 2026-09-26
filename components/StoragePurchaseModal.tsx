import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogDescription,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { Cross1Icon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSetCoinBalance } from "@/lib/userStore";
import { useUser } from "@/app/context/UserContext";
import Image from "next/image";
export const StoragePurchaseModal = ({
  isOpen,
  onClose,
  onPurchaseSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess: (newLimit: number) => void;
}) => {
  const [selectedOption, setSelectedOption] = useState<20 | 45 | 100>(20);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const router = useRouter();
  const setCoinBalance = useSetCoinBalance();
  const { refreshUser } = useUser();
  const purchaseOptions = [
    { sizeMB: 20, cost: 10 },
    { sizeMB: 45, cost: 20 },
    { sizeMB: 100, cost: 30 },
  ];

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/purchase-storage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ sizeMB: selectedOption }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Purchase failed");
      }

      const data = await response.json();
      toast.success(`Successfully purchased ${selectedOption}MB of storage!`);
      onClose();
      // Fresh profile via the shared UserContext query (also updates `user`
      // for every other component).
      const freshUser = await refreshUser();

      if (!freshUser) {
        console.error("Failed to fetch updated user data");
        return;
      }

      setCoinBalance(freshUser.coinBalance);

      if (onPurchaseSuccess) {
        onPurchaseSuccess((freshUser as any).storageLimitMB);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsPurchasing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-muted/5 p-4 rounded-lg border border-muted/10 text-foreground backdrop-blur-sm" />
        <DialogContent className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md  text-white rounded-lg p-6 shadow-xl focus:outline-none border border-indigo-500">
          <div className="flex justify-between items-center mb-4">
            <DialogTitle className="text-xl font-bold text-secondary-foreground">
              Purchase Additional Storage
            </DialogTitle>
            <DialogClose asChild>
              <button className="text-gray-300 hover:text-white focus:outline-none">
                <Cross1Icon className="h-5 w-5" />
              </button>
            </DialogClose>
          </div>

          <DialogDescription className="mb-4 text-gray-300">
            You&apos;ve reached storage limit. Buy more space to continue saving
            assets.
          </DialogDescription>

          <div className="space-y-3 mb-6">
            {purchaseOptions.map((option) => (
              <div
                key={option.sizeMB}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedOption === option.sizeMB
                    ? "border-yellow-400 bg-indigo-900"
                    : "border-indigo-500 bg-indigo-900 hover:bg-indigo-600"
                }`}
                onClick={() =>
                  setSelectedOption(option.sizeMB as 20 | 45 | 100)
                }
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{option.sizeMB}MB</span>
                  <span className="flex items-center">
                    {option.cost}
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      width={28}
                      height={28}
                      alt="Coin"
                    />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3">
            <DialogClose asChild>
              <Button variant="outline" className="" disabled={isPurchasing}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handlePurchase}
              className="bg-indigo-600 text-white hover:bg-indigo-500 border-indigo-400"
              disabled={isPurchasing}
            >
              Purchase
              {isPurchasing && (
                <Loader2 className="ml-2 h-4 w-4 spin-animation" />
              )}
            </Button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};
