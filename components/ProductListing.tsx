'use client'

import { Product } from '@/server/payload-types'
import { useEffect, useState } from 'react'
import { Skeleton } from './ui/skeleton'
import Link from 'next/link'
import { cn, formatPrice } from '@/lib/utils'
import { PRODUCT_CATEGORIES } from '@/constants'
import ImageSlider from './ImageSlider'

interface ProductListingProps {
    product: Product | null
    index: number
  }
  
  const ProductListing = ({
    product,
    index,
  }: ProductListingProps) => {
    const [isVisible, setIsVisible] = useState<boolean>(false)
  
    useEffect(() => {
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, index * 75)
  
      return () => clearTimeout(timer)
    }, [index])
  
    if (!product || !isVisible) return <ProductPlaceholder />
  
    const label = PRODUCT_CATEGORIES.find(
      ({ value }) => value === product.category
    )?.label
  
    const validUrls = product.images
      .map(({ image }) =>
        typeof image === 'string' ? image : image.url
      )
      .filter(Boolean) as string[]
  
    if (isVisible && product) {
      return (
        <Link
          className={cn(
            'invisible h-full w-full cursor-pointer bg-card rounded-md group/main',
            {
              'visible animate-in fade-in-5': isVisible,
            }
          )}
          href={`/product/${product.id}`}>
          <div className='flex flex-col p-2 w-full'>
            <p className='absolute top-2 left-2 w-auto px-2  z-20  text-sm bg-gray-100 text-gray-500'>
              {label}
            </p>
            <ImageSlider urls={validUrls} price={product.price}/> 
            
            <h3 className='mt-4 px-2 font-medium text-sm text-gray-700'>
              {product.name}
            </h3>
            <h3 className='mt-1 px-2 font-medium text-sm text-gray-700'>
              {product.description}
            </h3>
           
          </div>
        </Link>
      )
    }
  }
  
  const ProductPlaceholder = () => {
    return (
      <div className='flex flex-col w-full'>
        <div className='relative bg-zinc-100 aspect-square w-full overflow-hidden rounded-xl'>
          <Skeleton className='h-full w-full' />
        </div>
        <Skeleton className='mt-4 w-2/3 h-4 rounded-lg' />
        <Skeleton className='mt-2 w-full h-8 rounded-lg' />  
      </div>
    )
  }
  
  export default ProductListing