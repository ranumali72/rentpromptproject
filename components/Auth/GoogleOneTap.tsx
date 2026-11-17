'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAuthModal } from '@/components/Auth/AuthModal';
import { useUser } from '@/app/context/UserContext';
import { usePathname } from 'next/navigation';
import { activityCheckpoint } from "@/lib/activity/client";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void;
          prompt: () => void;
          cancel: () => void;
        };
      };
    };
  }
}

// Google's recommended pattern: initialize once and prompt at most once per page load.
// The effect below re-runs on every navigation (and twice in development), and
// re-initializing or re-prompting while a FedCM request is still pending makes GSI log
// "initialize() is called multiple times" and "Only one navigator.credentials.get
// request may be outstanding at one time".
let gsiInitialized = false;
let gsiPrompted = false;

interface Props {
  redirectTo?: string;
  /** Called instead of the default redirect when sign-in succeeds */
  onSuccess?: (user: any, isNewUser: boolean) => void;
  /** Set true to suppress the floating prompt (useful when embedding the button-only variant) */
  promptDisabled?: boolean;
}

export default function GoogleOneTap({ redirectTo = '/', onSuccess, promptDisabled = false }: Props) {
  const { openModal } = useAuthModal();
  const { user } = useUser();
  const pathname = usePathname();
  // initialize() is called once, so its callback forwards to the latest handler.
  const credentialHandlerRef = useRef<((response: { credential: string }) => void) | null>(null);

  useEffect(() => {
    if (user) {
      window.google?.accounts?.id?.cancel?.();
      return;
    }

    const shouldSuppress = pathname ? (
      // About Us page
      pathname === '/aboutus' || pathname.startsWith('/aboutus/') ||
      // Business section (premium marketing pages — has its own lead-capture flow)
      pathname === '/business' || pathname.startsWith('/business/') ||
      // AI Academy routes
      pathname === '/ai-academy' || pathname.startsWith('/ai-academy/') ||
      // Specific checkouts
      pathname === '/checkout/course' || pathname.startsWith('/checkout/course/') ||
      pathname === '/checkout/workshop' || pathname.startsWith('/checkout/workshop/') ||
      // Specific success pages
      pathname === '/thank-you/course-success' || pathname.startsWith('/thank-you/course-success/') ||
      pathname === '/thank-you/workshop-success' || pathname.startsWith('/thank-you/workshop-success/')
    ) : false;
    
    const urlError = new URLSearchParams(window.location.search).get('error');

    if (shouldSuppress || urlError === 'login_failed' || urlError === 'oauth_failed') {
      window.google?.accounts?.id?.cancel?.();
      return;
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const handleCredential = async (response: { credential: string }) => {
      try {
        activityCheckpoint(); // report the page so far under the current identity
        const res = await fetch('/api/auth/one-tap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          if (data.authMethod === 'email') {
            toast.error('This account uses email & password. Please sign in.', { id: 'auth-error' });
            openModal('signin');
          } else if (data.authMethod) {
            toast.error(`This email is linked to ${data.authMethod}. Please use ${data.authMethod} to sign in.`, { id: 'auth-error' });
          } else {
            const msg = data.message || data.error || 'Sign in failed. Please try again.';
            const isAccountIssue = msg.toLowerCase().includes('blocked') || msg.toLowerCase().includes('suspended') || msg.toLowerCase().includes('locked');
            if (isAccountIssue) {
              toast.dismiss('auth-error');
              toast.error(msg, {
                id: 'auth-account-error',
                duration: 8000,
                action: { label: 'Contact Us', onClick: () => window.open('/contact-us#write-to-us', '_self') },
              });
            } else {
              toast.dismiss('auth-account-error');
              toast.error(msg, { id: 'auth-error' });
            }
          }
          return;
        }

        if (onSuccess) {
          onSuccess(data.user, data.isNewUser);
          return;
        }

        toast.success(data.isNewUser ? 'Welcome! Account created.' : 'Signed in successfully');

        const currentPath = window.location.pathname + window.location.search;
        const isAuthPage = currentPath.includes('/sign-in') || currentPath.includes('/sign-up');
        const destination = (redirectTo && redirectTo !== '/') ? redirectTo : (isAuthPage ? '/' : currentPath);

        if (data.isNewUser || !data.user?.onboardingCompleted) {
          window.location.replace(`/onboarding/welcome?from=${encodeURIComponent(destination)}`);
        } else {
          window.location.replace(destination);
        }
      } catch {
        toast.error('Something went wrong. Please try again.', { id: 'auth-error' });
      }
    };

    credentialHandlerRef.current = handleCredential;

    const init = () => {
      if (!window.google?.accounts?.id) return;

      if (!gsiInitialized) {
        gsiInitialized = true;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response: { credential: string }) => credentialHandlerRef.current?.(response),
          auto_select: false,
          cancel_on_tap_outside: false,
        });
      }

      // No moment listener: the old one ignored every notification, and the status
      // methods it used (isNotDisplayed / isSkippedMoment) are deprecated under FedCM.
      if (!promptDisabled && !gsiPrompted) {
        gsiPrompted = true;
        window.google.accounts.id.prompt();
      }
    };

    if (window.google?.accounts?.id) {
      init();
      return;
    }

    const existingScript = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', init);
      return () => existingScript.removeEventListener('load', init);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.head.appendChild(script);
  }, [openModal, user, pathname, onSuccess, redirectTo, promptDisabled]);

  return null;
}
