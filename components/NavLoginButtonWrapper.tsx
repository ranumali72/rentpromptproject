"use client"; 

import { usePathname } from "next/navigation";
import NavLoginButton from "./NavLoginButton";

const NavLoginButtonWrapper = () => {
  const pathname = usePathname(); 

  if (pathname === "/sign-in" ) {
    return null; 
  }

  return <NavLoginButton />;
};

export default NavLoginButtonWrapper;
