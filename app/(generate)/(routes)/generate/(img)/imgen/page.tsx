"use client";

import Loader from "@/components/Loader";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card"; // Adjust path as necessary
import Container from "@/components/ui/container";
import * as z from "zod";
//import { useState, useEffect } from 'react';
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

const Imgen = () => {
  const [model, setModel] = useState<any>([]);
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when the path changes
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

  // const handleMouseDown = (e) => {
  //   const startY = e.clientY;
  //   const startHeight = iframeHeight;

  //   const handleMouseMove = (e) => {
  //     const newHeight = startHeight + (e.clientY - startY);
  //     setIframeHeight(newHeight);
  //   };

  //   const handleMouseUp = () => {
  //     window.removeEventListener('mousemove', handleMouseMove);
  //     window.removeEventListener('mouseup', handleMouseUp);
  //   };

  //   window.addEventListener('mousemove', handleMouseMove);
  //   window.addEventListener('mouseup', handleMouseUp);
  // };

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
              <CardContainer className="inter-var p-2" key={m.id}>
                <CardBody className="bg-indigo-100 relative group/card border-black/[0.1] rounded-xl p-3 border cursor-pointer min-h-[220px] min-w-[390px]">
                  {/* Set a smaller minimum height */}
                  <CardItem
                    translateZ="40"
                    className="text-xl font-bold text-neutral-600"
                  >
                    {m.name}
                  </CardItem>
                  <CardItem
                    as="p"
                    translateZ="40"
                    className="text-neutral-500 text-sm mt-2 line-clamp-3 overflow-hidden" // Show 3 lines of description
                  >
                    {m.description ||
                      "Effortlessly generate stunning images using our AI model."}
                  </CardItem>
                  <CardItem
                    as="p"
                    translateZ="40"
                    className="text-neutral-500 text-sm max-w-sm mt-2"
                  >
                    <p className="truncate text-medium font-bold flex items-center">
                      Cost:{" "}
                      {m.cost === 0 ? (
                        <span className="ml-1">Free</span>
                      ) : (
                        <>
                          {m.cost}{" "}
                          <img
                            src={coinImage.src}
                            alt="Coin"
                            style={{ width: "15px", height: "16px" }}
                            className="inline ml-[2px]"
                            loading="lazy"
                          />
                        </>
                      )}{" "}
                    </p>
                  </CardItem>
                  <div className="absolute bottom-5 right-5 flex justify-end items-end mt-4">
                    <CardItem
                      translateZ={40}
                      className="px-4 py-2 rounded-lg bg-background text-white text-xs font-bold"
                    >
                      <ArrowRight className="w-4 h-4 cursor-pointer" />
                    </CardItem>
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
