"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

const NavLoginButton = () => {
  return (
    <Button variant="gradient" asChild className="px-4 lg:px-6 lg:text-sm">
      <Link href="/sign-in">Login</Link>
    </Button>
  );
};

export default NavLoginButton;
