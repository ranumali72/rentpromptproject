"use client";
import Image from "next/image";
import userImage from "@/media/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import creatorImage1 from "@/media/9c45a21219389871.6230b1b939ae4.jpg";
import creatorImage2 from "@/media/1677372678536_w_1000x1000.webp";
import creatorImage3 from "@/media/1701021878894k_w_800x800.webp";
import creatorImage4 from "@/media/1679767480761_w_1000x1000-400x300.webp";
import creatorImage5 from "@/media/1701021840923q_w_800x800.webp";
import { Users } from "lucide-react";
import { AnimatedTooltip } from "./ui/animated-tooltip";

const people = [
  {
    id: 1,
    name: "John Doe",
    designation: "Software Engineer",
    image: creatorImage5,
  },
  {
    id: 2,
    name: "Robert Johnson",
    designation: "Product Manager",
    image: creatorImage1,
  },
  {
    id: 3,
    name: "Jane Smith",
    designation: "Data Scientist",
    image: creatorImage2,
  },
  {
    id: 4,
    name: "Emily Davis",
    designation: "UX Designer",
    image: creatorImage3,
  },
  {
    id: 5,
    name: "Tyler Durden",
    designation: "Soap Developer",
    image: creatorImage4,
  },
  {
    id: 6,
    name: "Dora",
    designation: "The Explorer",
    image: userImage,
  },
];

interface BountyCardProps {
  bounty: any;
  index: number;
}

const BountyCard: React.FC<BountyCardProps> = ({ bounty, index }) => {
  return (
    <div>
      {/* <div className="dark:bg-black bg-gradient-to-l from-indigo-500 to border border-transparent text-white z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all  border-slate-800 h-full px-4 py-3 flex flex-col justify-between items-center md:flex-row gap-4 md:gap-6 rounded-xl hover:scale-[1.05] duration-200 hover:shadow-lg group" key={index}> */}

      {/* ------------------------First Variation------------------- */}
      <div
        className=" rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent justify-between flex flex-col hover:scale-[1.05] group p-4 items-center md:flex-row gap-4 md:gap-6"
        key={index}
      >
        <div className="md:w-[20%]">
          <img
            className="-z-10 h-[170px] w-[100vw] object-fill rounded-xl"
            src={bounty.image}
            alt="cards image"
          />
        </div>

        <div className="flex flex-col gap-4 md:w-[80%]">
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center">
              <span className="text-2xl font-extrabold">
                {bounty.dollor_price}
              </span>
              <span className="text-gray-300">{bounty.rupees_price}</span>
            </div>
            <div className="flex flex-col-reverse md:flex-row justify-between items-end md:items-center md:gap-2">
              <p className="text-sm text-gray-300">{bounty.due_date}</p>
              <p className=" bg-indigo-900 px-2 py-1 rounded-full text-sm">
                {bounty.status}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-2xl md:text-3xl font-bold">{`${
              bounty.title.substring(0, 40) + "..."
            }`}</h3>
          </div>
          <p className="text-sm text-gray-300">
            {`${bounty.description.substring(0, 100) + "..."}`}
          </p>

          <div className="flex justify-between items-center">
            <div className="flex justify-between items-center gap-3">
              <div className="flex justify-center items-center gap-2">
                <Image
                  className="h-auto w-8 sm:w-8 sm:h-8 rounded-full"
                  src={userImage}
                  alt="user image"
                />
              </div>
              <div className="flex flex-col md:flex-row md:items-center md:gap-2">
                <p>{bounty.creator}</p>
                <p className="text-gray-300 text-sm">
                  {bounty.posting_date} weeks ago
                </p>
              </div>
            </div>
            <div className="font-bold flex gap-1 items-center">
              {/* <p className="text-xl">{bounty.No_of_applicants}</p>  */}
              {/* <Users size={20} /> */}
              <div className="flex flex-row items-center justify-center w-full pr-4">
                <AnimatedTooltip items={people} bountypage={true} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ----------------------- Second Variation ------------------------ */}

      {/* <div className="dark:bg-black bg-gradient-to-l from-indigo-500 to border border-transparent text-white z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all  border-slate-800 h-full px-4 py-3 flex flex-col justify-between items-center md:flex-row gap-4 md:gap-6 rounded-xl hover:scale-[1.05] duration-200 hover:shadow-lg group" key={index}> 
               
               <div className="md:w-[20%]">
               <img
                  
                  className='-z-10 h-[170px] w-[100vw] object-fill rounded-md'
                  src={bounty.image}
                  alt='cards image'
                  
               />
               </div>

               <div className="flex flex-col gap-4 md:w-[80%]">

                  <div className="flex justify-between items-center">
                     <div className="flex gap-2 items-center">
                        <span className="text-2xl font-extrabold">{bounty.dollor_price}</span>
                        <span className="text-gray-300">{bounty.rupees_price}</span>
                     </div>
                     <div className="flex flex-col-reverse md:flex-row justify-between items-end md:items-center md:gap-2">
                        <p className="text-sm text-gray-300">{bounty.due_date}</p>
                        <p className=" bg-indigo-900 px-2 py-1 rounded-full text-sm">{bounty.status}</p>
                     </div>
                  </div>
   
                  <div>
                     <h3 className="text-2xl md:text-3xl font-bold">{`${bounty.title.substring(0,40)+"..."}`}</h3>
                  </div>
                  <p className="text-sm text-gray-300">
                  {`${bounty.description.substring(0,100) + "..."}`}
                  </p>

                  


                  <div className="flex justify-between items-center">
                     <div className="flex justify-between items-center gap-3">
                        <div className="flex justify-center items-center gap-2">
                           <Image
                           className="h-auto w-8 sm:w-8 sm:h-8 rounded-full"
                           src={userImage}
                           alt="user image"
                           />
                           
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center md:gap-2">
                           <p>{bounty.creator}</p>
                           <p className="text-gray-300 text-sm">{bounty.posting_date}</p>
                        </div>
                        
                     </div>
                     <div className="font-bold flex gap-1 items-center">
                        <p className="text-xl">{bounty.No_of_applicants}</p> 
                        <Users size={20} />
                     </div>
                  </div>
               </div>

      </div> */}
    </div>
  );
};

export default BountyCard;
