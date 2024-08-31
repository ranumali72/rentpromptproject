import { getServerSideUser } from '@/lib/payload-utils'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/server/get-payload'
import Link from 'next/link'
import DownloadButton from '../thank-you/DownloadButton'
import Loader from '@/components/Loader'
import PurchaseCourse from '@/components/PurchaseCourse'

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined
  }
}

const PurchasesPage = async ({ searchParams }: PageProps) => {
  const nextCookies = cookies()

  const { user }: { user: any } = await getServerSideUser(nextCookies)
  const payload = await getPayloadClient()

  if(!user){
    return <div className='mt-28 text-2xl text-center font-semibold'>Can&apos;t Access Without Login</div>
  }

  const { docs: purchases }: any = await payload.find({
    collection: 'purchases',
    depth: 2,
    where: {
      user: {
        equals: user.id,
      },
      purchaseType: {
        equals: 'assets',
      },
      // purchaseType: {
      //   equals: 'course',
      // },
    },
  })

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
           Product Purchases 
          </h1>
        </div>


<div className="mt-12 text-xl font-normal">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {purchases.map((purchase: any) => (
      <div key={purchase.id} className="bg-indigo-700 border border-gray-200 p-6 rounded-lg shadow-lg">
        <div className="space-y-4">
          <p className="text-gray-200">
            <span className="font-bold">Purchase ID:</span> {purchase.id}
          </p>
          <p className="text-gray-200">
           <span className="font-bold">Product Name:</span> {purchase.product.name}
          </p>

          <DownloadButton
            productFiles={purchase.product.product_files}
            product={purchase.product}
            userId={user.id}
            type="product"
          />
        </div>
      </div>
    ))}
  </div>

  {/* course purchase component*/}
  <PurchaseCourse />



  <div className="mt-12 text-right">
    <Link href="/" className="text-sm font-medium text-blue-500 hover:text-blue-600 transition">
      Continue Shopping →
    </Link>
  </div>
</div>


        
      </div>
    </main>
    </>
  )
}

export default PurchasesPage
