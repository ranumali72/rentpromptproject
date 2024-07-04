"use client";

import {
  GlowingStarsBackground,
  Illustration,
} from "@/components/ui/glowing-stars";
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";
import { User } from "@/server/payload-types";

interface CommunityMembersProps {
  sortedUsers: User[];
}


// const people = [
//   {
//     id: 1,
//     name: "John Doe",
//     designation: "Software Engineer",
//     image: "/img/1.png",
//   },
//   {
//     id: 2,
//     name: "Robert Johnson",
//     designation: "Product Manager",
//     image: "/img/2.png",
//   },
//   {
//     id: 3,
//     name: "Jane Smith",
//     designation: "Data Scientist",
//     image: "/img/3.png",
//   },
//   {
//     id: 4,
//     name: "Emily Davis",
//     designation: "UX Designer",
//     image: "/img/4.png",
//   },
//   {
//     id: 5,
//     name: "Tyler Durden",
//     designation: "Soap Developer",
//     image: "/img/5.png",
//   },
//   {
//     id: 6,
//     name: "Dora",
//     designation: "The Explorer",
//     image: "/img/1.png",
//   },
// ];

const CommunityMembers = ({sortedUsers} : CommunityMembersProps) => {
  return (
    <div className="relative">
      <GlowingStarsBackground className="absolute -z-10 inset-x-0 -top-[140px] lg-top-[calc(100%-32rem)]" />
      <div className="flex flex-col w-11/12 mx-auto mt-28 mb-10">
        <div className="text-3xl md:text-4xl text-white font-medium">
          Top Builder Profiles
        </div>
        <div className="flex flex-row items-center justify-center w-full mt-20">
          <AnimatedTooltip items={sortedUsers} component={'communitypage'} />
        </div>
      </div>
      <Illustration mouseEnter={false} />
    </div>
  );
};

export default CommunityMembers;
