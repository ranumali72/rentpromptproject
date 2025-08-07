



import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogDescription, DialogClose, DialogTitle } from "@/components/ui/dialog";
import { Cross1Icon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import coinImage from "../public/img/coin-png.png";
import { useRouter } from "next/navigation";

export const StoragePurchaseModal = ({ 
  isOpen, 
  onClose, 
  onPurchaseSuccess 
}: {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess: (newLimit: number) => void;
}) => {
  const [selectedOption, setSelectedOption] = useState<20 | 45 | 100>(20);
  const [isPurchasing, setIsPurchasing] = useState(false);
 const router = useRouter();
  const purchaseOptions = [
    { sizeMB: 20, cost: 10 },
    { sizeMB: 45, cost: 20 },
    { sizeMB: 100, cost: 30 }
  ];

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/purchase-storage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sizeMB: selectedOption }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Purchase failed');
      }

      const data = await response.json();
      onPurchaseSuccess(data.newLimit);
      toast.success(`Successfully purchased ${selectedOption}MB of storage!`);
      onClose();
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
        <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        <DialogContent className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-indigo-700 text-white rounded-lg p-6 shadow-xl focus:outline-none border border-indigo-500">
          <div className="flex justify-between items-center mb-4">
            <DialogTitle className="text-xl font-bold text-yellow-300">
              Purchase Additional Storage
            </DialogTitle>
            <DialogClose asChild>
              <button className="text-gray-300 hover:text-white focus:outline-none">
                <Cross1Icon className="h-5 w-5" />
              </button>
            </DialogClose>
          </div>

          <DialogDescription className="mb-4 text-gray-300">
            You've reached your storage limit. Buy more space to continue saving assets.
          </DialogDescription>
          
          <div className="space-y-3 mb-6">
            {purchaseOptions.map((option) => (
              <div 
                key={option.sizeMB}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedOption === option.sizeMB 
                    ? 'border-yellow-400 bg-indigo-600' 
                    : 'border-indigo-500 bg-indigo-600 hover:bg-indigo-500'
                }`}
                onClick={() => setSelectedOption(option.sizeMB as 20 | 45 | 100)}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{option.sizeMB}MB</span>
                  <span className="flex items-center">
                    {option.cost} 
                    <img 
                      src={coinImage.src}
                      alt="Coins" 
                      className="w-4 h-4 ml-1"
                    />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3">
            <DialogClose asChild>
              <Button 
                variant="outline"
                className="bg-indigo-600 text-white hover:bg-indigo-500 border-indigo-400"
                disabled={isPurchasing}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button 
              onClick={handlePurchase}
              className="bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 text-white"
              disabled={isPurchasing}
            >
              {isPurchasing ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : 'Purchase'}
            </Button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};
