"use client"
import React from "react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import Link from "next/link";
import {
    Button,
    buttonVariants,
  } from '@/components/ui/button'
import { WavyBackground } from "./ui/wavy-background";

export const BountySection = () => {
    const BottomGradient = () => {
        return (
          <>
            <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
            <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
          </>
        );
      };

    return (
      //   <div className="px-4 md:px-8 lg:px-12 py-10 md:py-20 lg:py-28 flex justify-center items-center flex-col md:flex-row gap-6 md:gap-10">
        
      //   <div className="md:w-[50%] flex gap-3 flex-col items-center justify-center">
      //     <h2 className="text-3xl md:text-4xl text-white font-semibold">Want to Explore Bounties</h2>
      //     <div className=" flex justify-center text-center">
      //       <HoverBorderGradient
      //         containerClassName="rounded-xl"
      //         as="button"
      //         className="dark:bg-black bg-gradient-to-l from-indigo-300 to-indigo-700 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 transition-all duration-200 px-6 md:px-10 py-1 md:py-3 hover:text-black"
      //       >
      //         <Link href={"/bounties"}>Explore Now</Link>
      //         <BottomGradient/>
      //       </HoverBorderGradient>
      //        {/* <Button
      //           className="bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium">
      //           Explore Now
      //           <BottomGradient />
      //         </Button> */}
      //     </div>
      //   </div>

      //   <p className="md:w-[50%] bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all text-justify mt-5 md:mt-0  border-slate-800 md:self-end h-full px-4 md:px-8 py-8">
      //   Bounties are the easiest way to exchange Cycles for various types of work on RentPrompts. Do you have a new product idea, need help coding a side project, or want to integrate an API? Post a Bounty! You’ll be able to review applications and select the developer (which we call a Bounty Hunter) to code the solution (which we call the “work”) for you. When you post a Bounty, RentPrompts will deduct Cycles from your account to hold until completion of the project.
      //   </p>
      
      // </div>


      // 2nd Varient




      <div className="py-12">
        
      <div className="w-11/12 mx-auto py-10 md:py-20 lg:py-28 flex justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 flex-col md:flex-row gap-6 md:gap-0 rounded-md">
        <div className="md:w-[50%] flex gap-3 flex-col items-center justify-center px-4 md:px-8 py-3 md:py-8">
          <h2 className="text-3xl md:text-4xl text-white font-semibold text-center">Want to Explore Bounties</h2>
          <div className="hidden md:flex justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-l from-indigo-300 to-indigo-700 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 transition-all duration-200 px-6 md:px-10 py-1 md:py-3 hover:text-black"
            >
              <Link href={"/bounties"}>Explore Now</Link>
              <BottomGradient/>
            </HoverBorderGradient>
             {/* <Button
                className="bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium">
                Explore Now
                <BottomGradient />
              </Button> */}
          </div>
        </div>

        <p className="md:w-[50%]  border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all text-justify   border-slate-800 h-full px-4 md:px-8 py-3 md:py-8">
        Bounties are the easiest way to exchange Cycles for various types of work on RentPrompts. Do you have a new product idea, need help coding a side project, or want to integrate an API? Post a Bounty! You’ll be able to review applications and select the developer (which we call a Bounty Hunter) to code the solution (which we call the “work”) for you. When you post a Bounty, RentPrompts will deduct Cycles from your account to hold until completion of the project.
        </p>

        <div className="flex md:hidden justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-l from-indigo-300 to-indigo-700 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 transition-all duration-200 px-6 md:px-10 py-1 md:py-3 hover:text-black"
            >
              <Link href={"/bounties"}>Explore Now</Link>
              <BottomGradient/>
            </HoverBorderGradient>
             {/* <Button
                className="bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium">
                Explore Now
                <BottomGradient />
              </Button> */}
          </div>
      </div>
      </div>

    )
}