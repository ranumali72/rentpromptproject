"use client"; // Ensure this is at the top

import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";

import Link from "next/link";
const NavLoginButton = () => {
  const router = useRouter();

  const handleLoginClick = () => {
    const currentPath = window.location.pathname; 
    router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
  };

  return (
    <Link
    href='/sign-in'
    className={buttonVariants({
      variant: 'ghost',
    })}>
    <p className="text-base">Login</p>
  </Link>
  );
};

export default NavLoginButton;
