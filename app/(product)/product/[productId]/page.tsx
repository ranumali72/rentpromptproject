

// import ImageSlider from "@/components/ImageSlider";
// import MaxWidthWrapper from "@/components/MaxWidthWrapper";
// import ProductReel from "@/components/ProductReel";
// import { PRODUCT_CATEGORIES } from "@/constants";
// import { getPayloadClient } from "@/server/get-payload";
// import { Check, Star, Play, Heart, Eye } from "lucide-react";
// import Link from "next/link";
// import { notFound } from "next/navigation";
// import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
// import Image from "next/image";
// import userIcon from "@/media/6c4457344663501.647c92db82cef-1.jpg";
// import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
// import coinImage from '../../../../public/img/coin-png.png';
// import { Product, User } from "@/server/payload-types";

// interface PageProps {
//   params: {
//     productId: string;
//   };
// }

// const BREADCRUMBS = [
//   { id: 1, name: "Home", href: "/" },
//   { id: 2, name: "Products", href: "/products" },
// ];

// const Page = async ({ params }: PageProps) => {
//   const { productId } = params;
//   const payload = await getPayloadClient();

//   const { docs: products } = await payload.find({
//     collection: "products",
//     limit: 1,
//     where: {
//       id: {
//         equals: productId,
//       },
//       approvedForSale: {
//         equals: "approved",
//       },
//     },
//   });

//   const [product]: any = products;

//   if (!product) return notFound();

//   const label = PRODUCT_CATEGORIES.find(
//     ({ value }) => value === product.category
//   )?.label;

//   const validUrls = product.images
//     .map(({ image }: any) => (typeof image === "string" ? image : image.url))
//     .filter(Boolean) as string[];

//   const userName = (product?.user as User)?.user_name;
//   const userEmailName = (product?.user as User)?.email?.split("@")[0];
//   const userId = (product?.user as User)?.id;
//   const userImage = (product?.user as any)?.profileImage?.url;
//   const likes = (product.likes as string[]).length;

//   return (
//     <MaxWidthWrapper>
//       <div className="bg-background pt-4 mb-24">
//         <ol className="flex items-center space-x-2">
//           {BREADCRUMBS.map((breadcrumb, i) => (
//             <li key={breadcrumb.href}>
//               <div className="flex items-center text-sm">
//                 <Link
//                   href={breadcrumb.href}
//                   className="font-medium text-sm text-gray-400 hover:text-gray-900"
//                 >
//                   {breadcrumb.name}
//                 </Link>
//                 {i !== BREADCRUMBS.length - 1 ? (
//                   <svg
//                     viewBox="0 0 20 20"
//                     fill="currentColor"
//                     aria-hidden="true"
//                     className="ml-2 h-5 w-5 flex-shrink-0 text-gray-300"
//                   >
//                     <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
//                   </svg>
//                 ) : null}
//               </div>
//             </li>
//           ))}
//         </ol>

//         <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7 lg:mx-40 shadow-input rounded-xl mt-8 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
//           <div className="w-[404px] sm:w-[552px] md:w-[440px] lg:w-[550px]">
//             {/* Product images */}
//             <div className="rounded-lg">
//               <ImageSlider urls={validUrls} label={label} />
//             </div>

//             {/* Product Details */}
//             <div className="border-x border-b border-muted">
//               <div className="lg:px-4 px-2 pt-1">
//                 <div className="mt-4 flex justify-between items-start gap-4">
//                   <h1 className="text-3xl font-bold tracking-tight text-gray-50 w-[80%] md:w-[85%]">
//                     {product?.name}
//                   </h1>
//                   <div className="flex gap-2 rounded-xl items-center bg-white/30 px-2 py-1">
//                     <Heart className="fill-red-600" />
//                     <p className="text-xl font-bold">{likes}</p>
//                   </div>
//                 </div>

//                 <div className="flex mt-4 justify-between">
//                   <div className="flex items-center">
//                     <div className="rounded-full w-12 h-12">
//                       <Image
//                         className="h-auto w-12 rounded-full"
//                         src={userImage ?? userIcon}
//                         alt=""
//                         width={100}
//                         height={100}
//                       />
//                     </div>
//                     <Link className="text-white ml-2 text-xl" href={`/users/${userId}`}>
//                       {userName ?? userEmailName}
//                     </Link>
//                   </div>
//                   <div className="flex items-center">
//                     <Check
//                       aria-hidden="true"
//                       className="h-7 w-7 flex-shrink-0 text-green-500"
//                     />
//                     <p className="ml-2 text-xl text-white">Verified</p>
//                   </div>
//                 </div>

//                 <section className="mt-4">
//                   <div className="mt-4 space-y-6">
//                     <div className="text-base text-white">
//                       {product.description}
//                     </div>
//                   </div>
//                 </section>
//                 <div className="mt-6">
//                   <div>{product.affiliated_with ? (<div>Affiliated With : <a href={product.affiliated_with} className="text-green-500 underline" target="_blank">{product.affiliated_with.substring(0, 30) + "..."}</a>
//                   </div>) : "" }</div>
//                 </div>
//               </div>
//               <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-8 h-[1px] w-full" />
//               {/* add to cart part */}
//               <div className="px-4 pb-8">
//                 <div className="flex justify-between items-center pb-4">
//                   <div className="font-medium text-white text-2xl flex gap-1 items-center">
//                     {product.price}
//                     <img src={coinImage.src} alt="Coin" style={{ width: '25px', height: '26px' }} />
//                   </div>

//                   <div className="ml-4 rounded bg-pink-500 text-white px-3 text-lg">
//                     {label}
//                   </div>
//                 </div>
//                 <BuyNowProductWrapper product={product} />
//               </div>
//             </div>
//           </div>

//           <ScrollArea className="h-[528px] md:h-[828px] mt-6 md:mt-0">
//             <div className="flex flex-col w-auto gap-4">
//               {validUrls.map((url, i) => {
//                 return (
//                   <div key={i} className="rounded-lg">
//                     <Image
//                       className="rounded-lg aspect-square"
//                       src={url}
//                       alt="Product image"
//                       width={410}
//                       height={410}
//                     />
//                   </div>
//                 );
//               })}
//             </div>
//             <ScrollBar orientation="vertical" />
//           </ScrollArea>
//         </div>
//       </div>

//       <ProductReel
//         href="/products"
//         query={{ category: product.category, limit: 4 }}
//         title={`Similar products`}
//         subtitle={`Browse similar products just like '${product.name}'`}
//       />
//     </MaxWidthWrapper>
//   );
// };

// export default Page;








import ImageSlider from "@/components/ImageSlider";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import ProductReel from "@/components/ProductReel";
import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { Check, Heart } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Image from "next/image";
import userIcon from "@/media/6c4457344663501.647c92db82cef-1.jpg";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import coinImage from '../../../../public/img/coin-png.png';
import { Product, User } from "@/server/payload-types";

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

  const [product]: any = products;

  if (!product) return notFound();

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product.images
    .map(({ image }: any) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  const userName = (product?.user as User)?.user_name;
  const userEmailName = (product?.user as User)?.email?.split("@")[0];
  const userId = (product?.user as User)?.id;
  const userImage = (product?.user as any)?.profileImage?.url;
  const likes = (product.likes as string[]).length;

  return (
    <MaxWidthWrapper>
      <div className="bg-background pt-4 mb-24">
        <ol className="flex items-center space-x-2 px-4">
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

        <div className="lg:p-14 p-4 md:flex  gap-3 lg:gap-7 lg:mx-20 shadow-input rounded-xl mt-8 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
          <div className="w-full md:w-[60%] mx-auto">
            {/* Product images */}
            <div className="rounded-lg overflow-hidden">
              <ImageSlider urls={validUrls} label={label} />
            </div>

            {/* Product Details */}
            <div className="border-x border-b border-muted mt-6">
              <div className="lg:px-4 px-2 pt-1">
                <div className="mt-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-50">
                    {product?.name}
                  </h1>
                  <div className="flex items-center gap-2 rounded-xl bg-white/30 px-2 py-1 w-fit">
                    <Heart className="fill-red-600 h-6 w-6" />
                    <p className="text-base md:text-xl font-bold">{likes}</p>
                  </div>
                </div>

                <div className="flex mt-4 justify-between items-center">
                  <div className="flex items-center">
                    <div className="rounded-full w-10 h-10 overflow-hidden">
                      <Image
                        className="h-auto w-10 rounded-full"
                        src={userImage ?? userIcon}
                        alt=""
                        width={40}
                        height={40}
                      />
                    </div>
                    <Link
                      className="text-white ml-2 text-base md:text-xl"
                      href={`/users/${userId}`}
                    >
                      {userName ?? userEmailName}
                    </Link>
                  </div>
                  <div className="flex items-center">
                    <Check
                      aria-hidden="true"
                      className="h-5 w-5 md:h-7 md:w-7 flex-shrink-0 text-green-500"
                    />
                    <p className="ml-2 text-base md:text-xl text-white">Verified</p>
                  </div>
                </div>

                <section className="mt-4">
                  <div className="mt-4 space-y-4 text-base text-white">
                    <div>{product.description}</div>
                  </div>
                </section>

                <div className="mt-4">
                  <div>
                    {product.affiliated_with && (
                      <div>
                        Affiliated With :{" "}
                        <a
                          href={product.affiliated_with}
                          className="text-green-500 underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {product.affiliated_with.substring(0, 30) + "..."}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-6 h-[1px] w-full" />
              {/* Add to cart part */}
              <div className="px-4 pb-6">
                <div className="flex justify-between items-center pb-2">
                  <div className="font-medium text-white text-xl flex items-center gap-1">
                    {product.price}
                    <img
                      src={coinImage.src}
                      alt="Coin"
                      style={{ width: "20px", height: "20px" }}
                    />
                  </div>
                  <div className="ml-4 rounded bg-pink-500 text-white px-2 md:px-3 text-base md:text-lg">
                    {label}
                  </div>
                </div>
                <BuyNowProductWrapper product={product} />
              </div>
            </div>
          </div>

          <ScrollArea className="hidden md:block md:w-[40%] h-[528px] md:h-[828px]">
            <div className="flex flex-col gap-4">
              {validUrls.map((url, i) => (
                <div key={i} className="rounded-lg overflow-hidden">
                  <Image
                    className="rounded-lg aspect-square"
                    src={url}
                    alt="Product image"
                    width={410}
                    height={410}
                  />
                </div>
              ))}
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
