'use client'

import { Product} from '@/server/payload-types';
import BuyNowProducts from './BuyNowProducts';

interface BuyNowProductWrapperProps {
  product: Product;
  user: any;
}

const BuyNowProductWrapper = ({ product , user}:BuyNowProductWrapperProps) => {
  return <BuyNowProducts product={product}  user={user}/>;
};

export default BuyNowProductWrapper;
