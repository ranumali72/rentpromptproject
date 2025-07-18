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
  const [showPopup, setShowPopup] = useState(false)
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)

  // Determine if this is a product or AI app
  const isProduct = price !== undefined || category || listingCategory || productCategory
  const isAIApp = modelType || modelName || totalCost !== undefined

  // Calculate final price
  const finalPrice = isAIApp ? (totalCost || 0) + (price || 0) : (price || 0)

  // Get category label
  const categoryLabel = Array.isArray(productCategory)
    ? productCategory[0]?.label
    : productCategory?.label || category || listingCategory || ""

  // Get model icon based on type
  const getModelIcon = () => {
    if (modelType === 'image' || modelName?.toLowerCase().includes('midjourney') || modelName?.toLowerCase().includes('dall')) return '🖌️'
    if (modelType === 'text' || modelName?.toLowerCase().includes('gpt') || modelName?.toLowerCase().includes('claude')) return '💭'
    if (modelType === 'video' || modelName?.toLowerCase().includes('sora') || modelName?.toLowerCase().includes('video')) return '🎬'
    if (modelType === 'audio') return '🎵'
    if (modelName?.toLowerCase().includes('midjourney')) return '⛵'
    if (modelName?.toLowerCase().includes('flux')) return '🌲'
    if (modelName?.toLowerCase().includes('veo')) return '✨'
    if (modelName?.toLowerCase().includes('ideogram')) return '💭'
    if (modelName?.toLowerCase().includes('imagen')) return '🖼️'
    return '🤖'
  }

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

  // Handle click outside to close popup
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showPopup && popupRef.current && !popupRef.current.contains(event.target as Node) &&
          cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setShowPopup(false)
      }
    }

    if (showPopup) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showPopup])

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

  // Handle mouse enter for popup
  const handleMouseEnter = (e: React.MouseEvent) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    // Popup dimensions
    const popupWidth = 400
    const popupHeight = 500

    // Calculate popup position
    let x = rect.right + 10 // Default to right side
    let y = rect.top

    // If popup would go off right edge, show on left side
    if (x + popupWidth > viewportWidth) {
      x = rect.left - popupWidth - 10
    }

    // If popup would go off bottom edge, adjust y position
    if (y + popupHeight > viewportHeight) {
      y = Math.max(viewportHeight - popupHeight - 10, 10)
    }

    // If popup would go off top edge, adjust y position
    if (y < 10) {
      y = 10
    }

    // If popup would go off left edge (when showing on left side)
    if (x < 10) {
      // Try to position it on the right again, but with adjusted y
      x = rect.right + 10
      // If still doesn't fit, center it as best as possible
      if (x + popupWidth > viewportWidth) {
        x = Math.max(10, (viewportWidth - popupWidth) / 2)
      }
    }

    setPopupPosition({ x, y })
    setShowPopup(true)
  }

  // Handle mouse leave for popup
  const handleMouseLeave = () => {
    setShowPopup(false)
  }

  // Dynamic border color for featured cards
  const getFeaturedBorderClass = () => {
    if (!isFeatured) return ""

    // For products and AI apps, use amber-pink gradient border to match featured tag
    return "border-2 border-amber-500 hover:border-pink-500 shadow-lg shadow-amber-500/20 hover:shadow-pink-500/20"
  }

  return (
    <>
      <div
        ref={cardRef}
        className={cn(
          "group relative overflow-hidden rounded-lg bg-white dark:bg-gray-900 transition-all duration-200 cursor-pointer",
          // Default border for non-featured cards
          !isFeatured && "border border-gray-200 dark:border-gray-700 hover:shadow-md",
          // Featured border styling that matches the featured tag colors
          getFeaturedBorderClass(),
          className
        )}
        onClick={handleCardClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
      <Link href={href} className="block">
        {/* Image Container - PromptBase exact style */}
        <div className="relative aspect-square overflow-hidden rounded-t-lg">
          <Image
            src={currentImage}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          
          {/* Model Icon - Top left like PromptBase */}
          <div className="absolute top-3 left-3 z-10">
            <span className="text-lg">{getModelIcon()}</span>
          </div>

          {/* Rating - Top right like PromptBase */}
          {rating && rating > 0 && (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
              <span className="font-medium text-white text-xs">{rating.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            </div>
          )}
        </div>

        {/* Content - PromptBase exact style */}
        <div className="p-4">
          {/* Title */}
          <h3 className="font-semibold text-base mb-2 line-clamp-1 text-card-foreground">
            {name}
          </h3>

          {/* Model/Category info */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm px-2 capitalize py-1 rounded-md focus-visible:ring-ring bg-secondary text-muted-foreground hover:bg-secondary/80">
              {modelName || modelType || categoryLabel}
            </span>
          </div>

          {/* Price - Bottom like PromptBase */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-xl font-bold text-gray-900 dark:text-white">
              {finalPrice === 0 ? (
                <span className="text-green-600">FREE</span>
              ) : (
                <>
                  <span>{finalPrice}</span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={16}
                    height={16}
                  />
                </>
              )}
            </div>
            
            {/* Like count */}
            <div className="flex items-center gap-1 text-gray-500">
              <Heart className="w-4 h-4" />
              <span className="text-sm">{likeCount}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>

    {/* Enhanced Popup with Image and Full Details */}
    {showPopup && (
      <div
        ref={popupRef}
        className="fixed z-50 bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden w-[400px] max-h-[500px]"
        style={{
          top: `${popupPosition.y}px`,
          left: `${popupPosition.x}px`,
        }}
      >
        {/* Image Section */}
        <div className="relative h-48 overflow-hidden">
          <Image
            src={currentImage}
            alt={name}
            fill
            className="object-cover"
            sizes="400px"
          />

          {/* Model Icon Overlay */}
          <div className="absolute top-3 left-3 z-10">
            <span className="text-2xl bg-black/50 backdrop-blur-sm rounded-full p-2">{getModelIcon()}</span>
          </div>

          {/* Rating Overlay */}
          {rating && rating > 0 && (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-3 py-1">
              <span className="font-medium text-white text-sm">{rating.toFixed(1)}</span>
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            </div>
          )}

          {/* Featured Badge */}
          {isFeatured && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="text-xs font-bold bg-gradient-to-r from-amber-500 to-pink-500 text-white px-3 py-1 rounded-full shadow-lg">
                FEATURED
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-4">
          {/* Title */}
          <h3 className="text-xl font-bold mb-2 text-secondary-foreground line-clamp-2">{name}</h3>

          {/* Model/Category info */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm px-2 capitalize py-1 rounded-md focus-visible:ring-ring bg-secondary text-muted-foreground hover:bg-secondary/80">
              {modelName || modelType || categoryLabel}
            </span>
          </div>

          {/* Description */}
          <p className="text-muted-foreground dark:text-gray-300 mb-3 text-sm leading-relaxed line-clamp-3">{description}</p>

          {/* Creator Info */}
          {creator?.user_name && (
            <div className="flex items-center gap-2 mb-3 text-sm text-gray-600 dark:text-gray-400">
              <span>By</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">{creator.user_name}</span>
            </div>
          )}

          {/* Tags */}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="text-xs text-gray-500">+{tags.length - 3} more</span>
              )}
            </div>
          )}

          {/* Stats Row */}
          <div className="flex items-center justify-between mb-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                <span>{likeCount} likes</span>
              </div>
              {isAIApp && totalCost > 0 && (
                <div className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                  Cost: {totalCost} credits
                </div>
              )}
            </div>
          </div>

          {/* Date Added */}
          {createdAt && (
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Added: {new Date(createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </div>
          )}

          {/* Price Section */}
          <div className="flex items-center justify-center pt-3 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {finalPrice === 0 ? (
                  <span className="text-green-600 text-xl">FREE</span>
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-xl">{finalPrice}</span>
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      width={20}
                      height={20}
                    />
                  </div>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  )
}

// Export the GlobalCard component
export { GlobalCard }
export default GlobalCard
