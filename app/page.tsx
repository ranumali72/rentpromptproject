import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import ProductReel from "@/components/ProductReel";
import Link from "next/link";
import { Illustration } from "@/components/ui/glowing-stars";
import { LayoutGridDemo } from "@/components/ui/layoutgridelem";
import { homeImages } from "@/constants";
import WhoWeAre from "../components/ui/whoweare";
import { CustomTools } from "@/components/ui/custTool";
import JoinOurCommunity from "@/components/ui/ourcommunity";
import { Metadata } from "next";
import GetStarted from "@/components/GetStarted";
import Loader from "@/components/Loader";
import { cookies } from "next/headers";
import { getServerSideUser } from "../lib/payload-utils";
import RappReel from "@/components/Rappreel";
import Goo from 'gooey-react'
import { WigetBoarder } from "@/components/home/Wiget";
import { FeatureBg, FeatureWidget } from "@/components/home/featuredWiget";
import AnimatedDiv from "@/components/home/AnimatedDiv";
import { OssLight } from "@/components/home/OssLights";
import { HeroMainboardStuff } from "@/components/home/ShinyLighs";
import { motion } from "framer-motion";
import GithubSvg from "../public/svg/githubs.svg";
import { OssChip } from "@/components/home/OssChips";
import FUICTAWithGithub from "@/components/home/cta";
import SVGComponent from "@/components/home/SvgComponent";
import Bot from "@/components/home/Bot";

export const metadata:Metadata = process.env.SERVER_ENV === 'prod' 
  ? { 
    title: {
      absolute: "RentPrompts - We’re RARE",
    },
    keywords: ["Generative AI", "AI Marketplace", "RentPrompts", "AI Tools", "AI Services", "Creative AI", "AI Prompt Marketplace"],
    alternates: {
      canonical: "/",
    },
    description: "One Stop Marketplace for Generative AI",
    openGraph: {
      title: "RentPrompts - We’re RARE",
      description: "One Stop Marketplace for Generative AI",
      url: "/",
      siteName: "RentPrompts",
      images: [
        {
          url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    verification: {
      google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
    },
    robots: {
      index: true,
      follow: true,
    },
   } 
  : null;
    
const Home = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  const image = "/png/Dashboard.png";

  return (
    <Container>
      <Loader />
      <div className="space-y-10 pt-6 pb-4 px-4">
        <div className="relative isolate px-6 lg:px-2">
            <div className="flex flex-col items-center justify-center mt-64 md:pl-10 ">
               <AnimatedDiv>
                <h1 className="text-4xl text-center font-bold md:text-7xl md:leading-[78px] text-primary sm:text-5xl">
                  From Anything
                </h1>
                </AnimatedDiv>
                <h2 className="mt-6 text-xl leading-8 text-gray-300 dark:text-gray-400">
                  To 
                </h2>
                
                <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                  <GetStarted />
                  <Link href="/community">
                    <Button
                      size="sm"
                      className=" py-7 motion-preset-seesaw text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
                    >
                      Learn more →
                    </Button>
                  </Link>
                </div>
                
                <SVGComponent className="absolute -z-20 motion-preset-pulse motion-duration-[5000ms] top-[100px] w-[200%] h-auto"/>
            </div>

            <Bot />
       
            
          {/* <LayoutGridDemo /> */}
          {/* <div className="group bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60 backdrop-blur-sm flex flex-col gap-1 justify-end text-white pt-0 p-3 rounded-md outline outline-4 outline-[#1C1B1A]/25">
              <div className="flex grow flex-col p-4 sm:p-6">
              <div className="mb-4 grid grow grid-cols-1 gap-4 sm:mb-4 sm:grid-cols-3 sm:gap-6">
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60 sm:-rotate-2"> 
                  <FeatureBg className="bg-gradient-to-br from-purple-400 via-pink-500 to-red-500"/>
                </FeatureWidget>
            
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60"> 
                  <FeatureBg className="bg-gradient-to-br from-blue-400 via-teal-500 to-green-500"/>
                </FeatureWidget>
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60 sm:rotate-2"> 
                  <FeatureBg className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500"/>
                </FeatureWidget>
              <div className="border-t border-gray-200 dark:border-gray-700">
              <h2 className=" text-lg font-bold sm:mt-2 sm:text-xl ">Social</h2>
              <p className="text-xs text-gray-500 sm:text-sm">Write once, share with your friends</p>
            </div>
            </div>
          </div>
          </div>
           */}
          <div className="my-8 grid grow grid-cols-1 gap-4 sm:mb-4 sm:grid-cols-3 sm:gap-6">
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60 sm:-rotate-2"> 
                  <FeatureBg className="bg-gradient-to-br from-purple-400 via-pink-500 to-red-500"/>
                  <div className="border-t border-gray-200 dark:border-gray-700">
                  <h2 className=" text-lg font-bold sm:mt-2 sm:text-xl ">Social</h2>
                  <p className="text-xs text-gray-500 sm:text-sm">Write once, share with your friends</p>
            </div>
                </FeatureWidget>
            
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60"> 
                  <FeatureBg className="bg-gradient-to-br from-blue-400 via-teal-500 to-green-500"/>
                </FeatureWidget>
                <FeatureWidget className="bg-gradient-to-t from-[#1C1B1A]/90 from-30% to-[#1C1B1A]/60 sm:rotate-2"> 
                  <FeatureBg className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500"/>
                </FeatureWidget>
          </div>
          <div className="absolute top-10 -z-10 left-0 right-0 md:top-32 w-full">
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
        <div className="flex relative flex-col gap-y-16 md:gap-y-0   sm:px-6 lg:px-8">
          <RappReel
            query={{ limit: 4 }}
            href="/explore"
            title="Brand new Rapps"
            user={user}
          />

          <ProductReel
            query={{ limit: 4 }}
            href="/explore"
            title="Brand new Products"
            user={user}
          />

          <RappReel
            query={{ sort: "-likes", limit: 4 }}
            href="/explore"
            title="Trending Rapps"
            user={user}
          />

          <ProductReel
            query={{ sort: "-likes", limit: 4 }}
            href="/explore"
            title="Trending Products"
            user={user}
          />
      
        </div>
        <div>
          <h3 className="text-2xl font-bold sm:text-3xl md:px-8 py-8">
            Top Generations
          </h3>
          <WigetBoarder />
        </div>
        <WhoWeAre />
        <JoinOurCommunity />
      </div>
      
    </Container>
  );
};

export default Home;
