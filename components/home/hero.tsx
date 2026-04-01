"use client"

import { Button } from "@/components/ui/button"
import Link from 'next/link';
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/app/context/AuthContext"


export default function Hero({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const { isAuthenticated } = useAuth();
  const loggedIn = isLoggedIn || isAuthenticated;
  return <div className="relative max-w-3xl flex flex-col items-center mt-8 mx-auto">
  {/* MAIN CONTENT (in front of coins) */}
  
  <div className="z-10 text-center">
    <p className="text-[10px] md:text-[50px] font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Stop paying for AI. <br/> Start earning from it- </span> <br/> everything in one place.
    </p>
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable AI</span> to add $ in your earning
    </p> */}
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable </span> Limitless AI. Limitless Earnings.
    </p> */}
    <div className="mt-6 mb-6">
      <p className="text-lg px-4 font-semibold max-w-lg mx-auto leading-[1.7] text-center">
       Access every AI model in Joules.Create and sell your work globally. Collaborate on real projects, play games, win battles and earn. All in one place — powered by Joules, your AI currency.
      </p>
    </div>
   <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      
      <Link prefetch={true} href="/marketplace">
        <Button
            variant="outline" size="lg"
              className=" transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Join Free -no card needed
               <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>
      </Link> 
      <Link href={loggedIn ? "/dashboard" : "/sign-in"}>
            <Button
            variant="gradient"
            size="lg"
              className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Find your path
              <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Button>
        </Link>
    </div>
  </div>  
</div>
}

