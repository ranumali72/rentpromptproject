"use client";

import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";
import { Button } from "../ui/button";
import { ArrowRight } from "lucide-react";
import CtaBg from "../main/background/testimonialbg";
import RotatingText from "../main/RotatingText";
import CurvedLoop from "./CurvedLoop";
import { useAuthModal } from "@/components/Auth/AuthModal";

export default function Cta({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const { isAuthenticated } = useAuth();
  const { openModal } = useAuthModal();
  const loggedIn = isLoggedIn || isAuthenticated;

  return (
    <div className="relative mx-auto flex flex-col items-center">
      <div className="z-10 absolute mt-8 lg:mt-56 md:mt-20 sm:mt-8 text-center">
        <h2 className="text-8xl items-center justify-center flex transition-all duration-500 ease-in-out">
          <span className="transition-all duration-500 ease-in-out">Your</span>
          <span className="inline-block transition-all duration-500 ease-in-out">
            <RotatingText
              texts={['Imagination.', 'Prompts.', 'Agents.', 'Automations.', 'Assets.']}
              mainClassName="px-2 sm:px-2 md:px-3 bg-transparent text-black overflow-hidden py-0.5 sm:py-1 md:py-2 justify-center rounded-lg"
              staggerFrom={"center"}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-120%" }}
              staggerDuration={0.05}
              splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
              transition={{ type: "spring", damping: 30, stiffness: 400 }}
              rotationInterval={4000}
            />
          </span>
        </h2>
        <h2 className="text-center text-8xl">Now Payable.</h2>
        
        {loggedIn ? (
          <Link href="/dashboard" className="mt-4 sm:mt-8">
            <Button
              variant="outline"
              size="lg"
              className="inline-flex items-center mt-4 sm:mt-8 text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Start Selling
              <ArrowRight className="h-4 w-4 flex-shrink-0" />
              <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>
          </Link>
        ) : (
          <Button
            variant="outline"
            size="lg"
            onClick={() => openModal("signup")}
            className="inline-flex items-center mt-4 sm:mt-8 text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
          >
            Start Selling
            <ArrowRight className="h-4 w-4 flex-shrink-0" />
            <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
          </Button>
        )}
      </div>
      
      <CtaBg className="object-cover" />
      
      <div className="w-full z-10 absolute bottom-0">
        <CurvedLoop
          marqueeText="Share your work ✦ Someone out there needs it ✦ "
          speed={3}
          curveAmount={50}
          direction="left"
          interactive={true}
        />
      </div>
    </div>
  );
}
