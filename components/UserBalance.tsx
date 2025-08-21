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
    "flex items-center text-sm font-semibold text-white pl-1 pr-1 py-0.5 rounded-xl max-w-[100px] overflow-hidden"
  )}
>




        <div className="flex items-center gap-1">

          {/* Coin Image with animation */}
          <div className="flex flex-row items-center px-0 gap-[4px]">

  <div>
<Image
  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
  width={20}
  height={20}
  alt="Coin"
/>



  </div>
<span
  className={cn(
  "text-sm md:text-base font-bold flex items-center truncate max-w-[50px] transition-transform duration-500 ease-in-out",
  "bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--primary))] bg-clip-text text-transparent",
  animate && "animate-glow"
)}
>
  {formatBalance(coinBalance)}
  <ChevronRight className="text-white ml-[2px] h-4 w-4" />
</span>

</div>
</div>

      </ShinnyButton>
    </Link>
  );
};

export default UserBalance;