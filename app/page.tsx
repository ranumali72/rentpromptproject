import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import ProductReel from "@/components/ProductReel";
import Link from "next/link";
import { Illustration } from "@/components/ui/glowing-stars";
import { ParallaxScroll } from "@/components/ui/parallax-scroll";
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

export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute: "RentPrompts - We’re RARE",
  },
  keywords: ["Generative AI", "AI Marketplace", "RentPrompts", "AI Tools", "AI Services", "Creative AI", "AI Prompt Marketplace"],
  alternates: {
    canonical: "https://rentprompt.com/",
  },
  description: "One Stop Marketplace for Generative AI",
  openGraph: {
    title: "RentPrompts - We’re RARE",
    description: "One Stop Marketplace for all your generatives",
    url: "https://rentprompt.com/",
    siteName: "RentPrompt",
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
};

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
                  One Stop Marketplace for Generative AI
                </h1>
                <p className="mt-6 text-xl leading-8 text-gray-300 dark:text-gray-400">
                  Create, Explore, Sell & Rent Your Prompts
                </p>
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
          {/* <ContainerScroll
                titleComponent={
                  <div></div>
                }
              >
                <Image
                  src={image}
                  alt="hero"
                  height={720}
                  width={1400}
                  className="mx-auto rounded-xl object-cover h-full object-left-top"
                  draggable={false}
                />
          </ContainerScroll> */}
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
          {/* <ProductReel
            query={{  sort: "desc", limit: 4 }}
            href="/explore"
            title="Brand new"
            user={user}
          />
          <ProductReel
            query={{ sort: "likes" , limit: 4 }}
            href="/explore"
            title="Trending Products"
            user={user}
          />
          <ProductReel
            query={{ sort: "price" , limit: 4 }}
            href="/explore"
            title="Popular Products"
            user={user}
          /> */}

          {/*         
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 border-t-2 border-indigo-600 py-6 items-center justify-between">
                <RentReel
                  href=""
                  query={{limit:4}}
                  className="h-60 md:h-52 lg:h-56 max-w-full"
                />
          </div> */}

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
            query={{ sort: "likes", limit: 4 }}
            href="/explore"
            title="Trending Rapps"
            user={user}
          />

          <ProductReel
            query={{ sort: "desc", limit: 4 }}
            href="/explore"
            title="Trending Products"
            user={user}
          />
          {/* <ProductReel
            query={{ sort: "price" , limit: 4 }}
            href="/explore"
            title="Popular Products"
            user={user}
          />  */}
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
};

export default Home;
