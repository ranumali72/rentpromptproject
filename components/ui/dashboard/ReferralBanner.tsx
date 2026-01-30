"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Gift, ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";

export default function ReferralBanner() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-background p-4 md:p-6 shadow-lg mb-6">
      {/* Background Decor */}
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4 w-full md:w-auto">
          <div className="hidden md:flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/40">
            <Gift className="h-6 w-6" />
          </div>
          <div className="space-y-1 text-center md:text-left flex-1 min-w-0">
            <h3 className="text-lg font-bold tracking-tight text-white flex items-center justify-center md:justify-start gap-2">
              <Sparkles className="h-4 w-4 text-yellow-400 shrink-0" />
              Refer & Earn Rewards
            </h3>
            <p className="text-muted-foreground text-sm max-w-xl break-words whitespace-normal">
              Invite friends and earn <span className="text-white font-bold inline-flex items-center gap-1">25 <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="object-contain" /> Credits</span> for every successful referral! Your friends get a <span className="text-indigo-300 font-semibold">10% Bonus</span> on their first purchase too.
            </p>
          </div>
        </div>

        <Link href="/dashboard/refer-and-earn" prefetch>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 font-semibold group whitespace-nowrap">
            Start Referring
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
