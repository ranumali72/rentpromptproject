import { cn } from "@/lib/utils";
import React from "react";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import Image from "next/image";
import Im from "../../public/img/2.png";
import MaxWidthWrapper from "../MaxWidthWrapper";
interface MenuItemProps {
  recentProject: boolean;
}

const Skeleton = ({ url }: { url: string }) => (
  <div className="flex w-full h-full object-cover min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 to-neutral-100">
    <Image
      width={400}
      height={400}
      src={url}
      alt="events"
      className="rounded-xl w-full h-full object-cover"
    />
  </div>
);

const items = [
  {
    title: "Prompt as a Service",
    description:
      "Harness the power of tailored prompts to generate high-quality AI outputs effortlessly and efficiently with ease.",
    imageUrl: "/img/bg-services3.jpg",
  },
  {
    title: "Listing and Renting AI Applications (Rapps)",
    description:
      "Explore, list, and rent a variety of generative AI applications (Rapps) to reduce costs and enhance productivity.",
    imageUrl: "/img/bg-services3.jpg",
  },
  {
    title: "Easy UI and APIs on Rent",
    description:
      "Integrate AI solutions into your workflows with our user-friendly interface and robust APIs, designed for simplicity.",
    imageUrl: "/img/bg-services3.jpg",
  },
  {
    title: "AI Assets Listing and Lead Generation",
    description:
      "List AI assets for portfolio building or sale, generating leads and connections for brands with engineers.",
    imageUrl: "/img/noImage.jpg",
  },
  {
    title: "AI Lab",
    description:
      "Our AI Lab offers a playground for learners and builders, featuring an intuitive no-code app builder for creating.",
    imageUrl: "/img/noImage.jpg",
  },
  {
    title: "Community of Generative AI Engineers",
    description:
      "Join a thriving community of generative AI engineers to collaborate, learn, innovate, and stay ahead in AI advancements.",
    imageUrl: "/img/noImage.jpg",
  },
  {
    title: "Academy and Learnings",
    description:
      "Gain insights and skills through our dedicated learning resources and training programs to expand your AI knowledge.",
    imageUrl: "/img/noImage.jpg",
  },
  {
    title: "Bounties and Gigs",
    description:
      "Participate in bounties and gigs to showcase your expertise, solve real-world problems, and earn rewards in AI.",
    imageUrl: "/img/noImage.jpg",
  },
];

export function OurPortfolio({ recentProject }: MenuItemProps) {
  return (
    <MaxWidthWrapper>
      <div className="mt-[100px]">
        <div className="mt-2 md:mt-4 mb-12 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
            Core Platform Services
          </h1>
        </div>
        <BentoGrid
          className={`mx-auto grid-cols-1 md:grid-cols-2 ${
            recentProject ? "md:grid-cols-3" : "md:grid-cols-4"
          }`}
        >
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={
                <Skeleton
                  url={item.imageUrl }
                />
              }
              className={`rounded-lg ${
                recentProject
                  ? `${
                      i === 3 || i === 3 ? "md:col-span-2" : ""
                    } bg-[#FFFFFF0F]`
                  : "bg-card"
              }`}
            />
          ))}
        </BentoGrid>
      </div>
    </MaxWidthWrapper>
  );
}
