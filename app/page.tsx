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
import { ParallaxScroll } from "@/components/ui/parallax-scroll";
import CarouselCard from "@/components/ui/carouselcard";
import { LayoutGrid } from "@/components/ui/layoutgrid";
import { LayoutGridDemo } from "@/components/ui/layoutgridelem";
import { homeImages } from "@/constants";


import WhoWeAre from "../components/ui/whoweare";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import { CustomTools } from "@/components/ui/custTool";
import JoinOurCommunity from "@/components/ui/ourcommunity";
import { Metadata } from "next";
import GetStarted from "@/components/GetStarted";

import Loader from "@/components/Loader";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";

export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute: "Rentprompts",
  },

  description: "Home page",
};

const Home  = async() => {

  return (
    <Container>
      
      {/* <Loader /> */}
      <div className="space-y-10 pb-4 px-4">
        <div className="relative isolate px-6 lg:px-2">
          <div className="mx-auto sm:max-w-2xl md:max-w-full lg:max-w-full mt-32 sm:my-0 gap-10 ">
            <div className="hidden sm:mb-16 sm:flex sm:justify-center"></div>
            <div className="text-center lg:text-left md:mx-10 items-center justify-center md:flex md:flex-cols-2">
              <div>
                <h1 className="text-4xl font-bold tracking-tight justify text-primary sm:text-6xl">
                  Create, Explore, Sell & <br /> Rent Prompts
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-300 dark:text-gray-300">
                  Announcing our next place of renting
                </p>
                <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                  <GetStarted />
                    <Button
                      size="lg"
                      className=" py-7 text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
                    >
                      <Link href="/sell">Learn more →</Link>
                    </Button>
                  
                </div>
              </div>
              <LayoutGridDemo />
             
            </div>
          </div>
          {/* <ContainerScroll
                titleComponent={
                  <div>
                        <h1 className="text-4xl font-bold tracking-tight justify text-primary sm:text-6xl">
                          Create, Explore, Sell & <br /> Rent Prompts
                        </h1>
                        <p className="mt-6 text-lg leading-8 text-gray-300 dark:text-gray-300">
                          Announcing our next place of renting
                        </p>
                        <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                          <GetStarted />
                            <Button
                              size="lg"
                              className=" py-7 text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
                            >
                              <Link href="/sell">Learn more →</Link>
                            </Button>
                          
                        </div>
                      </div>
                }
              >
                <Image
                  src={`/linear.webp`}
                  alt="hero"
                  height={720}
                  width={1400}
                  className="mx-auto rounded-2xl object-cover h-full object-left-top"
                  draggable={false}
                />
          </ContainerScroll> */}
          <div className="absolute top-10 -z-10 left-0 right-0 md:top-32 w-full" >
            <Illustration mouseEnter={false} />
          </div>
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
        <div className="relative ">
          <CustomTools />
        </div>
        <div className="flex relative flex-col gap-y-6  sm:px-6 lg:px-8">
          
          <ProductReel
            query={{ sort: "desc", limit: 4 }}
            href="/explore"
            title="Brand new"
          />
          <ProductReel
            query={{ sort: "desc", limit: 4 }}
            href="/explore"
            title="Trending Products"
          />
          <ProductReel
            query={{ sort: "desc", limit: 4 }}
            href="/explore"
            title="Popular Products"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl md:px-8 py-8">
            Top Generations
          </h1>
          <ParallaxScroll images={homeImages} />
        </div>
        <WhoWeAre />
      <JoinOurCommunity />
      </div>
      
    </Container>
  );
}

export default Home;
