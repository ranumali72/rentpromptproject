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
      <div className="relative isolate px-6 pt-10 lg:px-8 min-h-[370px] bg-card">
        <Image
          src="/img/bg-services3.jpg"
          width={1265}
          height={370}
          alt="adjf"
          className="absolute inset-x-0 w-full h-full top-0 object-cover"
        />
        <div className="mx-auto max-w-3xl my-20 lg:my-20 z-index-9 relative">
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
            {/* <p className="mt-6 text-lg leading-8 text-gray-300 dark:text-gray-300">
              Announcing our next place of renting
            </p>  */}
            {/* <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button size="lg" className=" py-6 text-xl">
                <Link href="/sign-in">Get started</Link>
              </Button>
              <Link href="/sell">
                <Button variant="outline" size="lg" className=" py-6 text-xl">
                  Learn more <span aria-hidden="true">→</span>
                </Button>
              </Link>
            </div>  */}
          </div>
        </div>
        {/* <Illustration mouseEnter={false} /> */}

        {/* <div
          className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
          aria-hidden="true"
        >
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[40.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"></div>
        </div>
        <div
          className="absolute inset-x-0 top-[40px] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
          aria-hidden="true"
        >
          <div className="relative left-[0] aspect-[1155/678] w-[40px] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[0] sm:w-[100.1875rem]"></div>
        </div> */}
      </div>
      {/* <ImagesSlider className="h-[40rem]" images={images}>
        <motion.div
          initial={{
            opacity: 0,
            y: -80,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          className="z-50 flex flex-col justify-center items-center"
        >
          <motion.p className="font-bold text-xl md:text-6xl text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 py-4">
            The hero section slideshow <br /> nobody asked for
          </motion.p>
          <button className="px-4 py-2 backdrop-blur-sm border bg-emerald-300/10 border-emerald-500/20 text-white mx-auto text-center rounded-full relative mt-4">
            <span>Join now →</span>
            <div className="absolute inset-x-0  h-px -bottom-px bg-gradient-to-r w-3/4 mx-auto from-transparent via-emerald-500 to-transparent" />
          </button>
        </motion.div>
      </ImagesSlider> */}
    </>
  );
};
export default ServiceBanner;
