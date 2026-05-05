"use client";

import { useAuthModal } from "@/components/Auth/AuthModal";
import { Button } from "@/components/ui/button";

const NavSignUpButton = () => {
  const { openModal } = useAuthModal();

  return (
    <Button
      variant="gradient"
      onClick={() => openModal("signup")}
      className="h-7 px-2 text-xs lg:h-11 lg:px-6 lg:text-sm"
    >
      Sign Up
    </Button>
  );
};

export default NavSignUpButton;
