
import Container from "@/components/ui/container";
import Image from 'next/image'
import { Button } from "@/components/ui/button";
import ProductList from "@/components/ProductList";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import ProductReel from "@/components/ProductReel";
import Link from "next/link";
import { GlowingStarsBackground, Illustration } from "@/components/ui/glowing-stars";
import { useState } from "react";
import { ParallaxScroll } from "@/components/ui/parallax-scroll";
import CarouselCard from "@/components/ui/carouselcard";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Metadata } from "next";
  export const metadata: Metadata = {
    // title: "Services",
    title: {
      absolute:"Explore",
    },
  
    description: "All Service",
  };


const images = [
  "/img/1.png",
  "/img/2.png",
  "/img/3.png",
  "/img/4.png",
  "/img/5.png",
  "/img/6.png",
  "/img/7.png",
  "/img/8.png",
];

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
          <div className="relative isolate px-6 pt-7 lg:px-8">
           
          <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent>Place content for the popover here.</PopoverContent>
          </Popover>

            <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
              <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[40.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"></div>
            </div>
            <div className="absolute inset-x-0 top-[40px] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
              <div className="relative left-[0] aspect-[1155/678] w-[40px] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[0] sm:w-[100.1875rem]"></div>
            </div>
          </div>
          <div className="flex flex-col gap-y-6 px-4 sm:px-6 lg:px-8">
            {/* <h1 className="text-2xl">Popular Products</h1>
            <ProductList items={products} /> */}
            <ProductReel
            query={{ sort: 'desc', limit: 5 }}
            href='/products?sort=recent'
            title='Brand new'
            />
          </div>
        </div>
      </Container>
    
  )
}
