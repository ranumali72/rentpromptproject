"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import Link from "next/link";

// export const RentCard = ({
//   mainImage,
//   additionalImages,
//   username,
//   prompt,
//   description,
//   label,
//   price,
//   category,
//   rating,
//   childrenClassName,
//   imageClassName,
//   className,
// }: {
//   mainImage: string;
//   additionalImages: string[];
//   username: string;
//   prompt: string;
//   description: string;
//   label: string;
//   price: string;
//   category: string;
//   rating: string;
//   childrenClassName?: string;
//   imageClassName?: string;
//   className?: string;
// }) => {
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [activeImage, setActiveImage] = useState(mainImage);

//   const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

//   return (
//     <>
//       <div
//         className={cn(
//           "w-auto bg-transparent rounded-lg overflow-hidden relative cursor-pointer",
//           className
//         )}
//         onClick={() => setIsDrawerOpen(true)}
//       >
//         <div className="relative h-48">
//           <Image
//             alt="image"
//             className={cn("h-full w-full object-cover", imageClassName)}
//             width="1000"
//             height="1000"
//             src={mainImage}
//           />
//           <div className={cn("text-white absolute bg-indigo-500 bg-black/[0.4] p-2 backdrop-blur-md w-full bottom-0 left-0 z-20", childrenClassName)}>
//             <div className="flex flex-row gap-2">
//               <p className="font-bold text-md">{label}</p>
//               <p className="font-black text-right text-sm text-indigo-300">{price}</p>
//             </div>
//           </div>
//           <div className="absolute top-2 left-2 bg-indigo-500 px-2 py-1 rounded text-xs">
//             {category}
//           </div>
//           <div className="absolute top-2 right-2 bg-indigo-500 px-2 py-1 rounded text-xs">
//             {rating} ★
//           </div>
//         </div>
//       </div>
//       <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
//         <DrawerContent>
//           <div className="grid grid-cols-2 align-top items-start w-full gap-10 mt-5 mb-5 px-10">
//             <div className="grid md:grid-cols-2 gap-none md:gap-10 w-full">
//               <Image
//                 src={activeImage}
//                 className="h-auto md:w-96 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0"
//                 height="400"
//                 width="400"
//                 alt="thumbnail"
//               />
//               <div className="grid grid-cols-4 md:grid-cols-2 gap-1 mt-3">
//                 {additionalImages.map((imageSrc, index) => (
//                   <div key={index} onClick={() => handleImageClick(imageSrc)}>
//                     <Image
//                       src={imageSrc}
//                       className={`w-auto object-cover object-center rounded-lg gap-10 !m-0 !p-0 ${
//                         activeImage === imageSrc ? "border-2 border-indigo-500" : ""
//                       }`}
//                       height="100"
//                       width="100"
//                       alt="thumbnail"
//                     />
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div className="gap-5">
//               <DrawerTitle className="mb-3">Product</DrawerTitle>
//               <DrawerTitle className="mb-3">@{username}</DrawerTitle>
//               <DrawerDescription className="mb-3 h-auto md:h-48">{prompt}</DrawerDescription>
//               <div className="md:grid md:grid-cols-2 gap-3 justify-end">
//                 <button className="bg-white relative px-2 block w-full text-indigo-600 rounded-md h-10 mb-3 font-medium text-xs md:text-lg">
//                   Add to Cart
//                 </button>
//                 <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium text-xs md:text-lg">
//                   <Link href="/rent/rentspace">Try Now</Link>
//                 </button>
//               </div>
//             </div>
//           </div>
//         </DrawerContent>
//       </Drawer>
//     </>
//   );
// };

import { useEffect } from "react";
import { Skeleton } from "./skeleton";
import { Rapp } from "@/server/payload-types";

interface RentListingProps {
  rentproduct: Rapp | null;
  index: number;
  className?: string;
}

const RentListing = ({rentproduct, index, className }: RentListingProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, index * 75);

    return () => clearTimeout(timer);
  }, [index]);

  const validUrls = rentproduct?.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];


  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeImage, setActiveImage] = useState("");

  const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

  if (!rentproduct || !isVisible) return <ProductPlaceholder />;

  

    if (isVisible && rentproduct) {
  return (
    <>
      <div
        className={cn(
          "w-auto bg-transparent rounded-lg overflow-hidden relative cursor-pointer",
          className
        )}
        onClick={() => setIsDrawerOpen(true)}
      >
        <div className="relative h-48">
          <Image
            alt="image"
            className="h-full w-full object-cover"
            width="1000"
            height="1000"
            src={validUrls[0]}
          />
          <div
            className=
              "text-white absolute bg-indigo-500 bg-black/[0.4] p-2 backdrop-blur-md w-full bottom-0 left-0 z-20"
            
          >
            <div className="flex flex-row gap-2">
              <p className="font-bold text-md">{rentproduct.name}</p>
              <p className="font-black text-right text-sm text-indigo-300">
                {rentproduct.price}
              </p>
            </div>
          </div>
          <div className="absolute top-2 left-2 bg-indigo-500 px-2 py-1 rounded text-xs">
            {rentproduct.modelType}
          </div>
          <div className="absolute top-2 right-2 bg-indigo-500 px-2 py-1 rounded text-xs">
            4.0 ★
          </div>
        </div>
      </div>
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent>
          <div className="grid grid-cols-2 align-top items-start w-full gap-10 mt-5 mb-5 px-10">
            <div className="grid md:grid-cols-2 gap-none md:gap-10 w-full">
              <Image
                src={validUrls[0]}
                className="h-auto md:w-96 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0"
                height="400"
                width="400"
                alt="thumbnail"
              />
              <div className="grid grid-cols-4 md:grid-cols-2 gap-1 mt-3">
                  <div>
                    <Image
                      src={validUrls[2]}
                      className="w-auto object-cover object-center rounded-lg gap-10 !m-0 !p-0"
                      height="100"
                      width="100"
                      alt="thumbnail"
                    />
                  </div>
              </div>
            </div>
            <div className="gap-5">
              <DrawerTitle className="mb-3">{rentproduct.name}</DrawerTitle>
              <DrawerTitle className="mb-3">@username</DrawerTitle>
              <DrawerDescription className="mb-3 h-auto md:h-48">
                {rentproduct.description}
              </DrawerDescription>
              <div className="md:grid md:grid-cols-2 gap-3 justify-end">
                <button className="bg-white relative px-2 block w-full text-indigo-600 rounded-md h-10 mb-3 font-medium text-xs md:text-lg">
                  Add to Cart
                </button>
                <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium text-xs md:text-lg">
                  <Link href={`/rent/${rentproduct.id}`}>Try Now</Link>
                </button>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
};
};

export default RentListing;



const ProductPlaceholder = () => {
  return (
    <div className="flex flex-col w-full">
      <div className="relative bg-zinc-100 aspect-square w-full overflow-hidden rounded-xl">
        <Skeleton className="h-full w-full" />
      </div>
    </div>
  );
};
