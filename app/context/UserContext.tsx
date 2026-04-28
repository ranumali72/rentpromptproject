// /app/context/UserContext.tsx
"use client";

import { User } from "../../server/payload-types";
import React, { createContext, useCallback, useContext, useState, useEffect } from "react";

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

  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        {
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          // No-cache so we always get the freshest session data
          cache: "no-store",
        }
      );

      if (!response.ok) {
        // Not authenticated — clear user silently
        setUser(null);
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
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  // On mount: if no server-side user was seeded, do a client-side fetch
  useEffect(() => {
    if (!initialUser) {
      refreshUser();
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
