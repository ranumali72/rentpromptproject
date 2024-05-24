"use client";

import React, { useState } from "react";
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






export default async function Home() {
 
import Filters from "@/components/Filters";
import ExploreReel from "@/components/ExploreReel";
import { BackgroundBoxesDemo } from "@/components/ui/backgroundBoxes";

interface PageProps {
  params: {
    productId: string;
  };
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { productId } = params;
  const [selectedCategory, setSelectedCategory] = useState<string>("image");
  const [limit, setLimit] = useState(10);

  const handleFilterChange = (category: string, newLimit: number) => {
    setSelectedCategory(category);
    setLimit(newLimit);
  };

  return (
    <Container>
      <BackgroundBoxesDemo/>
      <div className="space-y-10 pb-4">
        <div className="flex flex-cols items-center justify-center">
        <Filters onFilterChange={handleFilterChange} />
        </div>
        <div className="relative isolate px-6 pt-7 lg:px-8">
        </div>
        <ExploreReel
          query={{ category: selectedCategory, limit: 100 }}
          setUseCategory={(category) => setSelectedCategory(category || 'image')}
        />
      </div>
    </Container>
  );
};

export default Page;
