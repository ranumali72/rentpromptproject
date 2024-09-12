"use client";

import Link from "next/link";
import React from "react";
import { Users, PenLine, HeartHandshake } from "lucide-react";

const cardsData = [
  {
    icon: <Users size={45} />,
    number: "1500+",
    description: "Active members",
  },
  {
    icon: <PenLine size={45} />,
    number: "1000+",
    description: "Posts",
  },
  {
    icon: <HeartHandshake size={45} />,
    number: "5",
    description: "Partners",
  },
];

const CommunityDiscussion = () => {
  return (
    <>
      {/* --------------------Discussion Section------------------------ */}
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Discussion
          </div>
          <Link href={"https://discord.gg/kPkYbzMvN3"} target="_blank">
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full text-sm md:text-md">
              Start a discussion →
            </button>
          </Link>
        </div>

        <div className="rounded-lg grid md:gap-6 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
          {cardsData.map((item, index) => {
            return (
              <div
                key={index}
                className="flex flex-col gap-3 p-4 justify-center items-center  border border-muted shadow-2xl"
              >
                <div>{item.icon}</div>
                <div className="text-2xl font-semibold text-muted-foreground">
                  {item.number}
                </div>
                <div className="text-3xl">{item.description}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default CommunityDiscussion;
