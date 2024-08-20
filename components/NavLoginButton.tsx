"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

const NavLoginButton = () => {
  //after signin,user returns to the previous path
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";

  return (
    <Link
      href={`/sign-in?from=${encodeURIComponent(currentPath)}`}
      passHref
    >
      <Button
        className={buttonVariants({
          variant: "secondary",
        })}
      >
        <p className="text-base">Login</p>
      </Button>
    </Link>
  );
};

export default NavLoginButton;
