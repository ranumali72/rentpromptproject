import Container from "@/components/ui/container";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import ProductList from "@/components/ProductList";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import ProductReel from "@/components/ProductReel";
import Link from "next/link";
import {
  GlowingStarsBackground,
  Illustration,
} from "@/components/ui/glowing-stars";
import { useState } from "react";
import { ParallaxScroll } from "@/components/ui/parallax-scroll";
import CarouselCard from "@/components/ui/carouselcard";
import { LayoutGrid } from "@/components/ui/layoutgrid";
import { LayoutGridDemo } from "@/components/ui/layoutgridelem";

const images = [
  {
     img: "/img/prompt1.png",
     prompt: "Cube cutout of an isometric living room, isometric 3d render, pastel colors, soft lighting, high detail behance, ray tracing.",
    
  },
  {
    img: "/img/prompt2.png",
    prompt: "a hysteric news reporter, with exaggerated features and a flurry of wild gestures,Their eyes widen comically, comic style.",

  },
  {
    img: "/img/prompt3.png",
    prompt: "ultra futuristic minimal design bike Designed by 8k resolution,hyper realistic, detailed render, extremely complex and advanced chassis, natural dirt and debris detail, Teenage Engineering, Stunning details.",

  },
  {
    img: "/img/prompt4.png",
    prompt: "A smile arctic fox, illustrate by duncan beedie children book illustration, simple, cute, full colour, minimalist, detailed, vector illustration.",

  },
  {
    img: "/img/prompt5.png",
    prompt: "A father and son raccoon playing baseball while celebrating fathers day, life-like.",

  },
  {
    img: "/img/prompt6.png",
    prompt: "An imaginative illustration of a software developer exploring a new language. The illustration is vibrant and dynamic, with bold colors and clean lines. The developer is shown with a determined expression.",

  },
  {
    img: "/img/prompt7.png",
    prompt: "A 45 year old masculine man with trim beard in futuristic long coat shoots a sleek laser gun at a flying black patrol bot with robotic tentacles inside space port, realistic, futuristic, sci-fi.",

  },
  {
    img: "/img/prompt8.png",
    prompt: "1 woman, beautiful, 25 years old, short hair, standing in the rain, studio ghibli style illustration, wide angle.",

  },
  {
    img: "/img/prompt9.png",
    prompt: "A small hedgehog holding a piece of watermelon with its tiny paws, taking little bites, eyes closed in delight, cute ink sketch style illustration.",

  },
  {
    img: "/img/prompt10.png",
    prompt: "White purple Dragon Cat with wings the wizard, fantasy, anime 90 style, Profile, Steamer Logo.",

  },
  {
    img: "/img/prompt11.png",
    prompt: "colorful blue and purple background with An AI robot making connections with photos.",

  },
  {
    img: "/img/prompt12.png",
    prompt: "Indian man blogging and gaming with a background of software architecture in the style of a cartoon.",

  },
  // "/img/2.png",
  // "/img/3.png",
  // "/img/4.png",
  // "/img/5.png",
  // "/img/6.png",
  // "/img/7.png",
  // "/img/8.png",
];




import WhoWeAre from "../components/ui/whoweare";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import { CustomTools } from "@/components/ui/custTool";
import JoinOurCommunity from "@/components/ui/ourcommunity";
import { Metadata } from "next";


export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute:"Renprompt",
  },

  description: "Home page",
};
const products = [
  {
    id: "1",
    category: "prompts",
    name: "3d",
    price: "$3.00",
    images: ["/img/1.png"],
  },
  {
    id: "2",
    category: "prompts",
    name: "2-d",
    price: "$3.00",
    images: ["/img/2.png"],
  },
  {
    id: "3",
    category: "prompts",
    name: "audio",
    price: "$1.00",
    images: ["/img/3.png"],
  },
  {
    id: "4",
    category: "material",
    name: "A7 IV",
    price: "$2.00",
    images: ["/img/4.png"],
  },
  {
    id: "5",
    category: "prompts",
    name: "chatbot",
    price: "$2.00",
    images: ["/img/5.png"],
  },
  {
    id: "6",
    category: "prompts",
    name: "AImovie",
    price: "$3.00",
    images: ["/img/6.png"],
  },
  {
    id: "7",
    category: "prompts",
    name: "movie",
    price: "$1.00",
    images: ["/img/1.png"],
  },
  {
    id: "8",
    category: "prompts",
    name: "unbound",
    price: "$6.00",
    images: ["/img/2.png"],
  },
];

export default async function Home() {
  return (
    <Container>
      <div className="space-y-10 pb-4">
        <div className="relative isolate px-6 lg:px-2">
          <GlowingStarsBackground className="absolute -z-10 inset-x-0 top-[calc(100%-42rem)] lg-top-[calc(100%-32rem)]" />

          <div className="mx-14 sm:max-w-2xl md:max-w-full lg:max-w-full my-32 sm:my-0 gap-10 ">
            <div className="hidden sm:mb-8 sm:flex sm:justify-center"></div>
            <div className="text-center lg:text-left md:mx-10 items-center justify-center md:flex md:flex-cols-2">
              <div>
                <h1 className="text-4xl font-bold tracking-tight justify text-primary sm:text-6xl">
                  Create, Explore, Sell <br /> Rent Prompts
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-300 dark:text-gray-300">
                  Announcing our next place of renting
                </p>
                <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                  <Button
                    size="lg"
                    className=" py-7 text-sm lg:text-xl lg:mr-6 font-extrabold text-primary-muted bg-white text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                  >
                    <Link href="/sign-in">Get started</Link>
                  </Button>
                  <Link href="/sell">
                    <Button
                      size="lg"
                      className=" py-7 text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                    >
                      <Link href="/#">Learn more →</Link>
                    </Button>
                  </Link>
                </div>
              </div>
              <LayoutGridDemo />
            </div>
          </div>
          <Illustration mouseEnter={false} />
          <div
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
          </div>
        </div>
        <div className="relative top-[-160px]">
          <CustomTools />
        </div>
        <div className="flex flex-col gap-y-6 px-4 sm:px-6 lg:px-8">
          {/* <h1 className="text-2xl">Popular Products</h1>
            <ProductList items={products} /> */}
          <ProductReel
            query={{ sort: "desc", limit: 5 }}
            href="/products?sort=recent"
            title="Brand new"
          />
          <ProductReel
            query={{ sort: "desc", limit: 5 }}
            href="/products?sort=recent"
            title="Trending Products"
          />
          <ProductReel
            query={{ sort: "desc", limit: 5 }}
            href="/products?sort=recent"
            title="Popular Products"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl px-8 py-8">
            Top Generations
          </h1>
          <ParallaxScroll images={images} />
        </div>
      </div>
      <WhoWeAre/>

      <JoinOurCommunity/>
    </Container>
  );
}
