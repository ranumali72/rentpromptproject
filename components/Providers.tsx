'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { UserProvider, useUser } from '@/app/context/UserContext';
import { NotificationProvider } from '@/app/context/NotificationContext';
import { isTokenExpired } from '@/payload/utilities/isTokenExpired';
import { SessionProvider } from 'next-auth/react';
import { AuthModalProvider, useAuthModal } from '@/components/Auth/AuthModal';
import { restoreAuthFormSnapshot } from '@/lib/authFormPersistence';
import { useSetCoinBalance } from '@/lib/userStore';
import { identify as analyticsIdentify } from '@/lib/analytics';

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
            <NotificationProvider>
              <AuthModalProvider>
                <AuthFormSnapshotRestorer />
                <UserCoinBalanceSyncer />
                <AnalyticsIdentitySyncer />
                <TokenExpirationChecker>{children}</TokenExpirationChecker>
              </AuthModalProvider>
            </NotificationProvider>
          </QueryClientProvider>
        </UserProvider>
      </AuthProvider>
    </SessionProvider>
  );
};

// Keeps Zustand coinBalance in sync whenever UserContext user is refreshed.
// Generate components update Zustand directly after transactions; this covers
// the refreshUser() path (login, profile reload, etc.).
const UserCoinBalanceSyncer: React.FC = () => {
  const { user } = useUser();
  const setCoinBalance = useSetCoinBalance();

  useEffect(() => {
    if (user?.coinBalance !== undefined) {
      setCoinBalance(user.coinBalance);
    }
  }, [user?.id, user?.coinBalance]);

  return null;
};

// Ties every analytics destination to the logged-in user the moment the user
// object becomes available — covers ALL login paths (email, OAuth, One-Tap,
// modal) because they all hydrate UserContext. Stitches anon → known journeys.
const AnalyticsIdentitySyncer: React.FC = () => {
  const { user } = useUser();
  const lastIdentified = React.useRef<string | null>(null);

  useEffect(() => {
    const id = user?.id;
    if (!id || lastIdentified.current === id) return;
    lastIdentified.current = id;
    analyticsIdentify(id, {
      plan: (user as any)?.plan,
      role: (user as any)?.role,
      coin_balance: (user as any)?.coinBalance,
    });
  }, [user?.id]);

  return null;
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
