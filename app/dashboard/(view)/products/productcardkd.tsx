"use client";

import React, { memo, useCallback, useMemo } from "react";
import Image from "next/image";
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import { Badge } from "@/components/ui/badge";
import { Link, Pencil } from "lucide-react";
import ImageSlider from "@/components/ImageSlider";
import ActionBtn from "@/components/ui/dashboard/actionbtn";
import { getStatusColorClass } from "@/lib/utils";
import { Product } from "@/types";

interface ProductCardProps {
  product: any;
  onBellClick: (e: React.MouseEvent, review: string) => void;
  onArrowClick: (e: React.MouseEvent) => void;
  onProductClick: (slug: string) => void;
  onDeleteSuccess: (deletedId: string) => void;
}

export const ProductCard = memo(
  ({
    product,
    onBellClick,
    onArrowClick,
    onProductClick,
    onDeleteSuccess,
  }: ProductCardProps) => {
    // ✅ Safe formatted date
    const formattedDate = useMemo(() => {
      if (!product?.createdAt) return "Unknown date";
      try {
        return new Date(product.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      } catch {
        return "Invalid date";
      }
    }, [product.createdAt]);

    // ✅ Safely extract all possible image URLs
    const imageUrls = useMemo(() => {
      if (!product?.images || !Array.isArray(product.images)) return [];
      return product.images
        .map((img) => {
          if (typeof img === "string") return img;
          if (img?.image?.url) return img.image.url;
          if (img?.url) return img.url;
          return null;
        })
        .filter(Boolean) as string[];
    }, [product.images]);
    // ✅ Clean filename text
    const cleanFilename = (filename: string) =>
      filename?.replace(/[^\x20-\x7E]/g, "") || "Unnamed File";

    // ✅ Fallback image if no valid URLs exist
    const validImageUrls =
      imageUrls.length > 0 ? imageUrls : ["/images/no-image.png"];

    const truncatedName = useMemo(
      () =>
        product.name
          ? product.name.length > 45
            ? `${product.name.substring(0, 45)}...`
            : product.name
          : "No name available",
      [product.name],
    );
    const truncatedDescription = useMemo(
      () =>
        product.description
          ? product.description.length > 250
            ? `${product.description.substring(0, 250)}...`
            : product.description
          : "No description available",
      [product.description],
    );

    const statusColorClass = useMemo(
      () => getStatusColorClass(product.approvedForSale, "approvedForSale"),
      [product.approvedForSale],
    );

    // ✅ Show discounted price (with original struck through) when a valid discount exists
    const hasDiscount = useMemo(
      () =>
        typeof product.discountedPrice === "number" &&
        product.discountedPrice >= 0 &&
        product.discountedPrice < (product.price ?? 0),
      [product.discountedPrice, product.price],
    );

    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest(".prevent-navigation")) {
          onProductClick(product.slug);
        }
      },
      [product.slug, onProductClick],
    );

    return (
      <article
        className="md:flex items-center bg-card border card-border rounded-lg shadow-md overflow-hidden md:h-60 md:mx-6 cursor-pointer"
        onClick={handleClick}
      >
        {/* Left Image Section */}
        <div className="md:w-1/4">
          <ImageSlider urls={validImageUrls} onArrowClick={onArrowClick} />
        </div>

        {/* Right Content Section */}
        <div className="md:w-3/4 p-5 text-card-foreground">
          <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
            <span>{formattedDate}</span>
            <div className="flex gap-2 items-center">
              {/* Dropdown Actions */}
              <div className="relative group">
                <button
                  className="p-2 text-card-foreground hover:bg-accent/40 rounded-full focus:outline-none"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DotsHorizontalIcon className="h-5 w-5 text-muted-foreground" />
                </button>
                <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-popover text-popover-foreground rounded-lg shadow-lg z-20 border border-border">
                  <Link
                    // prefetch
                    href={`/dashboard/create/product?Id=${product.id}`}
                    className="flex items-center p-2 hover:bg-accent/30 rounded-t-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Pencil className="text-muted-foreground h-4 w-4 mr-2" />
                    Edit
                  </Link>

                  <div className="flex items-center space-x-2 hover:bg-accent/30 rounded-b-lg">
                    <ActionBtn
                      slug={product.id}
                      collectionName="products"
                      pageName="product"
                      className="flex gap-2 items-center prevent-navigation w-full p-2"
                      onClick={(e) => e.stopPropagation()}
                      onDeleteSuccess={() => onDeleteSuccess(product.id)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Name & Description */}
          <h2 className="text-lg font-semibold mb-2 break-words capitalize">
            {truncatedName}
          </h2>
          <p className="text-sm text-muted-foreground mb-4 break-words whitespace-pre-wrap">
            {truncatedDescription}
          </p>

          {/* Category, Price & Status */}
          <div className="flex justify-between items-center gap-4 text-base font-medium text-muted-foreground">
            <div className="flex items-center gap-3">
              <Badge className="bg-secondary text-secondary-foreground flex items-center gap-1 py-0.5 px-2 rounded-lg">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={20}
                  height={20}
                  loading="lazy"
                />
                {hasDiscount ? (
                  <span className="flex items-center gap-1.5">
                    <span className="font-bold">{product.discountedPrice}</span>
                    <span className="line-through text-muted-foreground text-sm font-medium opacity-80">
                      {product.price}
                    </span>
                  </span>
                ) : (
                  <span className="font-bold">{product.price ?? 0}</span>
                )}
              </Badge>

              {product.productCategory?.label && (
                <Badge className="bg-secondary text-secondary-foreground text-sm font-medium py-1 px-2 rounded-lg">
                  {product.productCategory.label}
                </Badge>
              )}

              {/* {product.product_type && (
                <Badge className="bg-primary text-primary-foreground text-sm font-medium py-1 px-2 rounded-lg">
                  {product.product_type.charAt(0).toUpperCase() +
                    product.product_type.slice(1)}
                </Badge>
              )} */}
            </div>

            <Badge className={`${statusColorClass} px-3 py-1 rounded-md`}>
              {product.approvedForSale
                ? product.approvedForSale.charAt(0).toUpperCase() +
                  product.approvedForSale.slice(1)
                : "Unknown Status"}
            </Badge>
          </div>
        </div>
      </article>
    );
  },
);

export default ProductCard;
