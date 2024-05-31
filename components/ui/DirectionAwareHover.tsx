"use client";

import { DirectionAwareHover } from "../ui/direction-aware-hover";
import { DrawerTrigger } from "./drawer";

export function RentCard() {
  const imageUrls = [
    { url: "/img/prompt3.png", label: "Prompt 1", price: "$1299 / Category" },
    { url: "/img/prompt4.png", label: "Prompt 2", price: "$1399 / Category" },
    { url: "/img/prompt5.png", label: "Prompt 3", price: "$1499 / Category" },
    { url: "/img/prompt6.png", label: "Prompt 4", price: "$1599 / Category" },
    { url: "/img/prompt7.png", label: "Prompt 4", price: "$1599 / Category" },
    { url: "/img/prompt8.png", label: "Prompt 4", price: "$1599 / Category" },
  ];

  return (
    <div className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-indigo-600 py-6">
      {imageUrls.map((image, index) => (
        <DrawerTrigger key={index}>
          <DirectionAwareHover className="inline-block mx-2" imageUrl={image.url}>
            <div className="text-left">
              <p className="font-bold text-xl">{image.label}</p>
              <p className="font-normal text-sm">{image.price}</p>
            </div>
          </DirectionAwareHover>
        </DrawerTrigger>
      ))}
    </div>
  );
}
