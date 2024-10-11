import { ArrowRight } from "lucide-react";
// import { useRouter } from "next/navigation";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  CardBody,
  CardContainer,
  CardItem,
} from "../../../../components/ui/3d-card";
import Link from "next/link";
import { tools } from "@/constants";
import Image from "next/image";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import { Metadata } from "next";

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: "Generate",
        description:
          "Discover AI-powered generation AI labs at RentPrompts. Generate text, images, videos, music, and 3D models effortlessly with our advanced generation tools. We’re RARE.",
        alternates: {
          canonical: "/generate",
        },
        keywords: [
          "AI content generation",
          "Automated creative tools",
          "AI-driven media creation",
          "Generative AI labs",
          "Text and image generation",
          "AI video production",
          "Music generation AI",
          "3D model generation",
          "AI-powered creation",
          "Innovative content tools",
          "Next-gen AI tools",
          "Creative AI solutions",
          "AI lab for creators",
          "Effortless AI content",
          "Advanced generative tools",
        ],
        openGraph: {
          title: "Generate",
          description:
            "Discover AI-powered generation AI labs at RentPrompts. Generate text, images, videos, music, and 3D models effortlessly with our advanced generation tools. We’re RARE.",
          url: "/generate",
          siteName: "Rentprompt.com",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            },
          ],
        },
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
      }
    : null;

export default function GeneratePage() {
  // const router = useRouter();

  return (
    <>
      <Loader />
      <Container>
        <div className="mb-8 md:mt-24 mt-8 py-8 my-4 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold text-center">
            Explore the power of AI
          </h2>
          <p className="text-white md:text-lg mt-6 text-center ">
            Generate assets with the smartest and latest AI tools
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 px-2 lg:grid-cols-3 items-center justify-center">
          {/* {tools.map((tool) => (
          <Card onClick={() => router.push(tool.href)} key={tool.href} className="p-4 border-black/5 flex items-center justify-between hover:shadow-md transition cursor-pointer">
            <div className="flex items-center gap-x-4">
              <div className={cn("p-2 w-fit rounded-md", tool.bgColor)}>
                <tool.icon className={cn("w-8 h-8", tool.color)} />
              </div>
              <div className="font-semibold">
                {tool.label}
              </div>
            </div>
            <ArrowRight className="w-5 h-5" />
          </Card>
          
        ))} */}
          {tools.map((tool) => (
            // <div onClick={() => router.push(tool.href)} key={tool.href}
            //  className="max-w-fit">

            <Link href={tool.href} key={tool.href} className="max-w-fit">
              <CardContainer className="inter-var px-2" key={tool.href}>
                <CardBody className="bg-indigo-100 relative group/card border-black/[0.1] rounded-xl p-6 border ">
                  <CardItem
                    translateZ="50"
                    className="text-xl font-bold text-neutral-600"
                  >
                    {tool.label}
                  </CardItem>
                  <CardItem
                    as="p"
                    translateZ="60"
                    className="text-neutral-500 text-sm max-w-sm mt-2"
                  >
                    Effortlessly generate this application with AI precision and
                    speed.
                  </CardItem>
                  <CardItem translateZ="100" className="w-full mt-10">
                    <tool.icon className={cn("h-40 w-full", tool.color)} />
                  </CardItem>
                  <div className="flex justify-end items-right mt-10">
                    {tool.label === "Text Generation" || tool.label === "Image Generation" ? (
                      <CardItem
                        translateZ={20}
                        // as="button"
                        className="px-4 py-2 rounded-lg bg-background text-white text-xs font-bold"
                      >
                        <ArrowRight className="w-5 h-5" />
                        {/* <p>Coming Soon</p> */}
                      </CardItem>
                    ) : (
                      <CardItem
                        translateZ={20}
                        // as="button"
                        className="px-4 py-2 rounded-lg bg-background text-white text-xs font-bold"
                      >
                        {/*  <ArrowRight className="w-5 h-5" />           */}
                        <p>Coming Soon</p>
                      </CardItem>
                    )}
                  </div>
                </CardBody>
              </CardContainer>
            </Link>
            // </div>
          ))}
        </div>
      </Container>
    </>
  );
}
