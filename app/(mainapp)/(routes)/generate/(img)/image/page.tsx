"use client";

import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import GlobalCard from "@/app/card";
import * as z from "zod";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import Image from "next/image";
import { fetchModelsByType } from "@/services/models/modelServices";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { Skeleton } from "@/components/ui/skeleton";

const Imgen = () => {
  // const [model, setModel] = useState<any>([]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {
  //       // const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?type=image`);
  //       // const getdata = await res.json();
  //       const data = await fetchModelsByType("image");
  //       console.log("Data>>>", data);
  //       setModel(data.data);
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };
  //   fetchModels();
  // }, []);
  const {
    items: model,
    loading,
    hasMore,
    observerRef,
  } = useInfiniteScroll({
    fetchFn: async (page: number) => {
      const data = await fetchModelsByType("image", page); // pass page + limit
      return {
        data: data.data, // API returns { data, pagination }
        pagination: data.pagination,
      };
    },
  });
  // Ensure modelImage exists and is an array with at least one element
  // if (Array.isArray(model?.modelImage) && model?.modelImage.length > 0) {
  //   const imageUrl = model?.modelImage[0]?.image?.url;
  // } else {
  //   console.error("modelImage array is undefined or empty.");
  // }

  return (
    <>
      {/* <Loader /> */}
      <Container>
        <div className="px-4 py-8 relative mt-10 md:mt-12">
          <div className="flex flex-col items-start gap-2">
            <div className="self-start mb-2">
              <button
                onClick={() => router.push("/generate")}
                className="card-border-enhanced bg-card text-card-foreground px-3 py-2 rounded-lg shadow-md hover:bg-secondary transition-all duration-200 card-title"
                style={{ boxShadow: "0 2px 8px 0 rgba(0,0,0,0.10)" }}
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-[hsl(var(--foreground))]">
              Explore AI Models
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] md:text-lg mt-2">
              Generate content using advanced AI models with ease.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 px-4 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
          {model?.map((model: any) => (
             <GlobalCard
                key={model.id}
                id={model.id}
                isModel={true}
                isFeatured={model.isFeatured}
                name={model.name}
                description={model.description}
                images={model?.modelImage}
                modelType={model.type}
                organization={model.organization}
                href={`/generate/image/${model.id}`}
                totalCost={model.cost}
              />
               ))}
              
{
            // <Link
            //   prefetch={true}
            //   href={`/generate/image/${m.id}`}
            //   key={m.id}
            //   className="h-full"
            // >
            //   <CardContainer className="p-2 w-full">
            //     <CardBody className="relative card-border-enhanced rounded-xl overflow-hidden cursor-pointer flex flex-col h-auto w-full bg-[hsl(var(--card))] text-foreground">
            //       <div className="relative">
            //         <Image
            //           src={
            //             m?.modelImage[0]?.image?.url ||
            //             "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU_deW0kRi7dabGk6lVHIdhzKsgnHgad5MOt6A8FZkiVtiZx9UTbSyh0gmCQ3plai6jVw&usqp=CAU"
            //           }
            //           alt={m.name}
            //           width="100"
            //           height="80"
            //           objectFit="cover"
            //           className="w-full h-60 sm:h-52 md:h-44 object-cover aspect-video"
            //         />
            //         {m?.isFeatured && (
            //           <div className="absolute top-0 -left-0 z-20">
            //           <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
            //             FEATURED
            //             <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
            //           </div>
            //         </div>
            //         )}
            //       </div>

            //       <div className="relative z-10 flex flex-col p-4 bg-gradient-to-br from-[hsl(var(--card))] via-[hsl(var(--card)/0.8)] to-[hsl(var(--card))] h-40">
            //         <CardItem
            //           translateZ="40"
            //           className="text-lg font-bold text-foreground line-clamp-1 capitalize"
            //         >
            //           {m.organization}/{m.name}
            //         </CardItem>

            //         <CardItem
            //           as="p"
            //           translateZ="40"
            //           className="text-[hsl(var(--muted-foreground))] text-sm mt-2 line-clamp-3 first-letter:uppercase"
            //         >
            //           {m.description ||
            //             "Effortlessly generate stunning images using our AI model."}
            //         </CardItem>

            //         <CardItem
            //           as="p"
            //           translateZ="40"
            //           className="text-[hsl(var(--muted-foreground))] absolute bottom-2 text-sm flex items-center bg-white/10 px-2 py-1 rounded-lg"
            //         >
            //           <span className="font-bold">Cost: </span>
            //           {m.cost === 0 ? (
            //             <span className="ml-1">Free</span>
            //           ) : (
            //             <span className="ml-1 flex items-center">
            //               {m.cost}
            //               <Image
            //                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
            //                 alt="Coin"
            //                 width={16}
            //                 height={16}
            //                 className="ml-1 w-4 h-4"
            //               />
            //             </span>
            //           )}
            //         </CardItem>

            //         <div className="mt-auto absolute bottom-0 right-0 p-2 flex justify-end">
            //           <CardItem
            //             translateZ={40}
            //             className="flex items-center justify-center px-4 py-2 rounded-lg bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] hover:text-white text-xs font-bold hover:bg-[hsl(var(--primary))]"
            //           >
            //             <ArrowRight className="w-4 h-4" />
            //           </CardItem>
            //         </div>
            //       </div>
            //     </CardBody>
            //   </CardContainer>
            // </Link>
}
        </div>
        {hasMore && (
          <div
            ref={observerRef}
            className="h-10 flex justify-center items-center"
          >
            {loading && <Skeleton className="mr-2 h-4 w-4 " />}
          </div>
        )}
      </Container>
    </>
  );
};

export default Imgen;
