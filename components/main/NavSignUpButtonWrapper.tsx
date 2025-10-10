"use client"; 

import { usePathname } from "next/navigation";
import NavSigUpButton from "./NavSignUpButton";

const NavSignUpButtonWrapper = () => {
  const pathname = usePathname(); 
  if (pathname === "/sign-up" ) {
    return null; 
  }
  return <NavSigUpButton/>;
};

export default NavSignUpButtonWrapper;
