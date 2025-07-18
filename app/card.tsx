"use client"

import React, { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, Star } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

// Global Card Component for Products and AI Apps
interface GlobalCardProps {
  // Common fields
  id: string
  name: string
  description: string
  images: string[]
  href: string
  user?: any
  className?: string
  
  // Product-specific fields
  price?: number
  category?: string
  listingCategory?: string
  productCategory?: any
  
  // AI App-specific fields
  modelType?: string
  modelName?: string
  totalCost?: number
  
  // Common optional fields
  isFeatured?: boolean
  likes?: number
  likes_length?: number
  likes_user_id?: string[]
  rating?: number
  isLiked?: boolean

  // Additional details for popup
  creator?: {
    user_name?: string
    id?: string
  }
  createdAt?: string
  tags?: string[]

  // Callbacks
  onLikeClick?: (id: string) => void
  onClick?: () => void
}

const GlobalCard: React.FC<GlobalCardProps> = ({
  id,
  name,
  description,
  images,
  href,
  user,
  className,
  price = 0,
  category,
  listingCategory,
  productCategory,
  modelType,
  modelName,
  totalCost = 0,
  isFeatured = false,
  likes = 0,
  likes_length = 0,
  likes_user_id = [],
  rating,
  isLiked: initialIsLiked = false,
  creator,
  createdAt,
  tags,
  onLikeClick,
  onClick,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isLiked, setIsLiked] = useState(initialIsLiked)
  const [likeCount, setLikeCount] = useState(likes || likes_length || 0)
  const [loading, setLoading] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Determine if this is a product or AI app
  const isProduct = price !== undefined || category || listingCategory || productCategory
  const isAIApp = modelType || modelName || totalCost !== undefined

  // Calculate final price
  const finalPrice = isAIApp ? (totalCost || 0) + (price || 0) : (price || 0)

  // Get category label
  const categoryLabel = Array.isArray(productCategory)
    ? productCategory[0]?.label
    : productCategory?.label || category || listingCategory || ""



  // Process images
  const validImages = images?.map((img: any) => 
    typeof img === "string" ? img : img?.image?.url || img?.url || img
  ).filter(Boolean) || []
  
  const currentImage = validImages[currentImageIndex] || 
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`

  // Check if user has liked this item
  useEffect(() => {
    if (likes_user_id && user?.id) {
      setIsLiked(likes_user_id.includes(user.id))
    }
  }, [likes_user_id, user])



  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!user?.id) {
      toast.error("Please login to like this item")
      return
    }

    setLoading(true)

    try {
      // Determine the correct API endpoint
      const endpoint = isProduct 
        ? `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/likes/${id}`
        : `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/likes/${id}`

      const result = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        credentials: "include",
      })

      if (!result.ok) {
        console.log("Server error. Are you online?", result)
        return
      }

      const body = await result.json()
      setLikeCount(body.likeCount)
      setIsLiked(body.isLikeUpdated)
      
      if (onLikeClick) {
        onLikeClick(id)
      }
    } catch (error) {
      console.error("Error liking item:", error)
      toast.error("Failed to update like")
    } finally {
      setLoading(false)
    }
  }

  const handleCardClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault()
      onClick()
    }
  }

  // Handle mouse enter for hover effect
  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  // Handle mouse leave for hover effect
  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  // Dynamic border color for featured cards
  const getFeaturedBorderClass = () => {
    if (!isFeatured) return ""

    // For products and AI apps, use amber-pink gradient border to match featured tag
    return "border-2 border-amber-500 hover:border-pink-500 shadow-lg shadow-amber-500/20 hover:shadow-pink-500/20"
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        "group relative overflow-hidden rounded-lg bg-white dark:bg-gray-900 transition-all duration-300 cursor-pointer",
        // Default border for non-featured cards
        !isFeatured && "border border-gray-200 dark:border-gray-700 hover:shadow-md",
        // Featured border styling that matches the featured tag colors
        getFeaturedBorderClass(),
        // Hover expansion effect - reduced scale to prevent overflow
        isHovered ? "transform scale-[1.02] z-10 shadow-2xl" : "transform scale-100",
        className
      )}
      onClick={handleCardClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link href={href} className="block">
        {/* Image Container - Reduced height for better look */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg">
          <Image
            src={currentImage}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />

          {/* Rating - Top right like PromptBase */}
          {rating && rating > 0 && (
            <div className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
              <span className="font-medium text-white text-xs">{rating.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            </div>
          )}

          {/* Like Button - Bottom left corner */}
          <button
            onClick={handleLike}
            disabled={loading}
            className={cn(
              "absolute bottom-2 left-2 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200",
              "bg-black/50 backdrop-blur-sm hover:bg-black/70",
              isLiked ? "text-red-400" : "text-white",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            <Heart className={cn("w-3 h-3", isLiked && "fill-red-400")} />
            <span>{likeCount}</span>
          </button>

          {/* Featured Badge - Move to bottom right when like button is present */}
          {isFeatured && (
            <div className="absolute bottom-2 right-2 z-10">
              <span className="text-xs font-bold bg-gradient-to-r from-amber-500 to-pink-500 text-white px-2 py-1 rounded-full shadow-lg">
                FEATURED
              </span>
            </div>
          )}
        </div>

        {/* Content - Compact style with hover expansion */}
        <div className={cn(
          "p-3 transition-all duration-300",
          isHovered ? "pb-4" : ""
        )}>
          {/* Title */}
          <h3 className={cn(
            "font-semibold text-sm mb-1.5 text-card-foreground transition-all duration-300",
            isHovered ? "line-clamp-2 text-base" : "line-clamp-1"
          )}>
            {name}
          </h3>

          {/* Model/Category info */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs px-2 capitalize py-1 rounded-md focus-visible:ring-ring bg-secondary text-muted-foreground hover:bg-secondary/80">
              {modelName || modelType || categoryLabel}
            </span>
          </div>

          {/* Description - Only show on hover */}
          {isHovered && (
            <div className="mb-2 animate-in fade-in duration-300">
              <p className="text-muted-foreground dark:text-gray-300 text-xs leading-relaxed line-clamp-2">
                {description}
              </p>
            </div>
          )}

          {/* Creator Info - Only show on hover */}
          {isHovered && creator?.user_name && (
            <div className="flex items-center gap-1 mb-2 text-xs text-gray-600 dark:text-gray-400 animate-in fade-in duration-300">
              <span>By</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">{creator.user_name}</span>
            </div>
          )}

          {/* Tags - Only show on hover */}
          {isHovered && tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2 animate-in fade-in duration-300">
              {tags.slice(0, 2).map((tag, index) => (
                <span
                  key={index}
                  className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
              {tags.length > 2 && (
                <span className="text-xs text-gray-500">+{tags.length - 2}</span>
              )}
            </div>
          )}

          {/* Date Added - Only show on hover */}
          {isHovered && createdAt && (
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 animate-in fade-in duration-300">
              Added: {new Date(createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
              })}
            </div>
          )}

          {/* Price Tag and Try Now Button */}
          <div className="flex items-center justify-between">
            {/* Price Tag */}
            <div className="flex items-center">
              {finalPrice === 0 ? (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-muted-foreground">
                  FREE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-secondary text-muted-foreground">
                  <span>{finalPrice}</span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={12}
                    height={12}
                  />
                </span>
              )}
            </div>

            {/* Try Now Button - Only show on hover */}
            {isHovered && (
              <Link href={href}>
                <button className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 animate-in fade-in">
                  Try Now
                </button>
              </Link>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}

// Export the GlobalCard component
export { GlobalCard }
export default GlobalCard
