"use client";

import { Product } from "@/server/payload-types";
import { useEffect, useState } from "react";
import { Skeleton } from "./ui/skeleton";
import Link from "next/link";
import { cn, formatPrice } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/constants";
import ImageSlider from "./ImageSlider";
import Image from "next/image";
import { Heart } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";

import { GlowingStarsBackgroundCard } from "./ui/glowing-stars";
import BuyNowProducts from "./BuyNowProducts";
import { toast } from "sonner";

interface ProductListingProps {
  product: Product | null;
  index: number;
  user?: string;
}

const ProductListing = ({ product, index, user }: ProductListingProps) => {
  const validUrls = product?.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(validUrls ? validUrls[0] : "");
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [likes, setLikes] = useState(product?.likes?.length || 0);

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

  const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

  const toggleDescription = () =>
    setIsDescriptionExpanded(!isDescriptionExpanded);

  // New function to handle arrow clicks
  const handleArrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  const affiliate = "https://chatgpt.com/g/g-vQ0i3q0VN-old-payloadcms-buddy";

  // console.log("product", product);
  const isLike = product?.likes?.some((like) => like.id === user?.id) || false;

  // console.log("isLike :", isLike)

  // handle the like and unlike logic
  const handleLikeClick = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/likes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ productId: product.id }),
        }
      );

      const data = await response.json();
      // console.log("like response:", data)

      if (response.ok) {
        setLikes(data.likes);
      } else {
        if (data.error === "User not authenticated") {
          toast.error("please login to like a product");
        }
      }
    } catch (error) {
      console.log("error while liking the product", error);
    }
  };

  // console.log("likes :", product.likes?.length)

  return (
    <>
      <GlowingStarsBackgroundCard>
        <Link
          className={cn(
            "invisible h-full w-full cursor-pointer rounded-t-lg group/main",
            {
              "visible animate-in fade-in-5": isVisible,
            }
          )}
          href={""}
          onClick={() => setIsDrawerOpen(true)}
        >
          <ImageSlider urls={validUrls} onArrowClick={handleArrowClick} />{" "}
          {/* Pass the new prop */}
          <div className="flex flex-col-2 items-start gap-4 md:gap-8 justify-between mt-4">
            {/* Heart Icono */}
            <Heart
              className={`cursor-pointer ${
                isLike ? "text-red-500 fill-red-500" : ""
              }`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleLikeClick;
              }}
            />
            <p className=" px-2 mb-1 z-5 text-sm rounded bg-pink-500 text-white">
              {label}
            </p>
          </div>
          <div className="flex flex-col-2 items-start gap-4 md:gap-8 justify-between mt-1 w-full">
            <div>
              <h3 className="font-medium text-sm md:text-lg">{product.name}</h3>
            </div>
            <div className="flex items-center justify-end rounded-b-lg w-[30%]">
              <p className=" px-2 rounded text-sm bg-primary text-indigo-600">
                {product.price} Coins
              </p>
            </div>
          </div>
          <h3 className="mt-1 font-medium truncate text-xs md:text-sm">
            {product.description}
          </h3>
        </Link>
      </GlowingStarsBackgroundCard>

      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent className="max-h-auto py-4 justify-between">
          <div className="flex flex-col md:flex md:flex-row mx-6 md:mx-20 gap-10">
            <div className="flex flex-col md:flex-row gap-4 md:w-1/2">
              <Image
                src={validUrls[0]}
                className="h-60 w-60 object-cover object-center rounded-lg"
                height="400"
                width="400"
                alt="thumbnail"
              />
              <div className="grid grid-cols-4 md:grid-cols-2 gap-2">
                {validUrls.slice(1).map((imageSrc, index) => (
                  <div key={index} onClick={() => handleImageClick(imageSrc)}>
                    <Image
                      src={imageSrc}
                      className={`w-auto object-cover object-center rounded-lg ${
                        activeImage === imageSrc
                          ? "border-2 border-indigo-500"
                          : ""
                      }`}
                      height="100"
                      width="100"
                      alt="thumbnail"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 md:w-1/2 flex-grow relative">
              <div className="flex justify-between items-center mb-3">
                <DrawerTitle className="text-2xl">{product.name}</DrawerTitle>
                <div className="flex rounded-xl items-center bg-white/30 px-2 py-1 gap-2">
                  <Heart
                    className={`cursor-pointer ${
                      isLike ? "text-red-500 fill-red-500" : ""
                    }`}
                    onClick={handleLikeClick}
                  />
                  <p className="font-bold">
                    {product.likes?.length > 0 ? product?.likes?.length : "0"}
                  </p>
                </div>
              </div>

              <DrawerDescription className="mb-3">
                {isDescriptionExpanded
                  ? product.description
                  : `${product?.description?.substring(0, 150)}...`}
                <span
                  className="cursor-pointer text-gray-300"
                  onClick={toggleDescription}
                >
                  {isDescriptionExpanded ? " Show less" : " Show more"}
                </span>
              </DrawerDescription>
              <DrawerTitle className="mb-3">
                @ {product?.user?.user_name}
              </DrawerTitle>
              <div className="flex justify-between items-center">
                <p className="text-xl font-bold mb-3">{product.price} Coins</p>
                <p>( 1 coin = 1 ₹ )</p>
              </div>

              <p className="pb-20">
                Affiliated to :{" "}
                <a
                  href={affiliate}
                  className="text-green-500 underline"
                  target="_blank"
                >
                  {affiliate.substring(0, 30) + "..."}
                </a>
              </p>
              <div className="flex gap-2 absolute bottom-2 w-full">
                <BuyNowProducts product={product} />
                <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium">
                  <Link href={`/product/${product.id}`}>View Detail</Link>
                </button>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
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
