'use client'

import Link from 'next/link'
import MaxWidthWrapper from './MaxWidthWrapper'
import Container from "@/components/ui/container";

import { PRODUCT_CATEGORIES } from '@/constants'
import { useOnClickOutside } from '@/app/hooks/use-onclick-out';
import { useEffect, useRef, useState } from 'react'
import MenuItem from './MenuItem'
// import { Icons } from './Icons'
// import NavItems from './NavItems'
// import { buttonVariants } from './ui/button'
// import Cart from './Cart'
// import { getServerSideUser } from '@/lib/payload-utils'
// import { cookies } from 'next/headers'
// import UserAccountNav from './UserAccountNav'
// import MobileNav from './MobileNav'
const MainMenu = () => {
    const [activeIndex, setActiveIndex] = useState<
      null | number
    >(null)
  
    useEffect(() => {
      const handler = (e: KeyboardEvent) => {
       if (e.key === 'Escape') {
          setActiveIndex(null)
        }
      }
  
      document.addEventListener('keydown', handler)
  
      return () => {
        document.removeEventListener('keydown', handler)
      }
    }, [])
  
    const isAnyOpen = activeIndex !== null
  
    const navRef = useRef<HTMLDivElement | null>(null)
  
    useOnClickOutside(navRef, () => setActiveIndex(null))
  
    return (
    <div className="relative px-6 sm:px-12 py-1 flex items-center justify-between w-full">
      <div className='flex gap-4 h-full' ref={navRef}>
        {PRODUCT_CATEGORIES.map((category, i) => {
          const handleOpen = () => {
            if (activeIndex === i) {
              setActiveIndex(null)
            } else {
              setActiveIndex(i)
            }
          }
  
          const close = () => setActiveIndex(null)
  
          const isOpen = i === activeIndex
  
          return (
            <MenuItem
              category={category}
              close={close}
              handleOpen={handleOpen}
              isOpen={isOpen}
              key={category.value}
              isAnyOpen={isAnyOpen}
            />
          )
        })}
      </div>
    </div>  
    )
  }
  
  export default MainMenu