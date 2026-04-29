/**
 * useAuthGuard — Centralized auth guard for protected actions.
 *
 * Problem solved: Components called `openModal("signin")` immediately when
 * `user === null`, but `user` starts as null while the async `meapi` call is
 * in-flight.  This caused the auth modal to appear for already-logged-in users
 * on every page load.
 *
 * Solution: This hook reads BOTH `isLoadingUser` and `user` from UserContext,
 * plus falls back to `localStorage.getItem("token")` as a cheap synchronous
 * signal that the user IS authenticated even before `meapi` resolves.
 *
 * Usage:
 *   const { requireAuth, isReady } = useAuthGuard();
 *   const handleClick = () => {
 *     if (!requireAuth()) return;  // opens modal if truly logged out
 *     doProtectedAction();
 *   };
 */
"use client";

import { useUser } from "@/app/context/UserContext";
import { useAuthModal } from "@/components/Auth/AuthModal";

export function useAuthGuard() {
  const { user, isLoadingUser } = useUser();
  const { openModal } = useAuthModal();

  /**
   * Fast synchronous check: is there a token in localStorage?
   * This resolves before meapi finishes, preventing false "logged out" flashes.
   */
  const hasLocalToken = (): boolean => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("token");
  };

  /**
   * `isReady` — true once we know definitively whether the user is logged in.
   * Useful to disable UI until auth state is resolved.
   */
  const isReady = !isLoadingUser || !!user || hasLocalToken();

  /**
   * `requireAuth` — call this before any protected action.
   * - Returns `true`  if the user IS authenticated (action can proceed).
   * - Returns `false` if the user is NOT authenticated (modal opened).
   * - Returns `false` silently if auth state is still loading (don't open modal yet).
   */
  const requireAuth = (
    view: "signin" | "signup" = "signin",
    onLoginSuccess?: () => void
  ): boolean => {
    // 1. User is confirmed authenticated via context
    if (user) return true;

    // 2. Fast path: token in localStorage means we're authenticated, meapi just hasn't
    //    resolved yet — let the action proceed. The meapi will populate `user` shortly.
    if (hasLocalToken()) return true;

    // 3. Still loading — meapi in-flight, we don't know yet. Don't open modal.
    if (isLoadingUser) return false;

    // 4. Definitively not authenticated — open modal.
    openModal(view, onLoginSuccess);
    return false;
  };

  return { requireAuth, isReady, user, isLoadingUser };
}
