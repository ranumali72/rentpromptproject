// /components/UserProvider.tsx
"use client";

import { User } from "../../server/payload-types";
import React, { createContext, useContext, useState, useEffect } from "react";

interface UserContextType {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>; 
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null); 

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

  return (
    <UserContext.Provider value={{ user, setUser }}>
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
