"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCoinBalance, useBalanceLoaded } from "@/lib/userStore";
import { Button } from "./ui/button";

const formatBalance = (balance: number): string => {
  return balance?.toFixed(1) || "0.0";
};

const UserBalance = () => {
  const coinBalance = useCoinBalance();
  const balanceLoaded = useBalanceLoaded();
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
    <Link
      prefetch={true}
      href="/pricing?openModal=true"
      className="cursor-pointer no-underline hover:no-underline"
    >
      <Button
        className={cn(
          "flex items-center text-lg font-semibold text-white pl-2.5 pr-2.5 py-1.5 rounded-xl max-w-[190px] overflow-hidden"
        )}
      >
        <div className="flex items-center gap-2">
          {/* Coin Image with animation */}
          <div className="flex flex-row items-center px-0 gap-[4px]">

  <div>
<Image
  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
  width={28}
  height={28}
  alt="Coin"
  className={cn("transition-transform", !balanceLoaded && "animate-spin-slow")}
/>



  </div>
<span
  className={cn(
  "text-lg md:text-xl font-bold flex items-center truncate max-w-[110px] transition-transform duration-500 ease-in-out",
  "bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--primary))] bg-clip-text text-white",
  animate && "animate-glow"
)}
>
  {balanceLoaded ? (
    formatBalance(coinBalance)
  ) : (
    // Loading: shimmer bar in place of the number (the coin spins beside it)
    <span
      className="inline-block h-5 w-9 rounded-md bg-white/25 animate-pulse"
      aria-label="Loading balance"
    />
  )}
  <ChevronRight className="text-white ml-[2px] h-6 w-6" />
</span>

</div>
</div>

      </Button>
    </Link>
  );
};

export default UserBalance;
