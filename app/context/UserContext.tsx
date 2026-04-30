// /components/UserProvider.tsx
"use client";

import { User } from "../../server/payload-types";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import EmailVerificationModal from "@/components/EmailVerificationModal";

interface UserContextType {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * Calls the server-side record-login endpoint.
 * Tracks login analytics for ALL authenticated users.
 * Returns whether this is the first login of the UTC day AND the user's auth method,
 * so the caller can decide whether to surface the email verification modal.
 * Returns null on any network error — fail silently, never block UX.
 */
async function recordLoginAndCheck(
  serverUrl: string,
): Promise<{ isFirstLoginToday: boolean; authProvider: string } | null> {
  try {
    const res = await fetch(`${serverUrl}/api/users/record-login`, {
      method: 'POST',
      credentials: 'include',
    })
    if (!res.ok) return null
    const data = await res.json()
    return {
      isFirstLoginToday: data.isFirstLoginToday === true,
      authProvider: data.authProvider ?? 'email',
    }
  } catch {
    return null
  }
}

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false)
  const pathname = usePathname()

  // Never show the modal during onboarding flow
  const isOnboarding = pathname?.startsWith('/onboarding')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          console.error('Failed to fetch user:', response.status);
          return;
        }

        const data = await response.json();
        console.log('User data fetched:', data);

        // Handle different response structures
        if (data.data) {
          setUser(data.data);
        } else if (data.user) {
          setUser(data.user);
        } else {
          setUser(data);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };

    fetchUser();
  }, []);

  // Record login analytics for ALL users exactly once per session.
  // We use a ref to ensure we don't double-count if the component re-renders.
  const hasRecordedLogin = React.useRef(false)

  useEffect(() => {
    const userId = (user as any)?.id

    // Only proceed when the user object is fully loaded
    if (!userId) return

    // Prevent double-firing (e.g., React Strict Mode or re-renders)
    if (hasRecordedLogin.current) return
    hasRecordedLogin.current = true

    const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? ''
    
    // We call this for EVERY authenticated user to track accurate analytics
    recordLoginAndCheck(serverUrl).then((result) => {
      if (!result) return

      const { isFirstLoginToday, authProvider } = result
      const isVerified = (user as any)?.isVerified

      // Modal is only relevant for email/password accounts that need verification.
      const isEmailUser = !authProvider || authProvider === 'email'

      // Set the modal state if this is an unverified email user on their first login today.
      // Note: The JSX render below handles suppressing it during onboarding.
      if (isFirstLoginToday && !isVerified && isEmailUser) {
        setShowVerificationModal(true)
      }
    })
  }, [(user as any)?.id])

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
      {!isOnboarding && showVerificationModal && (user as any)?.id && !(user as any)?.isVerified && (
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
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
