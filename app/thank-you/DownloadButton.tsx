'use client'

import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { FC } from 'react'
import { Download } from 'lucide-react';

interface DownloadButtonProps {
  images: { image: { url: string } }[],
  product:any
}

const DownloadButton: FC<DownloadButtonProps> = ({ images, product }) => {
  const downloadImages = async () => {
    const zip = new JSZip()
    const imagePromises = images.map(async (image, index) => {
      const response = await fetch(image.image.url)
      const blob = await response.blob()
      zip.file(`${product} ${index + 1}.jpg`, blob)
    })

    await Promise.all(imagePromises)

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `${product}.zip`)
  }

  return (
    <button
      onClick={downloadImages}
      className='mt-6 bg-blue-600 hover:bg-indigo-800 text-white px-4 py-2 text-bold text-lg transition-all duration-200 rounded-md flex gap-1 items-center'>
       <Download /> Download Assets
    </button>
  )
}

export default DownloadButton


