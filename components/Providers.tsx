'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { isTokenExpired } from '@/payload/utilities/isTokenExpired';
export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <TokenExpirationChecker>{children}</TokenExpirationChecker>
      </QueryClientProvider>
    </AuthProvider>
  );
};

// TokenExpirationChecker component to handle token expiration globally
const TokenExpirationChecker: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, setToken } = useAuth();
  const router = useRouter();
  console.log("token from provvvvv", token);
  // Check token expiration on initial load
  useEffect(() => {
    if (token && isTokenExpired(token)) {
      setToken(null);
      localStorage.removeItem('token');
      setTimeout(() => {
        window.location.replace('/sign-in');
      }, 500);
    }
  }, [token, setToken, router]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Checking token expiration");
      console.log("token from prov", token);
  console.log("istokenexpired :", isTokenExpired(token));

      if (token && isTokenExpired(token)) {
        setToken(null);
        localStorage.removeItem('token');
        setTimeout(() => {
          window.location.replace('/sign-in');
        }, 500);
      }

    }, 5000);

    return () => clearInterval(interval);
  }, [token, setToken, router]);

  return <>{children}</>;
};
