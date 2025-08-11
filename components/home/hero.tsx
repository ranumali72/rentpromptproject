// "use client";

// import React from 'react';
// import ButtonRotatingBackgroundGradient from './moderngradiant';
// import MorphingText from './morphingtext';
// import AnimatedDiv from './AnimatedDiv';
// import GetStarted from '../GetStarted';
// import Link from 'next/link';
// import { Button } from '../ui/button';
// import { Icons } from '../Icons';
// import Image from 'next/image';



// const Hero = () => {
//     return (
//         <section className="text-foreground w-full h-fit bg-transparent">
//         <div className="absolute -z-10 opacity-60 -bottom-40 left-0 right-0 top-0 bg-[linear-gradient(to_right,hsl(var(--primary))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary))_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
//         <div className="flex flex-col items-center justify-start pt-8 md:pt-12 pb-4 md:pb-6">
//           <div className='px-4'>
//           <ButtonRotatingBackgroundGradient>
//             Turn Ideas into Revenue by Bridging Human-AI Collaboration
//           </ButtonRotatingBackgroundGradient>
//           </div>
//           <div className="relative text-4xl">
//             <div className="max-sm:hidden absolute top-8 -left-16 md:-left-28 md:-top-12 flex -rotate-45">
//               <div className=" motion-preset-stretch motion-duration-2000">
//               <Image
//               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//               width={64}
//               height={64}
//               alt="Coin"
//               />
//               </div>
//             </div>
//             <div className="max-sm:hidden absolute -top-2 -right-24 rotate-12 motion-preset-spin motion-duration-2000">
//             <Image
//               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/chat-gpt-logo.svg`}
//               width={48}
//               height={48}
//               alt="open ai"
//               />
//             </div>

//             <div className="hidden md:block absolute text-2xl motion-preset-pulse-sm rotate-12 motion-duration-2000 -top-24 -right-8 md:-right-24 md:top-1/2 -translate-y-1/2  ">
//              no-code
//             </div>

//             <div className="hidden md:block absolute text-2xl max-md:-top-28 md:bottom-20 -left-10 md:-left-32 -rotate-12 motion-opacity-loop-50 motion-duration-[1s]">
//              LoRAs
//             </div>
//             <div className="select-none text-center md:w-[40vw]">
//               <h1 className="mt-6 mb-16 md:mb-10 w-full text-2xl text-foreground">
//                 The Next-Gen AI platform for{" "}
//                 <span><MorphingText className='text-[35pt] lg:text-[5rem] mt-4' texts={[
//                     "Enthusiasts",
//                     "Developers",
//                     "Creators",
//                     "Businesses",
//                     "Researchers",
//                   ]}/></span>
//                 {/* to efficiently Create, Explore, and Monetize AI. */}
//                 <span className='w-full'><MorphingText className='font-normal text-[17pt] text-center h-16 lg:text-[1.5rem]' texts={[
//                     "To learn, and generate text, image, audio, video at one place without any subscription.",
//                     "To develop and optimize AI solutions for Free with live preview and no-code.",
//                     "Fastest and affordable way to turn any AI use case into reality.",
//                     "To collaborate, create and empower your team with cutting edge AI tools to drive growth.",
//                     "To access all models, compare and research seamlessly.",
//                   ]}/></span>
//               </h1>
//             </div>
//           </div>

//           <AnimatedDiv>
//           <div className="mt-6 flex items-center gap-4">
//             <GetStarted />
//             <Link prefetch={true} href="/community">
//               <button
//                className="h-11 px-8 text-center font-medium bg-background hover:bg-accent text-primary-foreground hover:text-secondary-foreground rounded-full text-base shadow-md w-full max-w-xs transition-all duration-200 ease-in-out  border-2 border-border transform hover:translate-y-[-2px] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring will-change-transform">
//                 Learn More
//               </button>
//             </Link>
//           </div>
//           </AnimatedDiv>
//           {/* <MorphingText className="my-20 md:my-10" texts={[
//                     "Anything to Everything",
//                     "Everything to Anything",
//                   ]}/> */}
//           <Icons.herobg className="absolute -z-10 w-11/12 top-44"/>
//         </div>
//       </section>
//     );
// };

// export default Hero;


"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState } from "react"
import GetStarted from "../GetStarted"
import Link from 'next/link';

import CoinBackground from "./CoinBackground"


export default function Hero() {
  return <div className="relative max-w-3xl flex flex-col justify-center items-center mt-16 md:mt-32 lg:mt-32 mx-auto">
    {/* <CoinBackground/> */}
    <div className="relative w-full h-fit">
      <CoinBackground
  coins={[
    {
      size: 200,
      position: { top: "-100px", left: "-160px" },
      rotation: "-rotate-45",
      delay: 0,
      duration: 9,
      amplitude: 20,
    },
    {
      size: 250,
      position: { top: "250px", left: "-30px" },
      rotation: "-rotate-45",
      delay: 2,
      duration: 9,
      amplitude: 25,
    },
    {
      size: 250,
      position: { top: "110px", right: "-140px" },
      rotation: "rotate-[230deg]",
      delay: 4,
      duration: 10,
      amplitude: 25,
    },
  ]}
  opacity={0.8}
/>
    </div>
    

  {/* MAIN CONTENT (in front of coins) */}
  <div className="z-10 text-center">
    <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Breakthrough</span> AI from Data to Deployment
    </p>

    <div className="mt-6 mb-5">
      <p className="text-lg font-semibold max-w-lg mx-auto leading-[1.7] text-center">
        Scale delivers proven data, evaluations, and outcomes to AI labs, governments, and the Fortune 500.
      </p>
    </div>

    <div className="flex items-center justify-center gap-4">
      <GetStarted />
      <Link prefetch={true} href="/community">
        <button
          className="h-11 px-8 text-center font-medium bg-background hover:bg-accent text-primary-foreground hover:text-secondary-foreground rounded-full text-base shadow-md w-full max-w-xs transition-all duration-200 ease-in-out border-2 border-border transform hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring will-change-transform"
        >
          Learn More
        </button>
      </Link>
    </div>

    <p className="mt-32 text-center text-muted-foreground">
      Scale works with Generative AI Companies, U.S. Government Agencies & Enterprises
    </p>
  </div>
</div>


}

