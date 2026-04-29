// /app/context/UserContext.tsx
"use client";

import { User } from "../../server/payload-types";
import React, { createContext, useCallback, useContext, useRef, useState, useEffect } from "react";

interface UserContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  refreshUser: () => Promise<void>;
  isLoadingUser: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{
  children: React.ReactNode;
  /** Optional server-side user to seed on first render — avoids flash of "logged out" state */
  initialUser?: User | null;
}> = ({ children, initialUser = null }) => {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoadingUser, setIsLoadingUser] = useState(!initialUser);
  // Guard against concurrent refreshes
  const isRefreshingRef = useRef(false);
  // Keep a ref to latest user so refreshUser closure can read it
  const userRef = useRef<User | null>(initialUser);

  // Keep userRef in sync
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const refreshUser = useCallback(async () => {
    // Prevent concurrent in-flight refreshes
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;

    try {
      // Try to include the JWT in the Authorization header as a fallback
      // (useful when HttpOnly cookie hasn't propagated yet on client-side navigation)
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (storedToken) {
        headers["Authorization"] = `Bearer ${storedToken}`;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        {
          credentials: "include",
          headers,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        // Only clear user if we DON'T already have one set from a direct login.
        // This prevents a slow/failed meapi from overwriting a freshly authenticated user.
        if (!userRef.current) {
          setUser(null);
        }
        return;
      }

      const data = await response.json();

      if (data.data) {
        setUser(data.data);
      } else if (data.user) {
        setUser(data.user);
      } else {
        setUser(data);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      // On network error, do NOT clear an already-authenticated user
    } finally {
      setIsLoadingUser(false);
      isRefreshingRef.current = false;
    }
  }, []);

  // On mount: if no server-side user was seeded, do a client-side fetch
  useEffect(() => {
    if (!initialUser) {
      refreshUser();
    } else {
      // initialUser was seeded from SSR — mark loading done immediately
      setIsLoadingUser(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser, isLoadingUser }}>
      {children}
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
