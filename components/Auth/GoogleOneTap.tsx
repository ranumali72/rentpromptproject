'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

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
  useEffect(() => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const getEmailFromCredential = (credential: string): string | null => {
      try {
        const payload = JSON.parse(atob(credential.split('.')[1]));
        return payload.email ?? null;
      } catch {
        return null;
      }
    };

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
            const email = getEmailFromCredential(response.credential);
toast.error('An account with this email already exists. Please sign in using your password.');
            setTimeout(() => {
              window.location.href = `/sign-in?error=email_account${email ? `&email=${encodeURIComponent(email)}` : ''}`;
            }, 1500);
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

    const init = () => {
      if (!window.google?.accounts?.id) return;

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
  }, []);

  return null;
}
