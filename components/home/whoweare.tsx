'use client';

import Image from "next/image";
import { Icons } from "../Icons";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { AlignEndHorizontal, Bot, Code2, Database, Grid, Library, Sparkles, Store, Wand2 } from "lucide-react";
import Link from "next/link";
import React from "react";
import dynamic from 'next/dynamic';
import PortalSvg from "./portalSvg";
import TestimonialSection from "./TestimonialSection";
import InfoSection from "./InfoSection";
import CTASection from "./CTASection";

// const TestimonialSection = dynamic(() => import('./TestimonialSection'), { ssr: false });
// const InfoSection = dynamic(() => import('./InfoSection'), { ssr: false });
// const CTASection = dynamic(() => import('./CTASection'), { ssr: false });
// const PortalSvg = dynamic(() => import('./portalSvg'), { ssr: false });


const WhoWeAre = React.memo(() =>{
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-4 rounded md:rounded-lg">       
      <div className="relative pt-6">
          <div
            className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
          <section className="relative md:px-4 py-16 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col justify-center">
              <h2 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                The Ultimate AI
                <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">
                  {" "}
                  Marketplace & Studio
                </span>
              </h2>
              <p className="mb-8 text-lg text-gray-300 md:text-xl">
                Discover, create, and monetize AI assets. From prompts to full applications, rentprompts is
                your one-stop platform for generative AI innovation.
              </p>
              <div className="flex flex-row gap-4">
                <Link href="/marketplace">
                <Button variant="white">
                  Explore Marketplace
                </Button>
                </Link>
                <Link href="https://rentprompts.ai/">
                <Button variant="gradient">
                  Launch AI Studio
                </Button>
                </Link>
              </div>
            </div>
            <div className="relative flex flex-col items-center justify-center aspect-square md:aspect-auto">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative h-64 w-64 md:h-96 md:w-96">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-purple-500/20 blur-3xl" />
                  <div className="absolute inset-0 animate-pulse rounded-full bg-pink-500/20 blur-3xl animation-delay-1000" />
                </div>
              </div>
              <PortalSvg className="w-3/4 h-3/4"/>
            </div>
          </div>
        </div>
      </section>
          <div
            className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
        </div>

        {/* Feature section */}

 
        {/* Testimonial section */}
        <TestimonialSection/>

        {/* Info section */}
        <InfoSection/>
      {/* CTA Section */}
      <CTASection/>
      </MaxWidthWrapper>
    </>
  );
});


export default WhoWeAre;
