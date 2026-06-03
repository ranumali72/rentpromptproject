export interface ConvertedImage {
  blob: Blob
  filename: string
  width: number
  height: number
}

export async function convertToWebP(file: File, quality: number = 0.8): Promise<ConvertedImage> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/webp') {
      const img = new Image()
      img.onload = () => { URL.revokeObjectURL(img.src); resolve({ blob: file, filename: file.name, width: img.width, height: img.height }) }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
      return
    }

    const testCanvas = document.createElement('canvas')
    testCanvas.width = 1; testCanvas.height = 1
    const supportsWebP = testCanvas.toDataURL('image/webp').startsWith('data:image/webp')

    if (!supportsWebP) {
      const img = new Image()
      img.onload = () => { URL.revokeObjectURL(img.src); resolve({ blob: file, filename: file.name, width: img.width, height: img.height }) }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
      return
    }

    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width; canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Could not get canvas context')); return }
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((blob) => {
        if (!blob) { reject(new Error('Failed to convert to WebP')); return }
        const baseName = file.name.replace(/\.[^/.]+$/, '')
        URL.revokeObjectURL(img.src)
        resolve({ blob, filename: `${baseName}.webp`, width: img.width, height: img.height })
      }, 'image/webp', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(img.src); reject(new Error('Failed to load image')) }
    img.src = URL.createObjectURL(file)
  })
}

export function isImageFile(file: File): boolean { return file.type.startsWith('image/') }
export function isVideoFile(file: File): boolean { return file.type.startsWith('video/') }
export function isAudioFile(file: File): boolean { return file.type.startsWith('audio/') }
