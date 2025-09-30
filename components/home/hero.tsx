"use client"

import { Button } from "@/components/ui/button"
import Link from 'next/link';
import { ArrowRight } from "lucide-react"
import CurvedLoop from "./CurvedLoop";

export default function Hero() {
  return <div className="relative max-w-3xl flex flex-col justify-center items-center mx-auto">
  {/* MAIN CONTENT (in front of coins) */}
  <div className="z-10 text-center">
    <p className="text-[50px] md:text-[80px] font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Cross Your Limits</span> <br/>With AI
    </p>
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable AI</span> to add $ in your earning
    </p> */}
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable </span> Limitless AI. Limitless Earnings.
    </p> */}
    <div className="mt-6 mb-5">
      <p className="text-lg font-semibold max-w-lg mx-auto leading-[1.7] text-center">
       Rentprompts is the easiest way to make money online. The next creator hub where anyone can learn, create, and earn globally.
      </p>
    </div>
    <div className="flex items-center justify-center gap-4">
      <Link href={"/sign-in"}>
            <Button
            variant="gradient"
            size="lg"
              className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Be a Creator
              <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Button>
        </Link>
      <Link prefetch={true} href="/marketplace">
        <Button
            variant="outline" size="lg"
              className=" transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Explore Marketplace
            </Button>
      </Link>
    </div>
  </div>  
</div>
}

