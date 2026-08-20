"use client";

import { Product, User } from "@/server/payload-types";
import BuyNowProducts from "./BuyNowProducts";

export type BuyNowButtonSize = "xl" | "lg" | "md" | "sm" | "fit";

interface BuyNowProductWrapperProps {
  product: Partial<Product> | Product;
  user: User | null;
  size?: BuyNowButtonSize;
  className?: string;
  icon?: Boolean;
  mobileLabel?: string;
}

const BuyNowProductWrapper = ({
  product,
  user,
  size = "lg",
  className,
  icon,
  mobileLabel,
}: BuyNowProductWrapperProps) => {
  return (
    <BuyNowProducts
      product={product}
      user={user}
      size={size}
      className={className}
      icon
      mobileLabel={mobileLabel}
    />
  );
};

export default BuyNowProductWrapper;
