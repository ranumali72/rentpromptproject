"use client";
import userImage from "@/media/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import creatorImage1 from "@/media/9c45a21219389871.6230b1b939ae4.jpg";
import creatorImage2 from "@/media/1677372678536_w_1000x1000.webp";
import creatorImage3 from "@/media/1701021878894k_w_800x800.webp";
import creatorImage4 from "@/media/1679767480761_w_1000x1000-400x300.webp";
import creatorImage5 from "@/media/1701021840923q_w_800x800.webp";
import { AnimatedTooltip } from "./ui/animated-tooltip";
import { useState } from "react";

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
  user: string;
}

const BountyCard: React.FC<BountyCardProps> = ({ bounty, index, user }) => {
  const [isApplied, setIsApplied] = useState<boolean>(false);

  const registerUser = async() => {
    setIsApplied(true)
    // try {
    //   const req = await fetch('https://3000-idx-rent-prompts-app-mohit-1717785869881.cluster-qpa6grkipzc64wfjrbr3hsdma2.cloudworkstations.dev/api/bounties/bounty.id', {
    //     method: "PATCH", 
    //     credentials: "include",
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify({
    //       user: user,
    //     }),
    //   })
    //   const data = await req.json()
    // } catch (err) {
    //   console.log(err)
    // }
  }


  return (
    <div>

      {/* ----------------------- First Variation ------------------------ */}

      <div
        className=" rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent hover:scale-[1.05] group p-4 md:px-6 gap-4 md:gap-6"
        key={index}
      >
        
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-baseline">
              <span className="text-5xl font-extrabold">
                {bounty.estimatedPrice}
              </span>
              {/* <span className="text-gray-300">{bounty.rupees_price}</span> */}
            </div>
            <div className="flex flex-col-reverse md:flex-row justify-between items-end md:items-center md:gap-2">
              {/* <p className="text-sm text-gray-300">{bounty.due_date}</p> */}
              <ul>
                <li className="text-gray-300 text-sm list-disc">
                 {
                  (() => {
                    const createdAtDate = new Date(bounty.createdAt);
                    const currentDate = new Date();
                    const timeDifference = currentDate.getTime() - createdAtDate.getTime();
                    const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24));
                    if (daysDifference >= 7) {
                      const weeksDifference = Math.floor(daysDifference / 7);
                      return `${weeksDifference} week${weeksDifference > 1 ? 's' : ''} ago`;
                    } else {
                      return `${daysDifference} day${daysDifference > 1 ? 's' : ''} ago`;
                    }
                  })()
                 } 
                </li>
              </ul>
              
              <button onClick={registerUser}
              className=" bg-indigo-900 px-2 py-1 rounded-full text-sm hover:bg-indigo-800">
                {
                  isApplied ? "Applied" : "Apply"
                }
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-2xl md:text-3xl font-medium">
              {`${
                bounty.title.length > 50
                ? bounty.title.substring(0, 50) + "..."
                : bounty.title
              }`}</h3>
          </div>

          <div className="flex justify-between sm:items-center flex-col sm:flex-row gap-3 -mt-1 md:-mt-2 lg:-mt-3">
            <p className="text-sm text-gray-300">
              {`${
                bounty.content.length > 100
                  ? bounty.content.substring(0, 120) + "..."
                  : bounty.content
              }`}
            </p>
            <div className="font-bold">
              <div className="flex flex-row items-center justify-end w-full pr-4">
                <AnimatedTooltip items={people} component={'bountypage'} />
              </div>
              
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BountyCard;
