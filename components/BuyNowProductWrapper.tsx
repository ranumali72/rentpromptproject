'use client'

import { Product } from '@/server/payload-types';
import BuyNowProducts from './BuyNowProducts';

interface BuyNowProductWrapperProps {
  product: Product;

}

const BuyNowProductWrapper = ({ product }:BuyNowProductWrapperProps) => {
  return <BuyNowProducts product={product}  />;
};

export default BuyNowProductWrapper;
