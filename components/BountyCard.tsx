"use client";
import Link from "next/link";
import userImage from "@/media/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import creatorImage1 from "@/media/9c45a21219389871.6230b1b939ae4.jpg";
import creatorImage2 from "@/media/1677372678536_w_1000x1000.webp";
import creatorImage3 from "@/media/1701021878894k_w_800x800.webp";
import creatorImage4 from "@/media/1679767480761_w_1000x1000-400x300.webp";
import creatorImage5 from "@/media/1701021840923q_w_800x800.webp";
import { AnimatedTooltip } from "./ui/animated-tooltip";
import { useEffect, useState } from "react";
import { toast } from 'sonner'
import { Pencil } from 'lucide-react';
import { Trash2 } from 'lucide-react';
import coinImage from '../public/img/coin-png.png';
import { Bounty } from "@/server/payload-types";

// const people = [
//   {
//     id: 1,
//     name: "John Doe",
//     designation: "Software Engineer",
//     image: creatorImage5,
//   },
//   {
//     id: 2,
//     name: "Robert Johnson",
//     designation: "Product Manager",
//     image: creatorImage1,
//   },
//   {
//     id: 3,
//     name: "Jane Smith",
//     designation: "Data Scientist",
//     image: creatorImage2,
//   },
//   {
//     id: 4,
//     name: "Emily Davis",
//     designation: "UX Designer",
//     image: creatorImage3,
//   },
//   {
//     id: 5,
//     name: "Tyler Durden",
//     designation: "Soap Developer",
//     image: creatorImage4,
//   },
//   {
//     id: 6,
//     name: "Dora",
//     designation: "The Explorer",
//     image: userImage,
//   },
// ];

interface BountyCardProps {
  bounty: any;
  index: number;
  user: User | null;
  bountyStatus: string;
  onDelete?: (bounty:any) => void; // Callback function for deleting bounty
  onEdit: any; // Callback function for edit bounty
}
type User = {
  id: string;
  // Add other properties of the user if necessary
};

const BountyCard: React.FC<BountyCardProps> = ({ bounty, index, user, bountyStatus, onEdit }) => {
  const [isApplied, setIsApplied] = useState<boolean>(false);

  useEffect(() => {
    if (bounty.applicants.some((applicant: any) => applicant.userId === user?.id)) {
      setIsApplied(true);
      return;
    }
  },[])
  
  const registerUser = async(event:any) => {
    event.preventDefault();

    if (!user || !user.id) {
      toast.error("Please login to apply in bounty.");
      return;
    }

    if (bounty.applicants.some((applicant: any) => applicant.userId === user.id)) {
      toast.error("Already Applied")
      return;
    }

    try {
      const payload = {
        completionDate: bounty.completionDate || null,
        bountyType: bounty.bountyType,
        tags: bounty.tags,
        applicants: [...bounty.applicants, { userId: user.id }],
      };

      const req = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (req.ok) {
        setIsApplied(true);
        window.location.reload(); 
      } else {
        console.error(await req.json());
      }
    } catch (err) {
      console.log(err);
    }
  }

  const deleteBounty = async (bounty:Bounty) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      console.log('bounty deleted response:', data)

      if (res.ok) {
        toast.success("Bounty deleted successfully");
        window.location.reload(); 
        // onDelete(bounty); // Call the onDelete callback to update the state in the parent component
      } else {
        // console.error("error:",await res.json());
        toast.error(data.errors[0].message);
        }
      
    } catch (err) {
      console.log(err);
    }
  }

//test
// console.log("on edit on bounty card page" , onEdit);

  return (
    <div>

      {/* ----------------------- First Variation ------------------------ */}
      {
        bountyStatus === 'myBounty'
        ? (<div
          className=" rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent hover:scale-[1.05] group p-4 md:px-6 gap-4 md:gap-6"
          key={index}
        >
          
          <div className="flex flex-col gap-3">
          <Link href={`/bounties/slug?id=${bounty.id}`}> 
            <div className="flex justify-between items-center">
              <div className="flex gap-2 items-baseline">
                <span className="text-5xl font-extrabold flex gap-[2px] items-center">
                <img src={coinImage.src} alt="Coin" style={{ width: '50px', height: '55px'}} /> {bounty.estimatedPrice}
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
                
                {/* <button onClick={registerUser}
                className=" bg-indigo-900 px-2 py-1 rounded-full text-sm hover:bg-indigo-800">
                  {
                    isApplied ? "Applied" : "Apply"
                  }
                </button> */}
                <div className="bg-indigo-900 px-2 py-1 rounded-full text-sm hover:bg-indigo-800">
                  {/* <Pencil onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEdit(bounty);
                  }}  
                    size={32} className="p-[6px] bg-indigo-900 text-white rounded-full hover:bg-indigo-800 cursor-pointer"
                  />
                  <Trash2 size={32} 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    deleteBounty(bounty);
                  }}
                  className="p-[6px] bg-indigo-900 text-white rounded-full hover:bg-indigo-800 cursor-pointer"/> */}
                  {
                    bounty.status
                  }
                </div>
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

            <div className="flex justify-between sm:items-center flex-col sm:flex-row gap-3 -mt-1 md:mt-2">
              <p className="text-sm text-gray-300">
                {`${
                  bounty.content.length > 100
                    ? bounty.content.substring(0, 120) + "..."
                    : bounty.content
                }`}
              </p>
              <div className="font-bold">
                <div className="flex flex-row items-center justify-end ml-4-4">
                  {/* <AnimatedTooltip items={people} component={'bountypage'} /> */}
                  {
                    bounty.applicants.length > 0 
                    ? (<div>{bounty.applicants.length} applicants</div>)
                    : (<div> No applicants</div>)
                  }
                </div>
          
              </div>
          
            </div>
            </Link>
          </div>
        </div>
        )

        : (<div
          className=" rounded-xl group hover:shadow-xl transition duration-200 shadow-input bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent hover:scale-[1.05] group p-4 md:px-6 gap-4 md:gap-6"
          key={index}
        >
          
          <div className="flex flex-col gap-3">
          <Link href={`/bounties/slug?id=${bounty.id}`}> 
            <div className="flex justify-between items-center">
              <div className="flex gap-2 items-baseline">
                <span className="text-5xl font-extrabold flex items-center gap-[2px]">
                <img src={coinImage.src} alt="Coin" style={{ width: '50px', height: '55px'}} />{bounty.estimatedPrice}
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
                    bounty.status
                  }
                </button>
              </div>
            </div>
  
            <div>
              <h3 className="text-2xl md:text-3xl font-medium line-clamp-2 leading-7 mt-1 md:-0">
                {`${
                  bounty.title.length > 50
                  ? bounty.title.substring(0, 50) + "..."
                  : bounty.title
                }`}</h3>
            </div>
  
            <div className="flex justify-between sm:items-center flex-col sm:flex-row gap-3 mt-1 md:mt-2">
              <p className="text-sm text-gray-300">
                {`${
                  bounty.content.length > 100
                    ? bounty.content.substring(0, 120) + "..."
                    : bounty.content
                }`}
              </p>
              <div className="font-bold">
                <div className="flex flex-row items-center justify-end  ml-4">
                  {/* <AnimatedTooltip items={people} component={'bountypage'} /> */}
                  {
                    bounty.applicants.length > 0 
                    ? (<div>{bounty.applicants.length} applicants</div>)
                    : (<div>No applicants</div>)
                  }
                </div>
              </div>
          </div>
          </Link>
          </div>
        </div>)
      }
      

    </div>
  );
};

export default BountyCard;


