// import { getServerSideUser } from '@/lib/payload-utils'
// import { cookies } from 'next/headers'
// import { getPayloadClient } from '@/server/get-payload'
// import { notFound, redirect } from 'next/navigation'
// import Link from 'next/link'
// import coinImage from '../../public/img/coin-png.png'

// interface PageProps {
//   searchParams: {
//     [key: string]: string | string[] | undefined
//   }
// }

// const Page = async ({ searchParams }: PageProps) => {
//   const orderId = searchParams.orderId
//   const nextCookies = cookies()

//   const { user } = await getServerSideUser(nextCookies)
//   const payload = await getPayloadClient()

//   const { docs: orders }: any = await payload.find({
//     collection: 'orders',
//     depth: 2,
//     where: {
//       id: {
//         equals: orderId,
//       },
//     },
//   })

//   const order = orders[0]

//   console.log("order check krte h", order)

//   if (!order) return notFound()

//   if (!user) {
//     return redirect(`/sign-in?origin=payment-success?orderId=${order.id}`)
//   }

//   return (
//     <main className="relative lg:min-h-full text-white py-16 bg-indigo-800">
//       <div className="container mx-auto px-6">
//         <div className="text-center">
//           <p className="text-lg font-medium text-green-400 animate-pulse">
//             Payment Successful
//           </p>
//           <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
//             Thanks for Purchasing Coins
//           </h1>
//           <p className="mt-2 text-base text-gray-200">
//             Your order was processed, and the purchased coins have been added to your Coin Balance. You can view your order in the dashboard.
//           </p>
//         </div>

//         <div className="mt-12 text-xl font-medium">
//           <div className="bg-indigo-700 p-6 rounded-lg shadow-lg lg:w-8/12 mx-auto">
//             <div className="space-y-4">
//               <p className="text-lg font-semibold text-yellow-400">
//                 Payment of ₹{order.totalCoins} to RentPrompts Successful
//               </p>
//               <p className="text-lg font-semibold text-yellow-400 flex items-center gap-1">
//                 You got {order.totalCoins} <img src={coinImage.src} alt="Coin" width={20} height={20} />
//               </p>
//               <div className="border-t border-indigo-500 mt-2 pt-2">
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Order ID:</span> {order.id}
//                 </p>
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Payment Status:</span> {order.status}
//                 </p>
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Payment Method:</span> {order.paymentMethod}
//                 </p>
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Base Price:</span> ₹{order.totalBasePrice}
//                 </p>
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Tax:</span> ₹{order.tax}
//                 </p>
//                 <p className="text-md text-gray-400">
//                   <span className="font-semibold text-gray-100">Total Price:</span> ₹{order.total}
//                 </p>
//               </div>
//               <div className="pt-6 flex items-center justify-between border-t border-indigo-500 mt-4">
//                 <div className="flex items-center gap-1">
//                   <p className="text-lg font-semibold text-gray-100">COIN BALANCE: {user?.coinBalance}</p>
//                   <img src={coinImage.src} alt="Coin" width={25} height={25} />
//                 </div>
//               </div>
//             </div>

//             <div className="mt-16 border-t border-gray-600 pt-6 text-right">
//               <Link href="/" className="text-sm font-medium text-blue-400 hover:text-blue-500 transition">
//                 Continue shopping →
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </main>
//   )
// }

// export default Page




import { getServerSideUser } from '@/lib/payload-utils'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/server/get-payload'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import coinImage from '../../public/img/coin-png.png'

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined
  }
}

const Page = async ({ searchParams }: PageProps) => {
  const orderId = searchParams.orderId
  const nextCookies = cookies()

  const { user } = await getServerSideUser(nextCookies)
  const payload = await getPayloadClient()

  const { docs: orders }: any = await payload.find({
    collection: 'orders',
    depth: 2,
    where: {
      id: {
        equals: orderId,
      },
    },
  })

  const order = orders[0]

  if (!order) return notFound()

  if (!user) {
    return redirect(`/sign-in?origin=payment-success?orderId=${order.id}`)
  }

  return (
    <main className="relative lg:min-h-full text-white py-16 ">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-lg font-medium text-green-400 animate-pulse">
            Payment Successful
          </p>
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-100">
            Thanks for Purchasing Coins
          </h1>
          <p className="mt-2 text-base sm:text-lg text-gray-300">
            Your order was processed, and the purchased coins have been added to your Coin Balance. You can view your order in the dashboard.
          </p>
        </div>

        <div className="mt-12 text-base sm:text-lg lg:text-xl font-medium">
          <div className="bg-indigo-700 p-4 sm:p-6 lg:p-8 rounded-lg shadow-lg mx-auto max-w-lg">
            <div className="space-y-4">
              <p className="text-lg font-semibold text-yellow-300">
                Payment of ₹{order.totalBasePrice} to RentPrompts Successful
              </p>
              <p className="text-lg font-semibold text-yellow-300 flex items-center gap-1">
                You Got {order.totalCoins} <img src={coinImage.src} alt="Coin" width={20} height={20} />
              </p>
              <div className="border-t border-indigo-500 mt-2 pt-2">
                {[
                  { label: 'Order ID:', value: order.id },
                  { label: 'Payment Status:', value: order.status },
                  { label: 'Payment Method:', value: order.paymentMethod },
                  { label: 'Base Price:', value: `₹${order.totalBasePrice}` },
                  { label: 'Tax:', value: `₹${(order.tax).toFixed(2)}` },
                  { label: 'Total Price:', value: `₹${(order.total).toFixed(2)}` },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border-b border-indigo-600 py-2"
                  >
                    <span className="text-md font-semibold text-gray-100">{item.label}</span>
                    <span className="text-md text-gray-300">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 flex items-center justify-between mt-3">
                <div className="flex items-center gap-1">
                  <p className="text-lg font-semibold text-gray-100">COIN BALANCE:</p>
                  <p className="text-lg font-semibold text-gray-300">{user?.coinBalance}</p>
                  <img src={coinImage.src} alt="Coin" width={25} height={25} />
                </div>
              </div>
            </div>

            <div className="mt-8 lg:mt-12 border-t border-gray-600 pt-4 text-right">
              <Link href="/" className="text-sm font-medium text-blue-400 hover:text-blue-500 transition">
                Continue shopping →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Page
