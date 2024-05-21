"use client";

import { Product } from "@/server/payload-types";
import { useEffect, useState } from "react";
import { Skeleton } from "./ui/skeleton";
import Link from "next/link";
import { cn, formatPrice } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/constants";
import ImageSlider from "./ImageSlider";

import {
  GlowingStarsBackgroundCard,
  GlowingStarsDescription,
  GlowingStarsTitle,
} from "./ui/glowing-stars";

interface ProductListingProps {
  product: Product | null;
  index: number;
  
}

const ProductListing = ({ product, index }: ProductListingProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, index * 75);

    return () => clearTimeout(timer);
  }, [index]);

  if (!product || !isVisible) return <ProductPlaceholder />;

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

 
  if (isVisible && product) {
    return (
      <GlowingStarsBackgroundCard>
      <Link
        className={cn(
          'invisible h-full w-full cursor-pointer rounded-t-lg group/main',
          {
            'visible animate-in fade-in-5': isVisible,
          }
        )}
        href={`/product/${product.id}`}>

          <ImageSlider urls={validUrls} />
          {/* <div className='flex w-full rounded-b-lg justify-between items-end bg-primary'>
            <p className=' w-auto px-2 rounded-tr-[8px] z-5 text-md bg-pink-500 text-primary-foreground'>
            {label}
            </p>
            <p className=' w-auto px-2 rounded-br-lg text-md bg-primary text-primary-foreground'>
            {product.price && formatPrice(product.price)}
          </p>
          </div>
          <h3 className='mt-1 font-medium text-md'>
            {product.name}
          </h3>
          <h3 className='mt-1 font-medium text-sm'>
            {product.description}
          </h3> */}

<div className="flex flex-col-2 items-start gap-4 md:gap-8 justify-between mt-4">
          <div>
            <h3 className="font-medium text-sm md:text-lg">{product.name}</h3>
            
          </div>
          <div className="mt-1 items-center justify-end rounded-b-lg">
            <p className=" px-2 mb-1 z-5 text-sm rounded bg-pink-500 text-white">
              {label}
            </p>
            <p className=" px-2 rounded text-sm bg-primary text-indigo-600">
              {product.price && formatPrice(product.price)}
              
            </p>
          </div>
          
        </div>
        <h3 className="mt-1 font-medium truncate text-xs md:text-sm">{product.description}</h3>

      </Link>
      </GlowingStarsBackgroundCard>


      // <div className="bg-black p-4 md:w:60 rounded-lg">
      //   <Link
      //   className={cn(
      //     "invisible h-full w-full cursor-pointer rounded-t-lg group/main",
      //     {
      //       "visible animate-in fade-in-5": isVisible,
      //     }
      //   )}
      //   href={`/product/${product.id}`}
      // >
      //   <ImageSlider urls={validUrls} />
        // <div className="flex flex-col-2 items-start gap-4 justify-between mt-4">
        //   <div>
        //     <h3 className="mt-1 font-medium text-sm">{product.name}</h3>
        //     <h3 className="mt-1 font-medium tex-wrap text-overflow-hidden text-xs">{product.description}</h3>
        //   </div>
        //   <div className="block items-center justify-end rounded-b-lg">
        //     <p className=" px-2  z-5 text-sm bg-pink-500 text-primary-foreground">
        //       {label}
        //     </p>
        //     <p className=" px-2 rounded-br-lg text-sm bg-primary text-primary-foreground">
        //       {product.price && formatPrice(product.price)}
        //     </p>
        //   </div>
        // </div>
      // </Link>
      // </div>
    );
  }
};

const ProductPlaceholder = () => {
  return (
    <div className="flex flex-col w-full">
      <div className="relative bg-zinc-100 aspect-square w-full overflow-hidden rounded-xl">
        <Skeleton className="h-full w-full" />
      </div>
      <Skeleton className="mt-4 w-2/3 h-4 rounded-lg" />
      <Skeleton className="mt-2 w-full h-8 rounded-lg" />
    </div>
  );
};

export default ProductListing;
