import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
// import ProductReel from "@/components/ProductReel";
import Link from "next/link";
import { Illustration } from "@/components/ui/glowing-stars";
import { LayoutGridDemo } from "@/components/ui/layoutgridelem";
import { homeImages } from "@/constants";
// import WhoWeAre from "../components/ui/whoweare";
import { CustomTools } from "@/components/ui/custTool";
// import JoinOurCommunity from "@/components/ui/ourcommunity";
import { Metadata } from "next";
import GetStarted from "@/components/GetStarted";
import Loader from "@/components/Loader";
import { cookies } from "next/headers";
import { getServerSideUser } from "../lib/payload-utils";
// import RappReel from "@/components/Rappreel";
import Goo from "gooey-react";
import { WigetBoarder } from "@/components/home/Wiget";
import dynamic from "next/dynamic";
import { FC } from "react";

const ProductReel = dynamic(() => import("@/components/ProductReel"));
const RappReel = dynamic(() => import("@/components/Rappreel"));
const WhoWeAre = dynamic(() => import("@/components/ui/whoweare"));
const JoinOurCommunity = dynamic(() => import("@/components/ui/ourcommunity"));
// const CustomTools = dynamic<FC>(() => import('@/components/ui/custTool'), {
//   ssr: false,
// });


export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: {
          absolute:
            "RentPrompts - We’re RARE! One Stop Marketplace for AI Services",
        },
        keywords: [
          "Rentprompts",
          "prompts",
          "sell prompts",
          "sell Al assets",
          "generate content",
          "AI prompts",
          "monetize AI apps",
          "create AI apps",
          "learn and earn",
          "AI Bounties",
          "bounty rewards",
          "All AI Models",
          "gpt-4",
          "gpt",
          "flux",
          "llama",
          "sdxl",
          "pulid",
          "codeformer",
          "stable audio open",
          "stable audio",
          "stable diffusion",
          "llama vision model",
          "gpt-4o",
          "gemini",
          "groq models",
          "replicate models",
          "copilot",
          "AI apps",
          "Free AI Apps",
          "Free Prompts",
          "Free AI Courses",
          "Free AI Learning Materials",
          "create content with AI",
          "Branding and Marketing with AI",
          "generate lead with AI",
          "AI in finance",
          "AI in healthcare",
          "AI in awareness",
          "AI for content creation",
          "AI for automations",
          "Rentprompts",
          "lease prompts",
          "no code AI App builder",
          "AI Agents",
          "generate audio",
          "generate music",
          "generate images",
          "edit images",
          "enhance images",
          "generate vedio",
          "generate 3D",
          "generate text",
          "text to image",
          "text to audio",
          "text to music",
          "no subscription AI tools",
          "easy AI tools",
          "AI use cases",
          "fast AI prototyping",
          "fast POCs",
        ],
        alternates: {
          canonical: "/",
        },
        description:
          "Create, Explore and Monetize AI Apps. Generate and Sell Assets. Learn with Community and Earn with AI Bounties ",
        openGraph: {
          title:
            "RentPrompts - We’re RARE! One Stop Marketplace for AI Services ",
          description:
            "Create, Explore and Monetize AI Apps. Generate and Sell Assets. Learn with Community and Earn with AI Bounties.",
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
          <div className="mx-auto sm:max-w-2xl md:max-w-full lg:max-w-full mt-20 sm:my-0 gap-10 ">
            <div className="hidden sm:mb-16 sm:flex sm:justify-center"></div>
            <div className="text-center lg:text-left md:mx-10 items-center justify-center md:flex md:flex-cols-2">
              <div className="md:pl-10">
                <h1 className="text-4xl pt-4 font-bold md:text-7xl max-w-[650px] tracking-normal md:leading-[78px] justify text-primary sm:text-5xl">
                  One Stop Marketplace for AI Services
                </h1>
                <h2 className="mt-6 text-xl leading-8 text-gray-300 dark:text-gray-400">
                  Create, Explore and Monetize AI Apps <br />
                  Generate and Sell Assets <br />
                  Learn with Community and Earn with AI Bounties
                </h2>
                <h2 className="mt-1 text-xl leading-8 text-gray-300 dark:text-gray-400"></h2>
                <h2 className="mt-1 text-xl leading-8 text-gray-300 dark:text-gray-400"></h2>

                <div className="mt-10 flex justify-center lg:block items-center gap-x-6">
                  <GetStarted />
                  <Link href="/community">
                    <Button
                      size="sm"
                      className=" py-7 text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
                    >
                      Learn more →
                    </Button>
                  </Link>
                </div>
              </div>
              <LayoutGridDemo />
            </div>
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
        <div className="flex relative flex-col gap-y-16 md:gap-y-0 sm:px-6 lg:px-8">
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
            query={{ limit: 4, sort: "likes" }}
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
          {/* <h3 className="text-2xl font-bold sm:text-3xl md:px-8 py-8">
            Top Generations
          </h3>
          
          <WigetBoarder /> */}
        </div>
        <WhoWeAre />
        <JoinOurCommunity />
      </div>
    </Container>
  );
};

export default Home;
