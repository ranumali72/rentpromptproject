import { cn } from "@/lib/utils";
import React from "react";
import { BentoGrid, BentoGridItem } from "../bento-grid";
import Image from "next/image";
import { User } from "lucide-react";

// import {
//   IconClipboardCopy,
//   IconFileBroken,
//   IconSignature,
//   IconTableColumn,
// } from "@tabler/icons-react";
interface MenuItemProps {
  user: {
    name: string;
    description: String;
    product_files: {
      url: any;
    };
    images: {
      image: {
        url: string;
      };
    }[];
    // Add other properties if needed
  }[];
  recentProject: boolean;
}
export function ProjectBox({ recentProject, user }: MenuItemProps) {
  const allproducts = user;
  console.log("====================================");
  console.log("allproducts", user);
  console.log("====================================");
  return (
    <BentoGrid
      className={`mx-auto grid-cols-2 ${
        recentProject ? "md:grid-cols-3 max-w-4xl" : "max-w-5xl md:grid-cols-4"
      }`}
    >
      {Array.isArray(user) &&
        user.map((item, i) => {
          const firstImageUrl =
            item.images?.[0]?.image?.url ?? "/img/noImage.jpg";

          // Log the first image's URL or fallback value
          console.log("First image URL:", firstImageUrl);

          return (
            <BentoGridItem
              key={i}
              title={item.name}
              description={item.description}
              header={<Skeleton url={firstImageUrl} />}
              className={`rounded-lg ${
                recentProject
                  ? `${
                      i === 3 || i === 6 ? "md:col-span-2" : ""
                    } bg-[#FFFFFF0F]`
                  : "bg-card"
              }`}
            />
          );
        })}
    </BentoGrid>
  );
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
    title: "The Dawn of Innovation",
    description: "Explore the birth of groundbreaking ideas and inventions.",
    // header: <Skeleton />,
    src: "/img/one.jpg",
    className: "md:col-span-2",
    // icon: <IconClipboardCopy className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Digital Revolution",
    description: "Dive into the transformative power of technology.",
    src: "/img/two.jpg",

    className: "md:col-span-1",
    // icon: <IconFileBroken className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Art of Design",
    description: "Discover the beauty of thoughtful and functional design.",
    src: "/img/two.jpg",
    className: "md:col-span-1",
    // icon: <IconSignature className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Power of Communication",
    description:
      "Understand the impact of effective communication in our lives.",
    src: "/img/two.jpg",
    className: "md:col-span-2",
    // icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "The Power of Communication",
    description:
      "Understand the impact of effective communication in our lives.",
    src: "/img/two.jpg",
    className: "md:col-span-2",
    // icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
  },
];
