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
          "flex items-center text-sm font-semibold text-white pl-2 pr-0 py-1 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-105"
        )}
      >
        <div className="flex flex-row items-center px-1 gap-1">
          {/* Coin Image with animation */}
          <div className="flex -rotate-45">
            <div className={cn("motion-preset-stretch")}>
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                width={28}
                height={28}
                alt="Coin"
              />
            </div>
          </div>

          {/* Coin balance text with glow animation */}
          <span
            className={cn(
              "text-sm md:text-xl font-bold flex items-center transition-transform duration-500 ease-in-out",
              "bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent",
              animate && "animate-glow"
            )}
          >
            {formatBalance(coinBalance)}
            <ChevronRight className="text-white px-0" />
          </span>
        </div>
      </ShinnyButton>
    </Link>
  );
};

export default UserBalance;