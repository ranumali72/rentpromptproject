'use client'

import { ShoppingCart } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet'
import { Separator } from './ui/separator'
// import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { buttonVariants } from './ui/button'
import Image from 'next/image'
// import { useCart } from '@/hooks/use-cart'
import { ScrollArea } from './ui/scroll-area'
import CartItem from './CartItem'
import { useEffect, useState } from 'react'
import { Icons } from './Icons'

const Cart = () => {
//   const { items } = useCart()
  const itemCount = 0

  const [isMounted, setIsMounted] = useState<boolean>(false)

//   useEffect(() => {
//     setIsMounted(true)
//   }, [])

//   const cartTotal = items.reduce(
//     (total, { product }) => total + product.price,
//     0
//   )

  const fee = 1

  return (
    <Sheet>
      <SheetTrigger className='group -m-2 flex items-center p-2'>
        <ShoppingCart className="h-6 w-6" />
        <span className='text-sm pb-3 leading-10 font-medium'>
          {isMounted ? itemCount : 0}
        </span>
      </SheetTrigger>
      <SheetContent className='flex w-full flex-col pr-0 sm:max-w-lg'>
        <SheetHeader className='space-y-2.5 pr-6'>
          <SheetTitle>Cart ({itemCount})</SheetTitle>
        </SheetHeader>
        {itemCount > 0 ? (
        //   <>
        //     <div className='flex w-full flex-col pr-6'>
        //       <ScrollArea>
        //         {items.map(({ product }) => (
        //           <CartItem
        //             product={product}
        //             key={product.id}
        //           />
        //         ))}
        //       </ScrollArea>
        //     </div>
        //     <div className='space-y-4 pr-6'>
        //       <Separator />
        //       <div className='space-y-1.5 text-sm'>
        //         <div className='flex'>
        //           <span className='flex-1'>Shipping</span>
        //           <span>Free</span>
        //         </div>
        //         <div className='flex'>
        //           <span className='flex-1'>
        //             Transaction Fee
        //           </span>
        //           <span>{formatPrice(fee)}</span>
        //         </div>
        //         <div className='flex'>
        //           <span className='flex-1'>Total</span>
        //           <span>
        //             {formatPrice(cartTotal + fee)}
        //           </span>
        //         </div>
        //       </div>

        //       <SheetFooter>
        //         <SheetTrigger asChild>
        //           <Link
        //             href='/cart'
        //             className={buttonVariants({
        //               className: 'w-full',
        //             })}>
        //             Continue to Checkout
        //           </Link>
        //         </SheetTrigger>
        //       </SheetFooter>
        //     </div>
        //   </>
        <p>hey</p>
        ) : (
          <div className='flex h-full flex-col items-center justify-center space-y-1'>
            <div
              aria-hidden='true'
              className='relative mb-4 h-32 w-60 text-muted-foreground'>
              <Icons.logo className='h-32 fill-transparent w-60 stroke-4 dark:stroke-gray-200  stroke-gray-800' />
            </div>
            <div className='text-xl font-semibold'>
              Your cart is empty
            </div>
            <SheetTrigger asChild>
              <Link
                href='/products'
                className={buttonVariants({
                  variant: 'link',
                  size: 'sm',
                  className:
                    'text-sm text-muted-foreground',
                })}>
                Add items to your cart to checkout
              </Link>
            </SheetTrigger>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default Cart