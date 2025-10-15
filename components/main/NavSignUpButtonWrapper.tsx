"use client"; 

import { usePathname } from "next/navigation";
import NavSignUpButton from "./NavSignUpButton";

const NavSignUpButtonWrapper = () => {
  const pathname = usePathname(); 
  if (pathname === "/sign-up" ) {
    return null; 
  }
  return <NavSignUpButton/>;
};

export default NavSignUpButtonWrapper;
