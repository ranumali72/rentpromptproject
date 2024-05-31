import { cn } from "@/lib/utils";
import React from "react";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import Image from "next/image";
import Im from '../../public/img/2.png'
import MaxWidthWrapper from "../MaxWidthWrapper";
interface MenuItemProps {
  recentProject: boolean;
}

const Skeleton = ({ url }: { url: string }) => (
  <div className="flex w-full h-full object-cover min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 to-neutral-100">
    <Image width={400} height={400} src={url} alt="events" className="rounded-xl w-full h-full" />
  </div>
);

const items = [
  {
    title: "The Dawn of Innovation",
    description: "Explore the birth of groundbreaking ideas and inventions.",
    imageUrl: "/img/bg-services3.jpg",
    // className: "md:col-span-2",
    // icon: <IconClipboardCopy className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Digital Revolution",
    description: "Dive into the transformative power of technology.",
    imageUrl: "/img/bg-services3.jpg",
    // className: "md:col-span-1",
    // icon: <IconFileBroken className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Art of Design",
    description: "Discover the beauty of thoughtful and functional design.",
    imageUrl: "/img/bg-services3.jpg",
    // className: "md:col-span-1",
    // icon: <IconSignature className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Power of Communication",
    description: "Understand the impact of effective communication in our lives.",
    imageUrl: "/img/projectimg/two.jpg",
    // className: "md:col-span-2",
    // icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Power of Communication",
    description: "Understand the impact of effective communication in our lives.",
    imageUrl: "/img/projectimg/two.jpg",
    // className: "md:col-span-2",
    // icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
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
      className={`mx-auto grid-cols-2 ${
        recentProject ? "md:grid-cols-3" : "md:grid-cols-4"
      }`}
    >
      {items.map((item, i) => (
        <BentoGridItem
          key={i}
          title={item.title}
          description={item.description}
          header={<Skeleton url={item.imageUrl} />}
          className={`rounded-lg ${
            recentProject ? `${i === 3 || i === 6 ? "md:col-span-2" : ""} bg-[#FFFFFF0F]` : "bg-card"
          }`}
        />
      ))}
    </BentoGrid>
    </div>
    </MaxWidthWrapper>
  );
}
