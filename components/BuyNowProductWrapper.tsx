'use client';

import { Product, User } from '@/server/payload-types';
import BuyNowProducts from './BuyNowProducts';

export type BuyNowButtonSize = "lg" | "md" | "sm";

interface BuyNowProductWrapperProps {
  product: Product;
  user: User | null;
  size?: BuyNowButtonSize;
  className?: string;
}

const BuyNowProductWrapper = ({ product, user, size = "lg", className }: BuyNowProductWrapperProps) => {
  return <BuyNowProducts product={product} user={user} size={size} className={className} />;
};

export default BuyNowProductWrapper;
