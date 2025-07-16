"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import ShinnyButton from "./ui/ShinnyButton";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCoinBalance } from "@/lib/userStore";

// Utility function to format the coin balance
const formatBalance = (balance: number): string => {
  return balance?.toFixed(1) || "0.0";
};

const UserBalance = () => {
  const coinBalance = useCoinBalance();
  const [animate, setAnimate] = useState(false);
  const previousBalanceRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (
      previousBalanceRef.current !== null &&
      coinBalance !== previousBalanceRef.current
    ) {
      setAnimate(true);

      // Play sound
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }

      const timeout = setTimeout(() => {
        setAnimate(false);
      }, 800);

      return () => clearTimeout(timeout);
    }

    previousBalanceRef.current = coinBalance;
  }, [coinBalance]);

  return (
    <Link prefetch={true} href="/pricing?openModal=true" className="cursor-pointer">
      {/* Hidden audio for sound */}
      <audio ref={audioRef} src="/sounds/coin.mp3" preload="auto" />

 <ShinnyButton
  className={cn(
    "flex items-center h-[36px] px-2 py-0 text-sm font-medium text-white rounded-md transition-none"
  )}
>


        <div className="flex flex-row items-center px-1 gap-1">
          {/* Coin Image with animation */}
          <div className="flex flex-row items-center gap-1">
  <div>
<Image
  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
  width={24}   // was 28
  height={24}
  alt="Coin"
/>


  </div>
  <span
    className={cn(
      "text-sm font-semibold flex items-center bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent",
      animate && "animate-glow"
    )}
  >
    {formatBalance(coinBalance)}
    <ChevronRight className="w-4 h-4 ml-1 text-white" />

  </span>
</div>
</div>

      </ShinnyButton>
    </Link>
  );
};

export default UserBalance;