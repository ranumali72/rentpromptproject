"use client"

import { Button } from "@/components/ui/button"
import Link from 'next/link';
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/app/context/AuthContext"


export default function Hero({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const { isAuthenticated } = useAuth();
  const loggedIn = isLoggedIn || isAuthenticated;
  return <div className="relative max-w-3xl flex flex-col items-center mt-[50px] mx-auto">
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
    <div className="mt-6 mb-6">
      <p className="text-lg px-4 font-semibold max-w-lg mx-auto leading-[1.7] text-center">
       RentPrompts is the <em>easiest</em> way to make money online. Your next go-to marketplace where anyone can run and sell globally.
      </p>
    </div>
   <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      
      <Link prefetch={true} href="/marketplace">
        <Button
            variant="outline" size="lg"
              className=" transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Explore Marketplace
               <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>
      </Link> 
      <Link href={loggedIn ? "/dashboard" : "/sign-in"}>
            <Button
            variant="gradient"
            size="lg"
              className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Be a Creator
              <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Button>
        </Link>
    </div>
  </div>  
</div>
}

