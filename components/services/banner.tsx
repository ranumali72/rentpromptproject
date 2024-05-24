"use Client";
import { Button } from "@/components/ui/button";
import { GlowingStarsBackground, Illustration } from "../ui/glowing-stars";
import Link from "next/link";
import { Icons } from "../Icons";
import Image from "next/image";
import { motion } from "framer-motion";
import React from "react";
import { ImagesSlider } from "../ui/serviceslider";
// import { ImagesSlider } from "../ui/images-slider";

const ServiceBanner = () => {
  // const images = [
  //   "/img/bg-services2.jpg",
  //   "/img/bg-services3.jpg",
  //   "/img/bg-services4.jpg",
  // ];
  return (
    <>
      {/* <div className="relative isolate px-6 pt-10 lg:px-8 min-h-[370px] bg-card">
        <Image
          src="/img/bg-services3.jpg"
          width={1265}
          height={370}
          alt="adjf"
          className="absolute inset-x-0 w-full h-full top-0 object-cover"
        />
        <div className="mx-auto max-w-3xl my-19 lg:my-19 z-index-9 relative">
          <div className="hidden sm:mb-8 sm:flex sm:justify-center"></div>
          <div className="text-center">
            <Link
              href="/"
              className="flex
             justify-center mb-4"
            >
              <Icons.logo className="h-8 w-auto fill-primary" />
              <h1 className="text-xl ml-2 italic font-semibold ">
                RENTPROMPTS SERVICES
              </h1>
            </Link>
            <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-6xl">
              TRANSFORMING IDEAS INTO REALITY
            </h1>
          </div>
        </div>
      </div> */}

      <div className="flex bg-white justify-center" style={{ height: "387px" }}>
        <div className="flex items-center text-center lg:text-left px-8 md:px-12 lg:w-1/2">
          <div>
            <h2 className="text-3xl font-semibold text-gray-800 md:text-4xl flex items-center">
              <span>
                {" "}
                <Icons.logo className="h-8 w-auto me-2" />
              </span>
              RENTPROMPTS <span className="text-indigo-600 ms-2">SERVICES</span>
            </h2>
            <p className="mt-2 text-sm text-gray-500 md:text-base">
              TRANSFORMING IDEAS INTO REALITY
            </p>
            <div className="flex justify-center lg:justify-start mt-6">
              <Link
                className="px-4 py-3 bg-gray-900 bg-gradient-to-br from-indigo-600 to-indigo-700 text-white text-xs font-semibold rounded hover:bg-gray-800"
                href="#"
              >
                Get Started
              </Link>
              <Link
                className="mx-4 px-4 py-3 bg-gray-300 text-gray-900 text-xs font-semibold rounded hover:bg-gray-400"
                href="#"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
        <div
          className="hidden lg:block lg:w-1/2"
          style={{ clipPath: "polygon(10% 0, 100% 0%, 100% 100%, 0 100%)" }}
        >
          <div className="rounded-tl rounded-br relative h-full">
            <Image
              className="rounded-tl rounded-br"
              src="/img/bg-services3.jpg"
              alt="Background Image"
              layout="fill"
              objectFit="cover"
              quality={80}
            />
            <div className="absolute inset-0 bg-black opacity-25"></div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ServiceBanner;
