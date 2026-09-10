import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";

import { cn } from "@/lib/utils";

// Basic Card Components (keeping existing for compatibility)
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      // Using global CSS border class for consistent card borders
      "rounded-lg card-border bg-card text-card-foreground shadow-sm transition-colors duration-200 ",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-4 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-3 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

// New PromptBase-style Product Card Component
interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category?: string;
  modelType?: string;
  modelName?: string;
  isFeatured?: boolean;
  likes?: number;
  rating?: number;
  isLiked?: boolean;
  href: string;
  user?: any;
  onLikeClick?: (id: string) => void;
  className?: string;
}

const ProductCard = React.forwardRef<HTMLDivElement, ProductCardProps>(
  (
    {
      id,
      name,
      description,
      price,
      images,
      category,
      modelType,
      modelName,
      isFeatured,
      likes = 0,
      rating,
      isLiked = false,
      href,
      user,
      onLikeClick,
      className,
      ...props
    },
    ref,
  ) => {
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [isHovered, setIsHovered] = React.useState(false);

    const validImages = images?.filter(Boolean) || [];
    const currentImage =
      validImages[currentImageIndex] ||
      `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

    const handleImageNavigation = (
      direction: "prev" | "next",
      e: React.MouseEvent,
    ) => {
      e.preventDefault();
      e.stopPropagation();

      if (direction === "prev") {
        setCurrentImageIndex((prev) =>
          prev === 0 ? validImages.length - 1 : prev - 1,
        );
      } else {
        setCurrentImageIndex((prev) =>
          prev === validImages.length - 1 ? 0 : prev + 1,
        );
      }
    };

    const handleLike = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onLikeClick?.(id);
    };

    // Dynamic border color for featured cards
    const getFeaturedBorderClass = () => {
      if (!isFeatured) return "card-border";

      // For featured cards, use amber-pink gradient border to match featured tag
      return "border-2 border-amber-500 hover:border-pink-500 shadow-lg shadow-amber-500/20 hover:shadow-pink-500/20";
    };

    return (
      <div
        ref={ref}
        className={cn(
          "group relative overflow-hidden rounded-lg bg-card hover:shadow-lg transition-all duration-300 cursor-pointer",
          getFeaturedBorderClass(),
          className,
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        <Link href={href} className="block">
          {/* Featured Badge */}
          {isFeatured && (
            <div className="absolute top-2 left-2 z-20">
              <div className="bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg">
                FEATURED
              </div>
            </div>
          )}

          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden">
            <Image
              src={currentImage}
              alt={name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />

            {/* Image Navigation */}
            {validImages.length > 1 && isHovered && (
              <>
                <button
                  onClick={(e) => handleImageNavigation("prev", e)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-all duration-200"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  onClick={(e) => handleImageNavigation("next", e)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-all duration-200"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </>
            )}

            {/* Bottom overlay with likes and rating */}
            <div className="absolute bottom-2 left-2 flex items-center gap-2">
              {/* Like button */}
              <button
                onClick={handleLike}
                className="flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1 text-white text-sm hover:bg-black/70 transition-colors"
              >
                <Heart
                  className={cn(
                    "w-3 h-3",
                    isLiked && "fill-red-500 text-red-500",
                  )}
                />
                <span>{likes}</span>
              </button>

              {/* Rating */}
              {rating && rating > 0 && (
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1 text-white text-sm">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span>{rating.toFixed(1)}</span>
                </div>
              )}
            </div>

            {/* Price badge */}
            <div className="absolute top-2 right-2">
              <div
                className={cn(
                  "px-2 py-1 rounded text-xs font-bold flex items-center gap-1",
                  price === 0
                    ? "bg-green-500 text-white"
                    : "bg-white/90 text-gray-900",
                )}
              >
                {price === 0 ? (
                  "FREE"
                ) : (
                  <>
                    <span>{price}</span>
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      width={12}
                      height={12}
                    />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Category/Model tags */}
            <div className="flex items-center justify-between mb-2">
              {modelType && (
                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded uppercase">
                  {modelType}
                </span>
              )}
              {modelName && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded border">
                  {modelName}
                </span>
              )}
              {category && !modelType && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                  {category}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
              {name}
            </h3>

            {/* Description */}
            <p className="text-xs text-muted-foreground line-clamp-2">
              {description}
            </p>
          </div>
        </Link>
      </div>
    );
  },
);
ProductCard.displayName = "ProductCard";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  ProductCard,
};
