"use client";
import { StickyScroll } from "../ui/sticky-scroll-reveal";
import Image from "next/image";

const content = [
  {
    title: "Mark Zuckerberg",
    description:
      "Learning is the best investment you can make.",
    content: (
      <div className="flex h-full w-full items-center justify-center text-white">
        <Image
          src="https://testassets.rentprompts.com/Group%202-73c62c947720.webp?2025-10-11T09%3A36%3A51.762Z"
          width={800}
          height={800}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
  {
    title: "Sam Altman",
    description:
      "AI is like fire. It can cook your food, or it can burn down your house.",
    content: (
      <div className="flex h-full w-full items-center justify-center text-white">
        <Image
          src="https://testassets.rentprompts.com/Group%201-3e73f4b15b9e.webp?2025-10-11T09%3A19%3A54.505Z"
          width={800}
          height={800}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
  {
    title: "Jensen Huang",
    description:
      "AI is the most powerful technology force of our time. It's enabling breakthroughs in every industry, from healthcare to transportation to finance.",
    content: (
      <div className="flex h-full w-full items-center justify-center text-white">
        <Image
          src="https://testassets.rentprompts.com/3-1f8aeeef22a5.webp?2025-10-11T11%3A42%3A19.686Z"
          width={800}
          height={800}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
];

export function QuoteSection() {
  return (
    <div className="w-full overflow-hidden py-4 flex justify-center">
      <div className="max-w-[1400px] w-full px-4 sm:px-6">
        <StickyScroll content={content} />
      </div>
    </div>
  );
}