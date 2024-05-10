import AddToCartButton from "@/components/AddToCartButton";
import ImageSlider from "@/components/ImageSlider";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import ProductReel from "@/components/ProductReel";
import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { formatPrice } from "@/lib/utils";
import { Check, Shield } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Image from "next/image";

interface PageProps {
  params: {
    productId: string;
  };
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
];

const Page = async ({ params }: PageProps) => {
  const { productId } = params;

  const payload = await getPayloadClient();

  const { docs: products } = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      id: {
        equals: productId,
      },
      approvedForSale: {
        equals: "approved",
      },
    },
  });

  const [product] = products;
console.log('====================================');
console.log("product listing user",product.user);
console.log('====================================');
  if (!product) return notFound();

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  return (
    <MaxWidthWrapper>
      <div className="bg-background pt-4 mb-24">
        <ol className="flex items-center space-x-2 ml-4">
          {BREADCRUMBS.map((breadcrumb, i) => (
            <li key={breadcrumb.href}>
              <div className="flex items-center text-sm">
                <Link
                  href={breadcrumb.href}
                  className="font-medium text-sm text-gray-400 hover:text-gray-900"
                >
                  {breadcrumb.name}
                </Link>
                {i !== BREADCRUMBS.length - 1 ? (
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className="ml-2 h-5 w-5 flex-shrink-0 text-gray-300"
                  >
                    <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
                  </svg>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="lg:px-14 flex gap-7 mx-40 shadow-input py-14 rounded-xl mt-8 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
          <div className="w-[550px]">
            {/* Product images */}
            <div className="rounded-lg">
              <ImageSlider urls={validUrls} label={label} />
            </div>

            {/* Product Details */}
            <div className="border-x border-b border-muted">
              <div className="px-4 pt-1">
                <div className="mt-4">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-gray-50">
                    {product.name}
                  </h1>
                </div>

                <div className="flex mt-4 justify-between">
                <div className="flex items-center">
                  <div className="bg-gray-400 rounded-full w-12 h-12"></div>
                  <a className="text-white ml-3 text-xl" href="/users">@User</a>
                </div>
                <div className="flex items-center">
                    <Check
                      aria-hidden="true"
                      className="h-7 w-7 flex-shrink-0 text-green-500"
                    />
                    <p className="ml-2 text-xl text-white">
                      Verified
                    </p>
                  </div>
                </div>

                <section className="mt-4">
                  <div className="mt-4 space-y-6">
                    <p className="text-base text-white">
                      {product.description}
                    </p>
                  </div>

                  
                </section>
              </div>
              <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-8 h-[1px] w-full" />
              {/* add to cart part */}
              <div className="px-4 pb-8">
                <div className="flex justify-between items-center">
                  <p className="font-medium text-white text-lg">
                    {formatPrice(product.price)}
                  </p>

                  <div className="ml-4 text-white border-gray-300 pl-4 text-lg">
                    {label}
                  </div>
                </div>
                <div className="mt-8">
                  <AddToCartButton product={product} />
                </div>
              </div>
            </div>
          </div>

          <ScrollArea className="h-[828px]">
            <div className="flex flex-col w-auto gap-4">
              {validUrls.map((url, i) => {
                return (
                 <div key={i} className="rounded-lg">
                   <Image
                    className="rounded-lg aspect-square"
                    src={url}
                    alt="Product image"
                    width={410}
                    height={410}
                  />
                 </div>
                );
              })}
            </div>
            <ScrollBar orientation="vertical" />
          </ScrollArea>
        </div>
      </div>

      <ProductReel
        href="/products"
        query={{ category: product.category, limit: 4 }}
        title={`Similar products`}
        subtitle={`Browse similar products just like '${product.name}'`}
      />
    </MaxWidthWrapper>
  );
};

export default Page;

// <MaxWidthWrapper>
//       <div className='bg-white'>
//         <div className='mx-auto max-w-2xl py-12 px-4 sm:px-6 sm:py-24 lg:grid lg:max-w-7xl lg:grid-cols-2 lg:gap-x-12 lg:px-8'>
//           {/* Product Details */}
//           <div className='p-[32px] border-x border-t border-blue-200 rounded-t-xl'>
//             <ol className='flex items-center space-x-2'>
//               {BREADCRUMBS.map((breadcrumb, i) => (
//                 <li key={breadcrumb.href}>
//                   <div className='flex items-center text-sm'>
//                     <Link
//                       href={breadcrumb.href}
//                       className='font-medium text-sm text-muted-foreground hover:text-gray-900'>
//                       {breadcrumb.name}
//                     </Link>
//                     {i !== BREADCRUMBS.length - 1 ? (
//                       <svg
//                         viewBox='0 0 20 20'
//                         fill='currentColor'
//                         aria-hidden='true'
//                         className='ml-2 h-5 w-5 flex-shrink-0 text-gray-300'>
//                         <path d='M5.555 17.776l8-16 .894.448-8 16-.894-.448z' />
//                       </svg>
//                     ) : null}
//                   </div>
//                 </li>
//               ))}
//             </ol>

//             <div className='mt-4'>
//               <h1 className='text-3xl font-bold tracking-tight sm:text-4xl text-blue-900'>
//                 {product.name}
//               </h1>
//             </div>

//             <section className='mt-4'>
//               <div className='flex items-center'>
//                 <p className='font-medium text-gray-900'>
//                   {formatPrice(product.price)}
//                 </p>

//                 <div className='ml-4 border-l text-muted-foreground border-gray-300 pl-4'>
//                   {label}
//                 </div>
//               </div>

//               <div className='mt-4 space-y-6'>
//                 <p className='text-base text-muted-foreground'>
//                   {product.description}
//                 </p>
//               </div>

//               <div className='mt-6 flex items-center'>
//                 <Check
//                   aria-hidden='true'
//                   className='h-5 w-5 flex-shrink-0 text-green-500'
//                 />
//                 <p className='ml-2 text-sm text-muted-foreground'>
//                   Eligible for instant delivery
//                 </p>
//               </div>
//             </section>
//           </div>

//           {/* Product images */}
//           <div className='mt-10 lg:col-start-2 lg:row-span-2 lg:mt-0 lg:self-center'>
//             <div className='aspect-square rounded-lg'>
//               <ImageSlider urls={validUrls} label={label} />

//             </div>
//           </div>

//           {/* add to cart part */}
//           <div className='lg:col-start-1 lg:row-start-2 border-x border-b border-blue-200 rounded-b-xl bg-blue-100'>
//             <div>
//               <div className='mt-10'>
//                 <AddToCartButton product={product} />
//               </div>
//               <div className='mt-6 text-center'>
//                 <div className='group inline-flex text-sm text-medium'>
//                   <Shield
//                     aria-hidden='true'
//                     className='mr-2 h-5 w-5 flex-shrink-0 text-gray-400'
//                   />
//                   <span className='text-muted-foreground hover:text-gray-700'>
//                     30 Day Return Guarantee
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <ProductReel
//         href='/products'
//         query={{ category: product.category, limit: 4 }}
//         title={`Similar products`}
//         subtitle={`Browse similar products just like '${product.name}'`}
//       />
// </MaxWidthWrapper>
