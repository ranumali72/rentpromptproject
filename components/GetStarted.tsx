"use client";

import { User } from "../server/payload-types";
import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const GetStarted = () => {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {

    // const fetchUserData = async () => {
    //   try {
    //     const res = await fetch(
    //       `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`
    //     );
    //     const data = await res.json();
    //     if (data) {
    //       setUser(data?.user);
    //     }
    //   } catch (error) {
    //     console.error("Error fetching user data:", error);
    //   }
    // };

    //----------------- Fetching Logged inUser with custom endpoint -----------------
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,              
          {
            method: "GET",
          }
        );
        if (!response.ok) {
           throw new Error("Network response was not ok");
        }
        const data = await response.json();                                    
        setUser(data.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  return (
    <>
      <Link prefetch={true} href={!user ? "/sign-in" : "/ai-apps"}>
      <Button
      variant="animateButton"
      size="lg"
        className="inline-flex items-center text-center justify-center gap-2"
      >
        Get Started
        <ArrowRight className="h-4 w-4 flex-shrink-0" />
      </Button>
      </Link>
    </>
  );
};

export default GetStarted;
