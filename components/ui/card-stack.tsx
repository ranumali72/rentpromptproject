"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

let interval: any;

type Card = {
  id: number;
  name: string;
  designation: string;
  content: React.ReactNode;
  image?:string;
};

export const CardStack = ({
  items,
  offset,
  scaleFactor,
}: {
  items: Card[];
  offset?: number;
  scaleFactor?: number;
}) => {
  const CARD_OFFSET = offset || 10;
  const SCALE_FACTOR = scaleFactor || 0.06;
  const [cards, setCards] = useState<Card[]>(items);

  useEffect(() => {
    startFlipping();

    return () => clearInterval(interval);
  }, []);
  const startFlipping = () => {
    interval = setInterval(() => {
      setCards((prevCards: Card[]) => {
        const newArray = [...prevCards]; // create a copy of the array
        newArray.unshift(newArray.pop()!); // move the last element to the front
        return newArray;
      });
    }, 5000);
  };

  return (
    <div className="relative  h-60 w-60 md:h-60 md:w-96">
      {cards.map((card, index) => {
        return (
          <motion.div
            key={card.id}
            className="absolute dark:bg-black bg-gradient-to-r from-indigo-600 to-indigo-900 h-68 w-60 md:h-60 md:w-64 lg:w-80 rounded-2xl border border-indigo-500 p-4 shadow-xl  dark:border-white/[0.1]  shadow-black/[0.1] dark:shadow-white/[0.05] flex flex-col justify-between"
            style={{
              transformOrigin: "top center",
            }}
            animate={{
              top: index * -CARD_OFFSET,
              scale: 1 - index * SCALE_FACTOR, // decrease scale for cards that are behind
              zIndex: cards.length - index, //  decrease z-index for the cards that are behind
            }}
          >
            <img src={card.image} alt="" className="opacity-75 w-64 rounded-2xl px-2 h-24 object-cover" />
            <div className="font-normal text-center py-4 text-white dark:text-neutral-200">
              {card.content}
            </div>
            <div>
              <p className="text-indigo-200 font-medium text-center dark:text-white">
                {card.name}
              </p>
             {/* <p className="text-white text-sm text-center py-2 dark:text-neutral-200">
                {card.designation}
              </p>
          */}
          <div className="flex flex-wrap px-6 space-x-24 py-2">
            <div className="flex font-bold">Beginner</div>
            <button className="bg-gradient-to-r from-blue-200 to-cyan-200 hover:bg-blue-700 text-indigo-800 font-bold hover:underline rounded-lg">Enroll Now</button>
          </div>

            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
