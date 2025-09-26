"use client";

import { User } from "../server/payload-types";
import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const GetStarted = () => {
 // const { userId } = useNotificationContext();
  const [user, setUser] = useState<User | null>(null);
  // useEffect(() => 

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
