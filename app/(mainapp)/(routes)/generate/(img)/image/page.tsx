"use client";

import Loader from "@/components/Loader";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import Container from "@/components/ui/container";
import * as z from "zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import GlobalCard from "@/app/card";

const Imgen = () => {
  const [model, setModel] = useState<any>([]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch(`/api2/models?type=image`);
        const getdata = await res.json();
        setModel(getdata.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchModels();
  }, []);

  // console.log(model);

  return (
    <>
      <Loader />
      <Container>
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4 md:gap-0 px-4 py-8 relative mt-10 md:mt-12">
          <div className="self-start md:self-auto my-4 md:my-0 md:absolute md:left-4 md:top-8">
            <button
              onClick={() => router.push("/generate")}
              className="text-white px-3 bg-[hsl(var(--primary))] py-2 rounded-lg shadow-md hover:bg-[hsl(var(--primary)/0.8)] transition-all duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center mx-auto">
            <h2 className="text-3xl md:text-5xl font-bold text-[hsl(var(--foreground))]">
              Explore AI Models
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] md:text-lg mt-4">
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
            //     <CardBody className="relative card-border-enhanced rounded-xl overflow-hidden cursor-pointer flex flex-col h-auto w-full bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]">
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
            //           className="text-lg font-bold text-[hsl(var(--card-foreground))] line-clamp-1 capitalize"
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
      </Container>
    </>
  );
};

export default Imgen;
