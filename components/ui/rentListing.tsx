// "use client";

// import { useState, useEffect } from "react";
// import Image from "next/image";
// import { cn } from "@/lib/utils";
// import {
//   Drawer,
//   DrawerContent,
//   DrawerTitle,
//   DrawerDescription,
// } from "@/components/ui/drawer";
// import Link from "next/link";
// import { Skeleton } from "./skeleton";
// import { Rapp } from "@/server/payload-types";
// import RentProduct from "../RentProducts";

// interface RentListingProps {
//   rentproduct: Rapp | null;
//   index: number;
//   className?: string;
// }

// const RentListing = ({ rentproduct, index, className }: RentListingProps) => {
//   const [isVisible, setIsVisible] = useState<boolean>(false);
//   const [isSuccess, setIsSuccess] = useState<boolean>(false);

//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       setIsSuccess(false);
//     }, 2000);

//     return () => clearTimeout(timeout);
//   }, [isSuccess]);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setIsVisible(true);
//     }, index * 75);

//     return () => clearTimeout(timer);
//   }, [index]);

//   const validUrls = rentproduct?.images
//     .map(({ image }) => (typeof image === "string" ? image : image.url))
//     .filter(Boolean) as string[];

//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [activeImage, setActiveImage] = useState(validUrls ? validUrls[0] : "");
//   const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

//   const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

//   if (!rentproduct || !isVisible) return <ProductPlaceholder />;

//   const toggleDescription = () =>
//     setIsDescriptionExpanded(!isDescriptionExpanded);

//   return (
//     <>
//       <div
//         className={cn(
//           "w-auto max-w-96 bg-transparent rounded-lg overflow-hidden relative cursor-pointer",
//           className
//         )}
//         onClick={() => setIsDrawerOpen(true)}
//       >
//         <div className="h-full aspect-ratio-3/2">
//           <Image
//             alt="image"
//             className="h-full w-full object-cover object-center"
//             width="1000"
//             height="1000"
//             src={validUrls[0]}
//           />
//           <div className="text-white absolute bg-indigo-500 bg-black/[0.4] p-2 backdrop-blur-md w-full h-10 bottom-0 left-0 z-20">
//             <div className="flex flex-row gap-2">
//               <p className="font-bold text-md">{rentproduct.name}</p>
//             </div>
//           </div>
//           <div className="absolute top-2 left-2 bg-indigo-500 px-2 py-1 rounded text-xs">
//             {rentproduct.modelType}
//           </div>
//           <div className="absolute top-2 right-2 bg-indigo-500 px-2 py-1 rounded text-xs">
//             4.0 ★
//           </div>
//         </div>
//       </div>
//       <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
//         <DrawerContent className="max-h-[calc(100vh-6rem)] py-4 justify-between">
//           <div className="flex flex-col md:flex md:flex-row mx-6 md:mx-20 gap-10">
//             <div className="flex flex-col md:flex-row gap-4 md:w-1/2">
//               <Image
//                 src={validUrls[0]}
//                 className="h-60 w-60 object-cover object-center rounded-lg"
//                 height="400"
//                 width="400"
//                 alt="thumbnail"
//               />
//               <div className="grid grid-cols-4 md:grid-cols-2 gap-2 mt-2">
//                 {validUrls.slice(1).map((imageSrc, index) => (
//                   <div key={index} onClick={() => handleImageClick(imageSrc)}>
//                     <Image
//                       src={imageSrc}
//                       className={`w-auto object-cover object-center rounded-lg ${
//                         activeImage === imageSrc
//                           ? "border-2 border-indigo-500"
//                           : ""
//                       }`}
//                       height="100"
//                       width="100"
//                       alt="thumbnail"
//                     />
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div className="mt-4 md:w-1/2 flex-grow">
//               <DrawerTitle className="mb-3">{rentproduct.name}</DrawerTitle>
//               <DrawerTitle className="mb-3">@username</DrawerTitle>
//               <DrawerDescription className="mb-3">
//                 {isDescriptionExpanded
//                   ? rentproduct.description
//                   : `${rentproduct.description.substring(0, 100)}...`}
//                 <span
//                   className="text-indigo-500 cursor-pointer"
//                   onClick={toggleDescription}
//                 >
//                   {isDescriptionExpanded ? " Show less" : " Show more"}
//                 </span>
//               </DrawerDescription>
//               <p className="text-xl font-bold mb-3">{rentproduct.price}</p>
//               <div className="flex gap-2">
//                 <button className="bg-white w-full text-indigo-600 rounded-md h-10 font-medium">
//                   Add to Cart
//                 </button>
//                 <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium">
//                   <Link href={`/rent/${rentproduct.id}`}>Try Now</Link>
//                 </button>
//               </div>
//             </div>
//           </div>
// <<<<<<< Updated upstream:components/ui/rentListing.tsx
//         ))}
//       </div>
//     </div>
//     <div className="mt-4 md:w-1/2 flex-grow">
//       <DrawerTitle className="mb-3">{rentproduct.name}</DrawerTitle>
//       <DrawerTitle className="mb-3">@username</DrawerTitle>
//       <DrawerDescription className="mb-3">
//         {isDescriptionExpanded ? rentproduct.description : `${rentproduct.description?.substring(0, 100)}...`}
//         <span className="text-indigo-500 cursor-pointer" onClick={toggleDescription}>
//           {isDescriptionExpanded ? " Show less" : " Show more"}
//         </span>
//       </DrawerDescription>
//       <p className="text-xl font-bold mb-3">{rentproduct.price}</p>
//       <div className="flex gap-2">
//       <button
//       className="bg-white w-full text-indigo-600 rounded-md h-10 font-medium">
//       Add to Cart
//     </button>
//         <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium">
//           <Link href={`/rent/${rentproduct.id}`}>Try Now</Link>
//         </button>
//       </div>
//     </div>
//     </div>
//   </DrawerContent>
// </Drawer>
// =======
//         </DrawerContent>
//       </Drawer>
// >>>>>>> Stashed changes:components/ui/rentcard.tsx
//     </>
//   );
// };

// export default RentListing;

// const ProductPlaceholder = () => {
//   return (
//     <div className="flex flex-col w-full">
//       <div className="relative bg-zinc-100 aspect-video w-full overflow-hidden rounded-xl">
//         <Skeleton className="h-full w-full" />
//       </div>
//     </div>
//   );
// };




"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import Link from "next/link";
import { Skeleton } from "./skeleton";
import { Rapp } from "@/server/payload-types";
import RentProduct from "../RentProducts";

interface RentListingProps {
  rentproduct: Rapp | null;
  index: number;
  className?: string;
}

const RentListing = ({ rentproduct, index, className }: RentListingProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsSuccess(false)
    }, 2000)

    return () => clearTimeout(timeout)
  }, [isSuccess])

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
  const [activeImage, setActiveImage] = useState(validUrls ? validUrls[0] : "");
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

  if (!rentproduct || !isVisible) return <ProductPlaceholder />;

  const toggleDescription = () => setIsDescriptionExpanded(!isDescriptionExpanded);

  

  return (
    <>
      <div
        className={cn(
          "w-auto max-w-96 bg-transparent rounded-lg overflow-hidden relative cursor-pointer",
          className
        )}
        onClick={() => setIsDrawerOpen(true)}
      >
        <div className="h-full aspect-ratio-3/2">
          <Image
            alt="image"
            className="h-full w-full object-cover object-center"
            width="1000"
            height="1000"
            src={validUrls[0]}
          />
          <div className="text-white absolute bg-indigo-500 bg-black/[0.4] p-2 backdrop-blur-md w-full h-10 bottom-0 left-0 z-20">
            <div className="flex flex-row gap-2">
              <p className="font-bold text-md">{rentproduct.name}</p>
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
  <DrawerContent className="max-h-[calc(100vh-6rem)] py-4 justify-between">
    <div className="flex flex-col md:flex md:flex-row mx-6 md:mx-20 gap-10">
    <div className="flex flex-col md:flex-row gap-4 md:w-1/2">
      <Image
        src={validUrls[0]}
        className="h-60 w-60 object-cover object-center rounded-lg"
        height="400"
        width="400"
        alt="thumbnail"
      />
      <div className="grid grid-cols-4 md:grid-cols-2 gap-2 mt-2">
        {validUrls.slice(1).map((imageSrc, index) => (
          <div key={index} onClick={() => handleImageClick(imageSrc)}>
            <Image
              src={imageSrc}
              className={`w-auto object-cover object-center rounded-lg ${activeImage === imageSrc ? "border-2 border-indigo-500" : ""}`}
              height="100"
              width="100"
              alt="thumbnail"
            />
          </div>
        ))}
      </div>
    </div>
    <div className="mt-4 md:w-1/2 flex-grow">
      <DrawerTitle className="mb-3">{rentproduct.name}</DrawerTitle>
      <DrawerTitle className="mb-3">@username</DrawerTitle>
      <DrawerDescription className="mb-3">
        {isDescriptionExpanded ? rentproduct.description : `${rentproduct.description?.substring(0, 100)}...`}
        <span className="text-indigo-500 cursor-pointer" onClick={toggleDescription}>
          {isDescriptionExpanded ? " Show less" : " Show more"}
        </span>
      </DrawerDescription>
      <p className="text-xl font-bold mb-3">{rentproduct.price}</p>
      <div className="flex gap-2">
      <button
      className="bg-white w-full text-indigo-600 rounded-md h-10 font-medium">
      Add to Cart
    </button>
        <button className="bg-gradient-to-br from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium">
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

export default RentListing;

const ProductPlaceholder = () => {
  return (
    <div className="flex flex-col w-full">
      <div className="relative bg-zinc-100 aspect-video w-full overflow-hidden rounded-xl">
        <Skeleton className="h-full w-full" />
      </div>
    </div>
  );
};

