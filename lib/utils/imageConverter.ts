export interface ConvertedImage {
  blob: Blob
  filename: string
  width: number
  height: number
}

// The support probe allocates a canvas and serialises a data URL — the result can't change
// within a session, so do it once instead of on every conversion.
let webPSupport: boolean | null = null
function supportsWebP(): boolean {
  if (webPSupport !== null) return webPSupport
  const testCanvas = document.createElement('canvas')
  testCanvas.width = 1
  testCanvas.height = 1
  webPSupport = testCanvas.toDataURL('image/webp').startsWith('data:image/webp')
  return webPSupport
}

/** Longest-edge cap, preserving aspect ratio. Returns the original dimensions untouched
 * when no cap is set or the image already fits. */
function fitWithin(width: number, height: number, maxDimension?: number) {
  if (!maxDimension || maxDimension <= 0) return { width, height }
  const longest = Math.max(width, height)
  if (longest <= maxDimension) return { width, height }
  const scale = maxDimension / longest
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

/**
 * @param maxDimension Longest-edge cap in px. Omitted by default so existing callers that
 * need full resolution (AI generation inputs, product artwork) are unaffected. Pass it for
 * display-only images — a 12MP phone photo re-encoded at full size is still multiple MB and
 * takes seconds just to draw and encode, before a single byte is uploaded.
 */
export async function convertToWebP(
  file: File,
  quality: number = 0.8,
  maxDimension?: number,
): Promise<ConvertedImage> {
  return new Promise((resolve, reject) => {
    const passthrough = () => {
      const img = new Image()
      img.onload = () => {
        URL.revokeObjectURL(img.src)
        resolve({ blob: file, filename: file.name, width: img.width, height: img.height })
      }
      img.onerror = () => { URL.revokeObjectURL(img.src); reject(new Error('Failed to load image')) }
      img.src = URL.createObjectURL(file)
    }

    if (!supportsWebP()) return passthrough()

    const img = new Image()
    img.onload = () => {
      const { width, height } = fitWithin(img.width, img.height, maxDimension)
      // Already WebP and within budget — re-encoding would cost time and lose quality
      // for nothing.
      if (file.type === 'image/webp' && width === img.width && height === img.height) {
        URL.revokeObjectURL(img.src)
        resolve({ blob: file, filename: file.name, width: img.width, height: img.height })
        return
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) { URL.revokeObjectURL(img.src); reject(new Error('Could not get canvas context')); return }
      // Downscaling in one step is blocky; this trades a little time for a usable image.
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(img.src)
        if (!blob) { reject(new Error('Failed to convert to WebP')); return }
        const baseName = file.name.replace(/\.[^/.]+$/, '')
        resolve({ blob, filename: `${baseName}.webp`, width, height })
      }, 'image/webp', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(img.src); reject(new Error('Failed to load image')) }
    img.src = URL.createObjectURL(file)
  })
}

export function isImageFile(file: File): boolean { return file.type.startsWith('image/') }
export function isVideoFile(file: File): boolean { return file.type.startsWith('video/') }
export function isAudioFile(file: File): boolean { return file.type.startsWith('audio/') }
