"use client";

import Loader from "@/components/Loader";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card"; 
import Container from "@/components/ui/container";
import * as z from "zod";
import { ArrowLeft, ImageIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import coinImage from "../../../../../../public/img/coin-png.png";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";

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


// Ensure modelImage exists and is an array with at least one element
if (Array.isArray(model?.modelImage) && model?.modelImage.length > 0) {
  const imageUrl = model?.modelImage[0]?.image?.url;
} else {
  console.error("modelImage array is undefined or empty.");
}

  return (
    <>
      <Loader />
      <Container>
        <div className="mb-8 md:mt-8 py-8 my-4 space-y-4">
          <div className="flex justify-start">
            <button
              onClick={() => router.push("/generate")}
              className="flex ml-3 md:ml-10 items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition ease-in-out duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-center">
            Explore AI Models
          </h2>
          <p className="text-white md:text-lg mt-6 text-center">
            Generate content using advanced AI models with ease.
          </p>
        </div>

        {/* Adjusted grid gap and layout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 px-2 lg:grid-cols-3 items-center justify-center">
          {model?.map((m: any) => (
            <Link href={`/generate/imgen/${m.id}`} key={m.id}>
            <CardContainer className="inter-var p-2">
              <CardBody className="relative border shadow-sm rounded-xl overflow-hidden dark:border-neutral-700 dark:shadow-neutral-700/70 min-h-[250px] min-w-[390px] cursor-pointer flex flex-col">
                {/* Background Image */}
                <Image
                  src={m?.modelImage[0]?.image?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU_deW0kRi7dabGk6lVHIdhzKsgnHgad5MOt6A8FZkiVtiZx9UTbSyh0gmCQ3plai6jVw&usqp=CAU"} // Use m.image or a placeholder
                  alt={m.name}
                  layout="fill"
                  objectFit="cover"
                  className="absolute inset-0 w-full h-full"
                />
          
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 to-transparent" />
          
                {/* Card Content */}
                <div className="relative z-10 flex flex-col h-full p-4">
                  {/* Card Title */}
                  <CardItem
                    translateZ="40"
                    className="text-xl font-bold text-white"
                  >
                   {m.organization}/{m.name}
                  </CardItem>
          
                  {/* Card Description */}
                  <CardItem
                    as="p"
                    translateZ="40"
                    className="text-gray-300 text-sm mt-2 line-clamp-3"
                  >
                    {m.description ||
                      "Effortlessly generate stunning images using our AI model."}
                  </CardItem>
          
                  {/* Cost Section */}
                  <CardItem
                    as="p"
                    translateZ="40"
                    className="text-gray-300 text-sm mt-4 flex items-center"
                  >
                    <span className="font-bold">Cost: </span>
                    {m.cost === 0 ? (
                      <span className="ml-1">Free</span>
                    ) : (
                      <span className="ml-1 flex items-center">
                        {m.cost}
                        <img
                          src={coinImage.src}
                          alt="Coin"
                          className="ml-1 w-4 h-4"
                          loading="lazy"
                        />
                      </span>
                    )}
                  </CardItem>
          
                  
                </div>
                {/* Arrow Button */}
                <div className="mt-auto p-2 flex justify-end">
                    <CardItem
                      translateZ={40}
                      className="flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-bold hover:bg-indigo-600"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </CardItem>
                    {/* <CardItem
                      translateZ={40}
                      className="flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-bold hover:bg-indigo-600"
                    >
                      {m.type}
                    </CardItem> */}
                  </div>
              </CardBody>
            </CardContainer>
          </Link>
          
          ))}
        </div>
      </Container>
    </>
  );
};

export default Imgen;
