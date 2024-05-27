"use client";
import { ImagesSlider } from "@/components/ui/image-slider";
import { motion } from "framer-motion";
import React from "react";
import { ChevronDown } from 'lucide-react';
import { cn } from "@/lib/utils";
import { MapPin } from 'lucide-react';
import { CalendarDays } from 'lucide-react';

import {
  IconArrowWaveRightUp,
  IconBoxAlignRightFilled,
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";


const ImagesSliderDemo =()=> {
  const images = [
    "/img/TechEvents3.jpg",
    "/img/TechEvents7.jpg",
    "/img/TechEvents1.jpg",
    "/img/TechEvents4.jpg",
    "/img/TechEvents5.webp",
    "/img/TechEvents8.jpg"
    
  ];

  


const Skeleton = ({url}:any) => (
  <div className="flex w-full h-full object-cover min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 to-neutral-100">
    <img src={url} alt="events" className="rounded-xl w-full"/>
  </div>
);

const items = [

  // --------- First Variation -------------------

  {
    title: "The Dawn of Innovation",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/Event1.jpeg"/>,
    icon: <IconClipboardCopy className="h-4 w-4 text-white" />,
    location:"New Delhi, IN",
    eventDate: "31 May 2024, 10:30 AM"
  },
  {
    title: "The Digital Revolution",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/event_image2.jpg"/>,
    icon: <IconFileBroken className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "04 June 2024, 12:30 PM"
  },
  {
    title: "Cybersecurity World Expo",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/event_image3.jpg"/>,
    icon: <IconSignature className="h-4 w-4 text-white" />,
    location:"Hydrabad, IN",
    eventDate: "10 June 2024, 4:30 PM"
  },
  {
    title: "Future of Blockchain Conference",
    hostedBy:
      "RentPrompts",
    header: <Skeleton url="/img/event_image4.jpg"/>,
    icon: <IconTableColumn className="h-4 w-4 text-white" />,
    location:"New York, UK",
    eventDate: "20 June 2024, 10:30 AM"
  },
  {
    title: "Tech Startups Showcase",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/event_image5.jpg"/>,
    icon: <IconArrowWaveRightUp className="h-4 w-4 text-white" />,
    location:"Pune, IN",
    eventDate: "05 July 2024, 2:30 PM"
  },
  {
    title: "Green Tech Forum",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/event_image6.jpg"/>,
    icon: <IconBoxAlignTopLeft className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "31 July 2024, 6:30 PM"
  },
  {
    title: "Virtual Reality Conclave",
    hostedBy: "RentPrompts",
    header: <Skeleton url="/img/Event2.jpeg"/>,
    icon: <IconBoxAlignRightFilled className="h-4 w-4 text-white" />,
    location:"Indore, IN",
    eventDate: "15 August 2024, 10:30 AM"
  },
];


  // -----------------Second Variation----------------

  const secondItems = [

  {
    title: "The Dawn of Innovation",
    hostedBy: "RentPrompts",
    header: "/img/Event1.jpeg",
    icon: <IconClipboardCopy className="h-4 w-4 text-white" />,
    location:"New Delhi, IN",
    eventDate: "31 May 2024, 10:30 AM"
  },
  {
    title: "The Digital Revolution",
    hostedBy: "RentPrompts",
    header: "/img/event_image2.jpg",
    icon: <IconFileBroken className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "04 June 2024, 12:30 PM"
  },
  {
    title: "Cybersecurity World Expo",
    hostedBy: "RentPrompts",
    header: "/img/event_image3.jpg",
    icon: <IconSignature className="h-4 w-4 text-white" />,
    location:"Hydrabad, IN",
    eventDate: "10 June 2024, 4:30 PM"
  },
  {
    title: "Future of Blockchain Conference",
    hostedBy:
      "RentPrompts",
    header: "/img/event_image4.jpg",
    icon: <IconTableColumn className="h-4 w-4 text-white" />,
    location:"New York, UK",
    eventDate: "20 June 2024, 10:30 AM"
  },
  {
    title: "Tech Startups Showcase",
    hostedBy: "RentPrompts",
    header: "/img/event_image5.jpg",
    icon: <IconArrowWaveRightUp className="h-4 w-4 text-white" />,
    location:"Pune, IN",
    eventDate: "05 July 2024, 2:30 PM"
  },
  {
    title: "Green Tech Forum",
    hostedBy: "RentPrompts",
    header: "/img/event_image6.jpg",
    icon: <IconBoxAlignTopLeft className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "31 July 2024, 6:30 PM"
  }

]


// ------------- Third Variation Items -------------------
const thirdItems = [

  {
    title: "Hackathon 2024",
    hostedBy: "RentPrompts",
    header: "/img/Event1.jpeg",
    icon: <IconClipboardCopy className="h-4 w-4 text-white" />,
    location:"New Delhi, IN",
    eventDate: "31 May 2024, 10:30 AM"
  },
  {
    title: "Analog Kairos Hackathons",
    hostedBy: "RentPrompts",
    header: "/img/event_image2.jpg",
    icon: <IconFileBroken className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "04 June 2024, 12:30 PM"
  },
  {
    // title: "Cybersecurity World Expo",
    title: "Akamai Codeathon 2024",
    hostedBy: "RentPrompts",
    // header: "/img/event_image3.jpg",
    header: "/img/akamai logo.png",
    icon: <IconSignature className="h-4 w-4 text-white" />,
    location:"Hydrabad, IN",
    eventDate: "10 June 2024, 4:30 PM"
  },
  {
    title: "KnacktoHack",
    hostedBy:
      "RentPrompts",
    header: "/img/event_image4.jpg",
    icon: <IconTableColumn className="h-4 w-4 text-white" />,
    location:"New York, UK",
    eventDate: "20 June 2024, 10:30 AM"
  },
  {
    title: "Shell.ai Hackathon 2024",
    hostedBy: "RentPrompts",
    header: "/img/event_image5.jpg",
    icon: <IconArrowWaveRightUp className="h-4 w-4 text-white" />,
    location:"Pune, IN",
    eventDate: "05 July 2024, 2:30 PM"
  },
  {
    title: "Tic Teck Toe 2023",
    hostedBy: "RentPrompts",
    header: "/img/event_image6.jpg",
    icon: <IconBoxAlignTopLeft className="h-4 w-4 text-white" />,
    location:"Banglore, IN",
    eventDate: "31 July 2024, 6:30 PM"
  }

]


  return (
    <>
      <ImagesSlider className="h-[80vh] lg:-mt-[2.8rem] object-fill" images={images}>
        <motion.div
          initial={{
            opacity: 0,
            y: -80,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          className="z-50 flex flex-col justify-center items-center"
        >
          <motion.p className="font-bold text-xl md:text-6xl text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 py-4">
          Join Us <br /> for an Unforgettable Experience 
          </motion.p>
          <button className="px-4 py-2 backdrop-blur-sm border bg-emerald-300/10 border-emerald-500/20 text-white mx-auto text-center rounded-full relative mt-4">
            <span>Join now →</span>
            <div className="absolute inset-x-0  h-px -bottom-px bg-gradient-to-r w-3/4 mx-auto from-transparent via-emerald-500 to-transparent" />
          </button>
        </motion.div>
      </ImagesSlider>

      <div className="w-11/12 mx-auto py-12">
          <h2 className="text-3xl md:text-4xl text-white font-medium">Upcoming Events</h2>

          
          <div className="py-12">
          {/* ------------------------Bento-Grid------------------- */}
            <BentoGrid className="max-w-4xl mx-auto">
              {items.map((item, i) => (
                <BentoGridItem
                  key={i}
                  title={item.title}
                  description={item.hostedBy}
                  location={item.location}
                  eventDate={item.eventDate}
                  header={item.header}
                  icon={item.icon}
                  className={i === 3 || i === 6 ? "md:col-span-2" : ""}
                />
              ))}
            </BentoGrid>


            {/* ------------------Second Variation--------------- */}
            <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-10/12 mx-auto">
              {
                secondItems.map((item, index) => (
                  <div className="relative hover:shadow-inner shadow-black group rounded-xl hover:scale-105 trasition-all duration-200">
                    <div>
                      <img src={item.header} className="h-[350px] z-0 rounded-xl group-hover:brightness-25"/>
                    </div>
                    <div className="absolute z-10 bottom-3 left-3 flex flex-col gap-1">
                      <h2 className="font-bold text-lg">{item.title}</h2>
                      <p>Hosted by: {item.hostedBy}</p>
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin size={20}/>
                        <p>{item.location}</p>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <CalendarDays size={20}/>
                        <p>{item.eventDate}</p>
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>


            {/* ------------------Third Variation--------------- */}
            <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-10/12 mx-auto">
              {
                thirdItems.map((item, index) => (
                  <div className=" rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent justify-between flex flex-col space-y-4" key={index}>
                    <div>
                      <img src={item.header} className="w-full h-44 rounded-t-xl"/>
                    </div>
                    <div className="flex flex-col gap-1 p-4 justify-center">
                      <h2 className="font-bold text-xl text-center">{item.title}</h2>
                      <p className="text-center">Hosted by: {item.hostedBy}</p>
                      <div className="flex items-center gap-1 text-sm justify-center">
                        <MapPin size={20}/>
                        <p>{item.location}</p>
                      </div>
                      <div className="flex items-center gap-1 text-sm justify-center">
                        <CalendarDays size={20}/>
                        <p>{item.eventDate}</p>
                      </div>
                      <button className=" mt-4 py-2 rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent">REGISTER</button>
                    </div>
                  </div>
                ))
              }
            </div>


          </div>

          <div className="pt-12 text-lg flex justify-center">
            <a className="hover:text-indigo-500  flex justify-center items-center gap-1 w-fit" href="#"> 
              <p>Read More</p>
              <div><ChevronDown /></div>
            </a>
                    
          </div>
      </div>
    </>
  );
}

export default ImagesSliderDemo;