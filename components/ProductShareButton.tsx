"use client";

import ShareButton from "@/components/ui/ShareButton";

interface ProductShareButtonProps {
  productName: string;
  productUrl: string;
  productImage?: string;
}

const ProductShareButton = ({
  productName,
  productUrl,
}: ProductShareButtonProps) => {
  return (
    <ShareButton 
      title={productName} 
      url={productUrl} 
      headerText="Share this product" 
    />
  );
};

export default ProductShareButton;
