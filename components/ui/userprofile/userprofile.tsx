"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import axios from "axios";
import { useCoinBalance } from "@/lib/userStore";
import EditImage from "./editImage";
import NameAndDetail from "./nameAndDetail";
import ApiKeyFetch from "./ApiKeyFetch";
interface UserProfileProps {
  user: any;
}
interface FormData {
  user_name: string;
}

const UserProfile = ({ user }: UserProfileProps) => {
  const [rappCount, setRappCount] = useState(0);
  const [productCount, setProductCount] = useState(0);

  const coinBalance = useCoinBalance();

  const userId = user.id;
  const follower = user?.followersLength;
  const following = user?.followingLength;

  const displaycoinBalance = coinBalance.toFixed(1);

  useEffect(() => {
    const fetchRappCount = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/getRappCount/${userId}`
        );
        const count = data.count.totalDocs;
        setRappCount(count);
      } catch (err) {
        console.error("Error fetching rapps:", err);
      }
    };
    fetchRappCount();
  }, [userId]);

  useEffect(() => {
    const fetchProductCount = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/getProductCount/${userId}`
        );
        const count = data.count.totalDocs;
        setProductCount(count);
      } catch (err) {
        console.error("Error fetching rapps:", err);
      }
    };
    fetchProductCount();
  }, [userId]);

  const userInfo = [
    {
      value: follower,
      label: "Followers",
    },
    {
      value: following,
      label: "Following",
    },
    {
      value: displaycoinBalance,
      label: "Credits",
      image: (
        <Image
          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
          className="w-5 md:w-6 h-5 md:h-7 mt-1 md:mt-0 "
          alt="Coin"
          width={20}
          height={20}
        />
      ),
    },
    {
      value: productCount,
      label: "Assests",
    },
    {
      value: rappCount,
      label: "AI Apps",
    },
  ];

  return (
    <>
      <div className="bg-card rounded-xl pb-3 mb-4">
        <EditImage user={user} />

        {/* Name and position */}
        <NameAndDetail user={user} />

        {/* Post followers */}
        <div className="my-4 flex gap-4 md:!gap-14 justify-center items-center text-white">
          {userInfo.map((info, index) => {
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center"
              >
                <div className="flex items-center">
                  <h4 className="text-lg md:text-2xl font-bold text-navy-700 dark:text-white">
                    {info.value}
                  </h4>
                  {info.image && info.image}
                </div>
                <p className="text-xs md:text-sm font-normal text-slate-400 text-center">
                  {info.label}
                </p>
              </div>
            );
          })}
        </div>
        
        {/* API Key Section */}
        <div className="px-0  mt-2 mb-4 flex justify-center w-full">
             <ApiKeyFetch /> 
        </div>
      </div>
    </>
  );
};
export default UserProfile;
