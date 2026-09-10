"use client";

import ShareButton from "@/components/ui/ShareButton";

interface ProductShareButtonProps {
  productName: string;
  productUrl: string;
  productImage?: string;
  className?: string;
  showTextOnMobile?: boolean;
}

const ProductShareButton = ({
  productName,
  productUrl,
  className,
  showTextOnMobile,
}: ProductShareButtonProps) => {
  return (
    <ShareButton 
      title={productName} 
      url={productUrl} 
      headerText="Share this product"
      className={className}
      showTextOnMobile={showTextOnMobile}
    />
  );
};

export default ProductShareButton;
