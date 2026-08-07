'use client';

import React, { useEffect, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/queryClient';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { UserProvider, useUser } from '@/app/context/UserContext';
import { NotificationProvider } from '@/app/context/NotificationContext';
import { isTokenExpired } from '@/payload/utilities/isTokenExpired';
import { SessionProvider } from 'next-auth/react';
import { AuthModalProvider, useAuthModal } from '@/components/Auth/AuthModal';
import { restoreAuthFormSnapshot } from '@/lib/authFormPersistence';
import { useSetCoinBalance } from '@/lib/userStore';
import { identify as analyticsIdentify } from '@/lib/analytics';
import { captureAttribution } from '@/lib/attribution';

export const Providers: React.FC<{
  children: React.ReactNode;
  initialUser?: any;
}> = ({ children, initialUser }) => {
  // useState's initializer runs once per component instance (not per render),
  // so this still returns the SAME browser-cached client across re-renders on
  // the client, while getQueryClient() itself guarantees a fresh instance for
  // any server-side render pass — see lib/queryClient.ts.
  const [queryClient] = useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <AuthProvider>
          <UserProvider initialUser={initialUser}>
            <NotificationProvider>
              <AuthModalProvider>
                <PointerEventsGuard />
                <AttributionCapturer />
                <AuthFormSnapshotRestorer />
                <UserCoinBalanceSyncer />
                <AnalyticsIdentitySyncer />
                <TokenExpirationChecker>{children}</TokenExpirationChecker>
              </AuthModalProvider>
            </NotificationProvider>
          </UserProvider>
        </AuthProvider>
      </SessionProvider>
    </QueryClientProvider>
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

  // The moment we know WHO the user is (available instantly from the JWT cookie
  // seed), fetch the lightweight balance endpoint so the number lands in one
  // small round-trip instead of waiting for the heavy meapi response. Runs once
  // per session/user; silent on failure — the meapi sync above and the
  // dropdown-open refresh both cover it, so a hiccup here never blocks anything.
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/balance`,
          { method: "GET", credentials: "include" },
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && typeof data?.coinBalance === "number") {
          setCoinBalance(data.coinBalance);
        }
      } catch {
        /* non-critical — balance also arrives via meapi sync / dropdown fetch */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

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

// Records the campaign markers on the arrival URL — see lib/attribution.ts.
// Mount-only: an ad click is always a full page load, and soft navigations
// carry no campaign params. Not env-gated — this feeds the order record.
const AttributionCapturer: React.FC = () => {
  useEffect(() => {
    captureAttribution();
  }, []);

  return null;
};

const AuthFormSnapshotRestorer: React.FC = () => {
  useEffect(() => {
    restoreAuthFormSnapshot();
  }, []);

  return null;
};

// Self-heals the well-known Radix body-lock leak. Radix Select / Dropdown /
// Popover / Dialog set `document.body.style.pointerEvents = 'none'` while open
// (so clicks behind the overlay are blocked) and restore it on close. If one of
// them unmounts or closes in certain orders the restore is skipped, leaving the
// ENTIRE page unclickable — links don't navigate and the top loading bar hangs
// because the click that started it never completes a route change.
//
// A pointer/click listener can't recover this (a pointer-locked body dispatches
// no pointer events), but a MutationObserver still receives DOM mutations. So
// whenever an overlay is added/removed or the body style changes, we re-check:
// if the body is locked but no Radix overlay is actually open, clear the lock.
const PointerEventsGuard: React.FC = () => {
  useEffect(() => {
    const isOverlayOpen = () =>
      !!document.querySelector(
        '[data-state="open"][role="dialog"], [data-state="open"][role="alertdialog"], [data-radix-popper-content-wrapper]',
      );

    const clearStrayLock = () => {
      if (document.body.style.pointerEvents !== 'none') return;
      if (isOverlayOpen()) return; // a real, still-open overlay needs the lock
      document.body.style.pointerEvents = '';
    };

    const observer = new MutationObserver(clearStrayLock);
    observer.observe(document.body, {
      childList: true,
      attributes: true,
      attributeFilter: ['style'],
    });
    // Belt-and-suspenders: also re-check when the tab regains focus.
    window.addEventListener('focus', clearStrayLock);

    return () => {
      observer.disconnect();
      window.removeEventListener('focus', clearStrayLock);
    };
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
