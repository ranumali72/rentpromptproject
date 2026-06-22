import React, { useState } from 'react'
import { Share2, Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

interface ShareResultButtonProps {
  targetImageUrl: string
  userImageUrl: string
  score: number
  rank?: string
}

export default function ShareResultButton({ targetImageUrl, userImageUrl, score, rank }: ShareResultButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  const shareText = `I just scored ${score}%${rank ? ` and ranked ${rank}` : ''} on the RentPrompts 'Say What You See' AI Challenge! Can you beat my score? 🚀\n\nPlay here: https://rentprompts.com/ai-games/say-what-you-see`

  const generateAndDownloadImage = async () => {
    setIsGenerating(true)
    try {
      // Check if user is on Mobile
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

      // Desktop: open the native share dialog with text only (no image).
      // Skipping files avoids the OS-clipboard limitation and lets the user
      // pick where to share directly.
      if (!isMobile) {
        const textShareData = {
          title: 'Say What You See - AI Challenge',
          text: shareText,
          url: 'https://rentprompts.com/ai-games/say-what-you-see',
        }
        if (navigator.share) {
          try {
            await navigator.share(textShareData)
          } catch (shareError: any) {
            if (shareError.name === 'AbortError') return
            // Fall back to clipboard if the share dialog fails
            await navigator.clipboard.writeText(shareText)
            toast.success("Link copied to clipboard! Paste it anywhere to share.", { duration: 5000 })
          }
        } else {
          await navigator.clipboard.writeText(shareText)
          toast.success("Link copied to clipboard! Paste it anywhere to share.", { duration: 5000 })
        }
        return
      }

      const canvas = document.createElement('canvas')
      // High resolution for social media (e.g. 1200x630 is standard OG image, but square is good for Insta)
      canvas.width = 1080
      canvas.height = 1080
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error("Canvas not supported")

      // Background
      ctx.fillStyle = '#0a0414'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Gradient overlay
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      gradient.addColorStop(0, '#8b5cf633') // Violet
      gradient.addColorStop(1, '#00000000')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Load Images using Next.js Image Proxy to bypass CORS!
      const loadImage = (originalUrl: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve(img)
          img.onerror = () => reject(new Error("Failed to load image"))
          // Proxy through Next.js to avoid canvas CORS tainting
          const proxiedUrl = `/_next/image?url=${encodeURIComponent(originalUrl)}&w=1080&q=75`
          img.src = proxiedUrl
        })
      }

      const [targetImg, userImg] = await Promise.all([
        loadImage(targetImageUrl),
        loadImage(userImageUrl)
      ])

      // Draw Images side by side (with some padding)
      const pad = 60
      const imgWidth = (canvas.width - (pad * 3)) / 2
      const imgHeight = imgWidth // Square crop

      const drawImageCover = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
        const aspect = img.width / img.height
        let sx = 0, sy = 0, sw = img.width, sh = img.height
        if (aspect > 1) { // Landscape
          sw = img.height
          sx = (img.width - img.height) / 2
        } else if (aspect < 1) { // Portrait
          sh = img.width
          sy = (img.height - img.width) / 2
        }
        
        // Rounded corners effect via clipping
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(x, y, w, h, 30)
        ctx.clip()
        ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
        ctx.restore()
      }

      // Draw Target
      drawImageCover(targetImg, pad, 300, imgWidth, imgHeight)
      
      // Draw User
      drawImageCover(userImg, pad * 2 + imgWidth, 300, imgWidth, imgHeight)

      // VS Badge
      ctx.fillStyle = '#8b5cf6'
      ctx.beginPath()
      ctx.arc(canvas.width / 2, 300 + imgHeight / 2, 45, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 36px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('VS', canvas.width / 2, 300 + imgHeight / 2)

      // Texts
      ctx.fillStyle = '#ffffff'
      ctx.textAlign = 'center'
      
      // Title
      ctx.font = '900 72px sans-serif'
      ctx.fillText('Say What You See', canvas.width / 2, 120)
      
      // Subtitle
      ctx.fillStyle = '#a78bfa'
      ctx.font = 'bold 36px sans-serif'
      ctx.fillText('AI Image Prompting Challenge', canvas.width / 2, 180)

      // Labels
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 28px sans-serif'
      ctx.fillText('TARGET', pad + imgWidth/2, 300 + imgHeight + 50)
      ctx.fillText('MY GENERATION', pad*2 + imgWidth + imgWidth/2, 300 + imgHeight + 50)

      // Score
      ctx.fillStyle = '#4ade80'
      ctx.font = '900 100px sans-serif'
      ctx.fillText(`${score}%`, canvas.width / 2, 900)
      
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 30px sans-serif'
      ctx.fillText('SIMILARITY SCORE', canvas.width / 2, 980)

      // Export (PNG is strictly required for clipboard API)
      const dataUrl = canvas.toDataURL('image/png')
      
      // Convert to Blob
      const response = await fetch(dataUrl)
      const blob = await response.blob()
      const file = new File([blob], `RentPrompts-Result-${score}.png`, { type: 'image/png' })

      const shareData = {
        title: 'Say What You See - AI Challenge',
        text: shareText,
        url: 'https://rentprompts.com/ai-games/say-what-you-see',
        files: [file],
      }

      // Mobile: native share with the generated image
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share(shareData)
          // Mobile share promises resolve after the share UI closes
          toast.success("Result shared successfully!")
        } catch (shareError: any) {
          if (shareError.name === 'AbortError') return
          throw shareError
        }
      } else {
        // Fallback if native file sharing is unavailable: copy text + download image
        try {
          await navigator.clipboard.writeText(shareText)
          toast.success("Link copied! Attach the downloaded image and paste the text.", { duration: 5000 })
        } catch (err) {
          console.error("Clipboard write failed", err)
          toast.success("Image downloaded to your device!", { duration: 4000 })
        }

        // Download the Image
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = `RentPrompts-Result-${score}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }

    } catch (error) {
      console.error(error)
      toast.error("Sharing failed. Try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      onClick={generateAndDownloadImage}
      disabled={isGenerating}
      variant="outline"
      size="lg"
      className="transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:flex-1 max-md:px-2 max-md:text-xs max-md:h-10 gap-1"
    >
      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4 text-pink-400" />}
      Share Result
      <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
    </Button>
  )
}
