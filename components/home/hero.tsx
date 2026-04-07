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
    <p className="text-[10px] md:text-[70px] font-thin text-primary-foreground leading-[1.1]">
      <span className="text-white">Stop paying for AI  </span> <br/> 
       <span className="text-secondary-foreground">Start earning </span><span className="text-white">from it.</span> <br/> 
    </p>
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable AI</span> to add $ in your earning
    </p> */}
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable </span> Limitless AI. Limitless Earnings.
    </p> */}
    <div className="mt-6 mb-6">
      <p className="text-lg px-4 font-semibold max-w-lg mx-auto leading-[1.7] text-center">
       Access every AI model, create and sell globally. Collaborate on real projects, play games, win battles and earn. All in one place.
      </p>
    </div>
   <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      
      <Link prefetch={true} href="/generate/ai-chat">
        <Button
            variant="outline" size="lg"
              className=" transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Join Free -no card needed
               <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>
      </Link> 
      <Link href="#personas">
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

