"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React, { useRef } from "react";

function OurTeam() {
  const teamMembers = [
    { name: "Member 1", imageUrl: "/img/OIP.jpeg", designation: "Developer" },
    { name: "Member 2", imageUrl: "/img/OIP.jpeg", designation: "Designer" },
    { name: "Member 3", imageUrl: "/img/OIP.jpeg", designation: "Manager" },
    { name: "Member 4", imageUrl: "/img/OIP.jpeg", designation: "Engineer" },
    { name: "Member 5", imageUrl: "/img/OIP.jpeg", designation: "Marketing" },
  ];

  const scrollContainerRefTopFeatured = useRef(null);
  const scrollContainerRefNewestApp = useRef(null);

  const scrollLeft = (ref) => {
    if (ref.current) {
      ref.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = (ref) => {
    if (ref.current) {
      ref.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };
  // Duplicate the list of members to create a continuous scrolling effect
  //   const infiniteTeamMembers = [...teamMembers, ...teamMembers];

  return (
    <div className="mx-auto">
      <h1 className="text-3xl font-bold sm:text-3xl px-4 md:px-8 py-4 text-center">
        Our Team Members
      </h1>
      <div className="relative px-4 md:px-8">
        <button
          onClick={() => scrollLeft(scrollContainerRefTopFeatured)}
          className="absolute left-7 sm:left-9 top-1/2 transform -translate-y-1/2 bg-gray-300 p-2 sm:p-3 rounded-full z-10 hover:bg-gray-400 transition-transform transition-colors duration-300 ease-in-out active:scale-90"
          aria-label="Scroll left"
        >
          <ChevronLeft className="h-4 w-4 text-indigo-700" />
        </button>
        <button
          onClick={() => scrollRight(scrollContainerRefTopFeatured)}
          className="absolute right-7 sm:right-9 top-1/2 transform -translate-y-1/2 bg-gray-300 p-2 sm:p-3 rounded-full z-10 hover:bg-gray-400 transition-transform transition-colors duration-300 ease-in-out active:scale-90"
          aria-label="Scroll right"
        >
          <ChevronRight className="h-4 w-4 text-indigo-700" />
        </button>
        <div
          ref={scrollContainerRefTopFeatured}
          className="overflow-x-auto no-scrollbar whitespace-nowrap py-6"
        >
          <div className="inline-flex gap-4">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="relative h-full w-full min-w-[300px] transition-transform transform hover:scale-105 duration-300"
              >
                <div className="shadow-lg dark:shadow-none dark:border-white/[10.2] transition duration-200 hover:shadow-xl bg-[#FFFFFF0F] rounded-lg border border-white hover:border-transparent p-3 min-h-[220px]">
                  <div className="flex flex-col gap-3 p-3 items-center justify-center">
                    {/* Image Section */}
                    <div className="w-full h-40 overflow-hidden">
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        className="w-full h-full object-cover rounded-md"
                      />
                    </div>
                    {/* Name and Designation Section */}
                    <div className="text-white text-center">
                      <div className="font-bold text-lg">{member.name}</div>
                      <div className="text-sm text-gray-300">
                        {member.designation}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OurTeam;
