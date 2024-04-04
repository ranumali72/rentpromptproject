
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
import { LayoutGrid } from "@/components/ui/layoutgrid";
import { LayoutGridDemo } from "@/components/ui/layoutgridelem";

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

const SkeletonOne = () => {
  return (
    <div>
      <p className="font-bold text-4xl text-white">House in the woods</p>
      <p className="font-normal text-base text-white"></p>
      <p className="font-normal text-base my-4 max-w-lg text-neutral-200">
        A serene and tranquil retreat, this house in the woods offers a peaceful
        escape from the hustle and bustle of city life.
      </p>
    </div>
  );
};

const SkeletonTwo = () => {
  return (
    <div>
      <p className="font-bold text-4xl text-white">House above the clouds</p>
      <p className="font-normal text-base text-white"></p>
      <p className="font-normal text-base my-4 max-w-lg text-neutral-200">
        Perched high above the world, this house offers breathtaking views and a
        unique living experience. It&apos;s a place where the sky meets home,
        and tranquility is a way of life.
      </p>
    </div>
  );
};
const SkeletonThree = () => {
  return (
    <div>
      <p className="font-bold text-4xl text-white">Greens all over</p>
      <p className="font-normal text-base text-white"></p>
      <p className="font-normal text-base my-4 max-w-lg text-neutral-200">
        A house surrounded by greenery and nature&apos;s beauty. It&apos;s the
        perfect place to relax, unwind, and enjoy life.
      </p>
    </div>
  );
};
const SkeletonFour = () => {
  return (
    <div>
      <p className="font-bold text-4xl text-white">Rivers are serene</p>
      <p className="font-normal text-base text-white"></p>
      <p className="font-normal text-base my-4 max-w-lg text-neutral-200">
        A house by the river is a place of peace and tranquility. It&apos;s the
        perfect place to relax, unwind, and enjoy life.
      </p>
    </div>
  );
};

const cards = [
  {
    id: 1,
    content: <SkeletonOne />,
    className: "md:col-span-2",
    thumbnail:
    "/img/1.png",
  },
  {
    id: 2,
    content: <SkeletonTwo />,
    className: "col-span-1",
    thumbnail:
    "/img/2.png",
  },
  {
    id: 3,
    content: <SkeletonThree />,
    className: "col-span-1",
    thumbnail:
    "/img/3.png",
  },
  {
    id: 4,
    content: <SkeletonFour />,
    className: "md:col-span-2",
    thumbnail:
    "/img/4.png",
  },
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
          <div className="relative isolate px-6 lg:px-2">
          <GlowingStarsBackground className="absolute -z-10 inset-x-0 top-[calc(100%-42rem)] lg-top-[calc(100%-32rem)]"/>
          
            <div className="mx-14 sm:max-w-2xl md:max-w-full lg:max-w-full my-32 sm:my-0 gap-10 ">
              <div className="hidden sm:mb-8 sm:flex sm:justify-center">
              </div>
              <div className="text-center lg:text-left md:mx-10 items-center justify-center md:flex md:flex-cols-2">
                <div>
                <h1 className="text-4xl font-bold tracking-tight justify text-primary sm:text-6xl">Create, Explore, Sell <br/> Rent Prompts</h1>
                <p className="mt-6 text-lg leading-8 text-gray-300 dark:text-gray-300">Announcing our next place of renting</p>
                <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                  <Button size="lg" className=" py-6 text-xl lg:mr-6 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
                    <Link href="/sign-in">
                    Get started
                    </Link>
                  </Button>
                  <Link href="/sell">
                  <Button variant="outline" size="lg" className=" py-6 text-xl transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
                    Learn more <span aria-hidden="true">→</span>
                  </Button>
                  </Link>
    
                </div>
                </div>
                <LayoutGridDemo />
              </div>
            </div>
            <Illustration mouseEnter={false}/>
            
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
            <ProductReel
            query={{ sort: 'desc', limit: 5 }}
            href='/products?sort=recent'
            title='Trending Products'
            />

            <ProductReel
            query={{ sort: 'desc', limit: 5 }}
            href='/products?sort=recent'
            title='Popular Products'
            />
          </div>
          <div>
            <ParallaxScroll images={images}/>
          </div>
        </div>
      </Container>
    
  )
}
