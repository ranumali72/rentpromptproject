"use client";

import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";

const NavSignUpButton = () => {
  const router = useRouter();

  //after signin,user returns to the previous path
  const handleLoginClick = () => {
    const currentPath = window.location.pathname + window.location.search;
    if (currentPath === "/sign-in") {
      router.push("/sign-up");
    }else
    router.push(`/sign-up?from=${encodeURIComponent(currentPath)}`);
  };

  return (
    <Button variant="gradient" onClick={handleLoginClick} className="h-7 px-2 text-xs lg:h-11 lg:px-6 lg:text-sm"
    >
      Sign Up
    </Button>
  );
};

export default NavSignUpButton;
