import React, { useState } from 'react';
import { getServerSideUser } from '@/lib/payload-utils'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/server/get-payload'
import Link from 'next/link'
import DownloadButton from '@/app/thank-you/DownloadButton'
import Loader from '@/components/Loader'

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PurchasesPage = async (  ) => {
  const nextCookies = cookies()

  const { user }: { user: any } = await getServerSideUser(nextCookies)
  const payload = await getPayloadClient()

  const { docs: purchases }: any = await payload.find({
    collection: 'purchases',
    depth: 3,
    where: {
      user: {
        equals: user.id,
      },
      purchaseType: {
        equals: 'course',
      },
    },
  })

  //console.log("purchase data", purchases);

  if (!purchases || purchases.length === 0) {
    return (
      <div className='text-center mt-20 md:mt-[150px]'>No Purchases Available</div>
    )
  }

  return (
    <>
    <Loader />
    <main className='relative lg:min-h-full text-white py-16'>
      <div className='container mx-auto px-6'>
        <div className='text-center'>
          <h1 className='mt-3 md:mt-10 text-4xl font-bold tracking-tight sm:text-5xl'>
            Course Purchases
          </h1>
        </div>

      
<div className="mt-12 text-lg font-normal">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {purchases.map((purchase: any) => (
      <div key={purchase.id} className="bg-indigo-700 border border-gray-200 p-6 rounded-lg shadow-lg">
        <div className="space-y-4">
          <p className="text-gray-200">
            <span className="font-bold">Purchase ID:</span> {purchase.id}
          </p>
          <p className="text-gray-200">
           <span className="font-bold">Product Name:</span> {purchase.course.title}
          </p>

          <DownloadButton
            productFiles={purchase.course.pdf}
            product={purchase.course}
            type="course"
            userId={user.id}
          />

        </div>
      </div>
    ))}
  </div>
</div>


        
      </div>
    </main>
    </>
  )
}

export default PurchasesPage








