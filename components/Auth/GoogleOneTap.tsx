'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAuthModal } from '@/components/Auth/AuthModal';
import { useUser } from '@/app/context/UserContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void;
          prompt: (momentListener?: (n: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
          cancel: () => void;
        };
      };
    };
  }
}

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

  useEffect(() => {
    if (user) {
      window.google?.accounts?.id?.cancel?.();
      return;
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const handleCredential = async (response: { credential: string }) => {
      try {
        const res = await fetch('/api/auth/one-tap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          if (data.authMethod === 'email') {
            toast.error('This account uses email & password. Please sign in.');
            openModal('signin');
          } else if (data.authMethod) {
            toast.error(`This email is linked to ${data.authMethod}. Please use ${data.authMethod} to sign in.`);
          } else {
            toast.error(data.message || data.error || 'Sign in failed. Please try again.');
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
        toast.error('Something went wrong. Please try again.');
      }
    };

    const init = async () => {
      if (!window.google?.accounts?.id) return;

      // Skip prompt if user is already logged in (client-side check)
      try {
        const meRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/me`,
          { credentials: 'include' },
        );
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData?.user) return; // already authenticated
        }
      } catch {
        // Network error — proceed with showing prompt
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredential,
        auto_select: true,
        cancel_on_tap_outside: false,
      });

      if (!promptDisabled) {
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            // One Tap was suppressed (e.g. user dismissed it before); silently ignore.
          }
        });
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

    return () => {
      window.google?.accounts?.id?.cancel?.();
    };
  }, [openModal, user]);

  return null;
}
