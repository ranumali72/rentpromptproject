'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { UserProvider } from '@/app/context/UserContext';
import { isTokenExpired } from '@/payload/utilities/isTokenExpired';
import { SessionProvider } from 'next-auth/react';
import { AuthModalProvider, useAuthModal } from '@/components/Auth/AuthModal';
import { restoreAuthFormSnapshot } from '@/lib/authFormPersistence';

export const Providers: React.FC<{
  children: React.ReactNode;
  initialUser?: any;
}> = ({ children, initialUser }) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SessionProvider>
      <AuthProvider>
        <UserProvider initialUser={initialUser}>
          <QueryClientProvider client={queryClient}>
            <AuthModalProvider>
              <AuthFormSnapshotRestorer />
              <TokenExpirationChecker>{children}</TokenExpirationChecker>
            </AuthModalProvider>
          </QueryClientProvider>
        </UserProvider>
      </AuthProvider>
    </SessionProvider>
  );
};

const AuthFormSnapshotRestorer: React.FC = () => {
  useEffect(() => {
    restoreAuthFormSnapshot();
  }, []);

  return null;
};

// TokenExpirationChecker component to handle token expiration globally
const TokenExpirationChecker: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, setToken } = useAuth();
  const { openModal } = useAuthModal();

  // Function to handle token expiration — opens auth modal instead of redirecting,
  // so users never lose their current page content or form state.
  const handleTokenExpiration = () => {
    if (token && isTokenExpired(token)) {
      setToken(null); // Clear token from state
      localStorage.removeItem('token'); // Remove token from localStorage
      openModal('signin'); // Show auth modal instead of redirecting away
    }
  };

  // Check token expiration once on mount / whenever the token changes
  useEffect(() => {
    handleTokenExpiration();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Periodically check token expiration every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      handleTokenExpiration();
    }, 60000); // Check every 60 seconds

    return () => clearInterval(interval); // Cleanup interval on unmount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return <>{children}</>;
};
