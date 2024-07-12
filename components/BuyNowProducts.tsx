import { useEffect, useState } from "react";
import { toast } from 'sonner';
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import coinImage from '../public/img/coin-png.png';


interface BuyNowProductsProps {
  product: Product;
}
interface Product {
    price: number;
    id:string;
}

const BuyNowProducts = ({ product }: BuyNowProductsProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [user, setUser] = useState('');

  // get the login user
  useEffect(() => {
    fetch(
      `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api/users/me`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          throw new Error("Invalid User Data")
        } else {
          // console.log(data)
          setUser(data?.user)
        }
      });
  }, []);

  const handleBuyNow = () => {
    if (user) {
      setIsModalOpen(true);
    } else {
      toast.error("Please login to Buy Product");
    }
  };



  const handleConfirmPurchase = async () => {

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/purchases/purchaseProduct`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId: product.id,
          }),
        });
  
        const result = await response.json();
  
        if (response.ok) {
          setIsModalOpen(false);
          toast.success('Product Purchase successful!');
        } else {
          throw new Error(result.message);
        }
      } catch (error) {
        toast.error(`An error occurred while purchasing the product`);
      }
  };

  return (
    <>
      <button
        onClick={handleBuyNow}
        className="bg-white w-full text-indigo-600 rounded-md h-10 font-semibold"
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
            The amount of {product.price} 
            <img src={coinImage.src} alt="Coin" style={{ width: '25px', height: '27px' , display:"inline", margin: "0px 4px 4px 2px"}} /> 
             will be deducted from your account for this purchase.
          </p>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
              <Button variant="outline" onClick={handleConfirmPurchase}>
                Confirm
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}
    </>
  );
};

export default BuyNowProducts;
