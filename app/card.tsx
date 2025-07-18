"use client"

import React, { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
  const [isExpanded, setIsExpanded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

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

  // Handle click outside to close expanded card
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isExpanded && cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setIsExpanded(false)
      }
    }

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isExpanded])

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
    e.preventDefault()
    e.stopPropagation()

    if (onClick) {
      // If there's a custom onClick handler (like in RappReel), use it
      onClick()
    } else {
      // Otherwise, navigate directly to the href (for ProductReel and others)
      router.push(href)
    }
  }

  // Handle mouse enter for card expansion
  const handleMouseEnter = (e: React.MouseEvent) => {
    // Check card position to avoid cutting off at edges
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect()
      const headerHeight = 80 // Approximate header height
      const viewportWidth = window.innerWidth
      const cardWidth = rect.width
      const expandedWidth = cardWidth * 1.1 // 10% expansion

      // Check horizontal position for left/right edge cards
      if (rect.left < 20) {
        // Card is at left edge, expand to the right and add margin
        cardRef.current.style.transformOrigin = 'left center'
        cardRef.current.style.marginLeft = '10px'
      } else if (rect.right + (expandedWidth - cardWidth) > viewportWidth - 20) {
        // Card is near right edge, expand to the left and add margin
        cardRef.current.style.transformOrigin = 'right center'
        cardRef.current.style.marginRight = '10px'
      } else if (rect.top < headerHeight + 50) {
        // Card is near top, expand downward
        cardRef.current.style.transformOrigin = 'center top'
      } else {
        // Normal expansion from center
        cardRef.current.style.transformOrigin = 'center center'
      }
    }
    setIsExpanded(true)
  }

  // Handle mouse leave for popup
  const handleMouseLeave = () => {
    // Reset any applied margins and transform origin
    if (cardRef.current) {
      cardRef.current.style.marginLeft = ''
      cardRef.current.style.marginRight = ''
      cardRef.current.style.transformOrigin = 'center center'
    }
    setIsExpanded(false)
  }

  // Dynamic border color for featured cards
  const getFeaturedBorderClass = () => {
    if (!isFeatured) return ""

    // For products and AI apps, use amber-pink gradient border to match featured tag
    return "border-2 border-amber-500 hover:border-pink-500 shadow-lg shadow-amber-500/20 hover:shadow-pink-500/20"
  }

  return (
    <div className="relative p-2">
      <div
        ref={cardRef}
        className={cn(
          "group relative overflow-visible rounded-lg bg-card border border-border transition-all duration-500 cursor-pointer",
          // Expansion styling - only width expansion, same height as original card
          isExpanded ? "scale-x-110 scale-y-100 z-30 shadow-2xl border-primary transform-gpu rounded-lg" : "hover:shadow-md hover:scale-105",
          // Featured border styling that matches the featured tag colors
          getFeaturedBorderClass(),
          className
        )}
        style={{
          transformOrigin: 'center center',
          position: isExpanded ? 'relative' : 'relative'
        }}
        onClick={handleCardClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Image Container - Adjusted aspect ratio for better marketplace layout */}
        <div className={`relative overflow-hidden rounded-t-lg transition-all duration-500 ${
          isExpanded ? 'aspect-[6/5]' : 'aspect-[4/3]'
        }`}>
          <Link href={href} className="block w-full h-full">
            <Image
              src={currentImage}
              alt={name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </Link>

          {/* Rating - Top right like PromptBase */}
          {rating && rating > 0 && (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
              <span className="font-medium text-white text-xs">{rating.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            </div>
          )}

          {/* Like button - Bottom left corner */}
          <button
            onClick={handleLike}
            disabled={loading}
            className="absolute bottom-3 left-3 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1 hover:bg-black/70 transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isLiked ? 'fill-red-500 text-red-500' : 'text-white hover:text-red-400'
              }`}
            />
            <span className="text-white text-xs font-medium">{likeCount}</span>
          </button>
        </div>

        {/* Content - Enhanced with expansion */}
        <div className={`p-3 transition-all duration-500 rounded-b-lg ${isExpanded ? 'bg-card/95 backdrop-blur-sm' : ''}`}>
          <Link href={href} className="block">
            {/* Title - Compact for marketplace */}
            <h3 className={`font-semibold text-sm mb-1.5 text-card-foreground transition-all duration-300 ${
              isExpanded ? 'line-clamp-none text-base' : 'line-clamp-1'
            }`}>
              {name}
            </h3>

            {/* Model/Category info */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs px-1.5 capitalize py-0.5 rounded focus-visible:ring-ring bg-secondary/80 text-muted-foreground hover:bg-secondary">
                {(modelName || modelType || categoryLabel)?.length > 12
                  ? (modelName || modelType || categoryLabel)?.substring(0, 12) + '...'
                  : (modelName || modelType || categoryLabel)}
              </span>
            </div>
          </Link>

          {/* Description - Only show when expanded */}
          {isExpanded && description && (
            <div className="mb-1 space-y-1 bg-secondary/10 rounded-lg p-2">
              <p className="text-muted-foreground text-xs leading-tight line-clamp-3">
                {description}
              </p>

              {/* Ultra compact layout for same height */}
              <div className="space-y-1">
                {/* Creator Info - Inline */}
                {creator?.user_name && (
                  <div className="text-xs bg-secondary/30 rounded px-2 py-1">
                    <span className="text-muted-foreground">By </span>
                    <span className="font-medium text-card-foreground">{creator.user_name}</span>
                  </div>
                )}

                {/* Tags and Stats in horizontal layout */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  {/* Tags - Smaller for marketplace */}
                  {tags && tags.length > 0 && (
                    <div className="flex flex-wrap gap-0.5 flex-1">
                      {tags.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="text-[10px] bg-accent/60 text-accent-foreground px-1 py-0.5 rounded border border-border/50"
                        >
                          {tag.length > 8 ? tag.substring(0, 8) + '...' : tag}
                        </span>
                      ))}
                      {tags.length > 2 && (
                        <span className="text-[10px] text-muted-foreground bg-muted/40 px-1 py-0.5 rounded">+{tags.length - 2}</span>
                      )}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex items-center gap-2">
                    {rating && rating > 0 && (
                      <div className="flex items-center gap-1 bg-secondary/30 rounded px-1 py-0.5">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-card-foreground font-medium text-xs">{rating.toFixed(1)}</span>
                      </div>
                    )}
                    {isAIApp && totalCost > 0 && (
                      <div className="text-xs bg-primary/20 text-primary-foreground px-1 py-0.5 rounded-md border border-primary/30">
                        {totalCost}c
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Price and Stats - Compact layout */}
          <div className={`flex items-center justify-between rounded-b-lg ${isExpanded ? 'mt-1.5 bg-card/50 p-1.5 -m-1.5' : ''}`}>
            <div className="flex items-center gap-1">
              {finalPrice === 0 ? (
                <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/30 font-medium">
                  FREE
                </span>
              ) : (
                <div className="flex items-center gap-0.5 text-[10px] bg-accent/80 text-accent-foreground px-1.5 py-0.5 rounded border border-border font-medium">
                  <span>{finalPrice}</span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={10}
                    height={10}
                  />
                </div>
              )}
            </div>

            {/* Try Now Button - Only show on hover */}
            <button
              onClick={handleCardClick}
              className="text-[10px] bg-primary/90 hover:bg-primary text-primary-foreground px-2 py-0.5 rounded border border-primary/30 font-medium transition-all hover:scale-105 transform duration-200 opacity-0 group-hover:opacity-100"
            >
              Try Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Export the GlobalCard component
export { GlobalCard }
export default GlobalCard
