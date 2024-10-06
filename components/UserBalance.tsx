
"use client";
import Image from "next/image";
import { RefreshCcw } from "lucide-react";
import AnimatedGradientText from "./ui/animated-gradient-text";
import coin from "../public/img/coin-png.png";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

const UserBalance = ({ user }: any) => {
  const [userData, setUserData] = useState<any>(user);
  const [loading, setLoading] = useState(false); 
  const [isMounted, setIsMounted] = useState(false); 

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const refreshUserData = async (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation(); 

    setLoading(true); // Start loading

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,
        {
          method: "GET",
        }
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setUserData(data.data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted) {
    return null; 
  }

  return (
    <button
      onClick={refreshUserData}
      className={`flex items-center space-x-1 text-sm font-semibold text-white px-2 py-[6px] rounded-full transition-all duration-300 ease-in-out transform ${
        loading ? "cursor-not-allowed opacity-70" : " hover:scale-105"
      }`}
      disabled={loading}
    >
      <AnimatedGradientText>
      <Image
        src={coin.src}
        width={24}
        height={25}
        alt="Coin"
        className={`transition-transform duration-500 ease-in-out ${
          loading ? "animate-bounce" : ""
        }`}
      />
  
      {/* Coin balance text with animated number change */}
      <span
        className={cn(
          "text-xl mr-1 font-bold transition-transform duration-500 ease-in-out",
          loading ? "text-gray-300" : "text-white"
        )}
      >
        {userData.coinBalance % 1 === 0
          ? userData.coinBalance.toFixed(0)
          : userData.coinBalance.toFixed(1)}
      </span>
  
      <button
        className={cn(
          "p-[3px] rounded-full bg-gray-200 text-indigo-700 shadow-lg transition-transform duration-300 ease-in-out",
          loading ? "cursor-not-allowed spin-animation" : " hover:text-white"
        )}
        aria-label="Refresh Coin Balance"
        disabled={loading} 
      >
        <RefreshCcw
          className={cn(
            "h-5 w-5 text-indigo-700 transition-transform duration-700 ease-in-out",
            loading ? "spin-animation" : ""
          )}
        />
      </button>
      </AnimatedGradientText>
    </button>
  );
};

export default UserBalance;
