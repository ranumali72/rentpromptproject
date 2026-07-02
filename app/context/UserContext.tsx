"use client";

import { User } from "../../server/payload-types";
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  useEffect,
} from "react";
import { usePathname } from "next/navigation";
import EmailVerificationModal from "@/components/EmailVerificationModal";

interface UserContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  refreshUser: () => Promise<void>;
  isLoadingUser: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * Track login analytics + check if verification modal should show
 */
async function recordLoginAndCheck(
  serverUrl: string,
): Promise<{ isFirstLoginToday: boolean; authProvider: string } | null> {
  try {
    const res = await fetch(`${serverUrl}/api/users/record-login`, {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) return null;

    const data = await res.json();

    return {
      isFirstLoginToday: data.isFirstLoginToday === true,
      authProvider: data.authProvider ?? "email",
    };
  } catch {
    return null;
  }
}

export const UserProvider: React.FC<{
  children: React.ReactNode;
  initialUser?: User | null;
}> = ({ children, initialUser = null }) => {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoadingUser, setIsLoadingUser] = useState(!initialUser);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const pathname = usePathname();
  const isOnboarding = pathname?.startsWith("/onboarding");

  const isRefreshingRef = useRef(false);
  const userRef = useRef<User | null>(initialUser);
  const hasRecordedLogin = useRef(false);
  const hasRequestedCookieUpgrade = useRef(false);
  // The SSR seed as it was decoded from the cookie — used to detect a token
  // that predates the profileImageUrl JWT claim so we can upgrade it in place.
  const seedUserRef = useRef<User | null>(initialUser);

  // Keep ref in sync
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  /**
   * Safe refresh user (no race conditions)
   */
  const refreshUser = useCallback(async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;

    try {
      const storedToken =
        typeof window !== "undefined"
          ? localStorage.getItem("token")
          : null;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (storedToken) {
        headers["Authorization"] = `Bearer ${storedToken}`;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        {
          credentials: "include",
          headers,
          cache: "no-store",
        },
      );

      if (!response.ok) {
        if (response.status === 401) {
          setUser(null);
          if (typeof window !== "undefined") localStorage.removeItem("token");
        } else if (!userRef.current) {
          setUser(null);
        }
        return;
      }

      const data = await response.json();

      const userData = data.data || data.user || data;

      // If the account was blocked/suspended after login, force logout immediately.
      // The JWT carries the status from login time (stale), so we must check the DB here.
      if (userData?.accountStatus === 'blocked' || userData?.accountStatus === 'suspended') {
        setUser(null);
        // Clear HttpOnly cookie via Payload logout and any local token
        await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/logout`,
          { method: 'POST', credentials: 'include' },
        ).catch(() => {});
        localStorage.removeItem('token');
        const msg =
          userData.accountStatus === 'blocked'
            ? 'Your account has been permanently blocked due to a violation of our terms of service.'
            : 'Your account has been temporarily suspended.';
        window.location.replace(`/sign-in?error=login_failed&message=${encodeURIComponent(msg)}`);
        return;
      }

      if (data.data) setUser(data.data);
      else if (data.user) setUser(data.user);
      else setUser(data);

      // Cookie self-upgrade: if the SSR seed came from a token whose avatar
      // claim is missing (issued before the claim existed) or stale (avatar
      // changed since login), re-issue the cookie once. The
      // next full page load then paints the current avatar straight from the
      // SSR HTML. Avatar-less accounts (profileImageUrl null) never trigger it.
      const seed = seedUserRef.current as any;
      const claimUrl = (userData as any)?.profileImageUrl;
      if (
        !hasRequestedCookieUpgrade.current &&
        seed?.id &&
        claimUrl &&
        seed.profileImage !== claimUrl
      ) {
        hasRequestedCookieUpgrade.current = true;
        fetch("/api/auth/refresh-cookie", { method: "POST" }).catch(() => {});
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
    } finally {
      setIsLoadingUser(false);
      isRefreshingRef.current = false;
    }
  }, []);

  /**
   * Initial fetch — always run to detect blocked/suspended status changes
   * even when initialUser was provided from server-side rendering (stale JWT).
   */
  useEffect(() => {
    refreshUser();
  }, []);

  /**
   * Login tracking + verification modal logic.
   * sessionStorage persists across page refreshes within the same tab but clears
   * when the tab is closed — so we only call record-login once per tab session.
   */
  useEffect(() => {
    const userId = (user as any)?.id;
    if (!userId) return;

    if (hasRecordedLogin.current) return;
    hasRecordedLogin.current = true;

    const sessionKey = `login_recorded_${userId}`;
    if (typeof window !== "undefined" && sessionStorage.getItem(sessionKey)) return;
    if (typeof window !== "undefined") sessionStorage.setItem(sessionKey, "1");

    const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? "";

    recordLoginAndCheck(serverUrl).then((result) => {
      if (!result) return;

      const { isFirstLoginToday, authProvider } = result;
      const isVerified = (user as any)?.isVerified;
      const isEmailUser = !authProvider || authProvider === "email";

      if (isFirstLoginToday && !isVerified && isEmailUser) {
        setShowVerificationModal(true);
      }
    });
  }, [(user as any)?.id]);

  return (
    <UserContext.Provider
      value={{ user, setUser, refreshUser, isLoadingUser }}
    >
      {children}

      {!isOnboarding &&
        showVerificationModal &&
        (user as any)?.id &&
        !(user as any)?.isVerified && (
          <EmailVerificationModal
            isOpen={showVerificationModal}
            email={(user as any)?.email}
            onClose={() => setShowVerificationModal(false)}
          />
        )}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};