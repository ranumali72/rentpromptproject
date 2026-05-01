"use client";

import { useAuthModal } from "@/components/Auth/AuthModal";

/**
 * useRedirectToSignIn
 * Returns a function that opens the AuthModal when called.
 * Previously this redirected to /sign-in, but that destroyed page state
 * (form inputs, scroll position, marketplace cards, etc.).
 * Now it opens the auth modal so users never leave their current page.
 */
export const useRedirectToSignIn = () => {
  const { openModal } = useAuthModal();

  const redirectToSignIn = () => {
    openModal("signin");
  };

  return redirectToSignIn;
};
