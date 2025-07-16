"use client";

import { User } from "../server/payload-types";
import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import Link from "next/link";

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
        <Button variant="outline" size="lg" className="h-11 px-8 focus-visible:ring-ring bg-secondary text-secondary-foreground hover:bg-secondary/80">
          Get Started
        </Button>
      </Link>
    </>
  );
};

export default GetStarted;
