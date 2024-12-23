"use client";

import * as z from "zod";
import { VideoIcon} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useRef, useState } from 'react'
import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import coinImage from "../../../../../../public/img/coin-png.png";
import { ArrowLeft, ArrowRight, Music } from "lucide-react";
import router from "next/router";

const Video = () =>  {
  // const iframeRef = useRef<HTMLIFrameElement>(null);
  // const [iframeHeight, setIframeHeight] = useState(0);
  // useEffect(() => {
  //   const observer = new MutationObserver((mutations) => {
  //     if (mutations.some(m => m.target === iframeRef.current?.contentDocument?.body)) {
  //       setIframeHeight(iframeRef.current?.contentDocument?.body.scrollHeight || 1400);
  //     }
  //   });
  //   if (iframeRef.current) {
  //     const targetNode = iframeRef.current.contentDocument?.body;
  //     if (targetNode) {
  //       observer.observe(targetNode, { childList: true, subtree: true });
  //     }
  //   }
  //   return () => observer.disconnect();
  // }, []);


  const [model, setModel] = useState<any>([]);
  const router = useRouter();

  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top when the path changes
  }, [pathname]);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch(`/api2/models?type=vedio`);
        const getdata = await res.json();
        setModel(getdata.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchModels();
  }, []);
  console.log("model " , model.name);

  return (
    <>
      <Loader />
      <Container>
        {/* <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="CogVideoX-2B"
            description="Our most advanced video generating model."
            icon={VideoIcon}
            iconColor="text-yellow-500"
          />
        
          <div className={cn('h-[1400px]', iframeHeight > 0 && `h-[${iframeHeight}px]`)}> 
            <iframe
              ref={iframeRef}
              src="https://thudm-cogvideox.hf.space/?__theme=dark"
              className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
              scrolling="no"
            />
          </div>
        </div> 
        */}


        <div className="mb-8 md:mt-8 py-8 my-4 px-4 md:px-0 space-y-4">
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
            <Link href={`/generate/musicgen/${m.id}`} key={m.id}>
              <CardContainer className="inter-var px-2 " key={m.id}>
                <CardBody className="bg-indigo-100  relative group/card border-black/[0.1] rounded-xl p-3 border cursor-pointer min-h-[220px] min-w-[390px]">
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

export default Video