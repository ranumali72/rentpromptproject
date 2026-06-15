"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

import { usePathname } from "next/navigation";

const NavLoginButton = () => {
  const pathname = usePathname();
  const href = pathname ? `/sign-in?from=${encodeURIComponent(pathname)}` : "/sign-in";

  return (
    <Button variant="gradient" asChild className="px-4 lg:px-6 lg:text-sm">
      <Link href={href}>Login</Link>
    </Button>
  );
};

export default NavLoginButton;
