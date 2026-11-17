"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./layout.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export const PostHogProvider = dynamic(() => import("@/components/PostHogProvider"), { ssr: false });

export const ConsentGatedScripts = dynamic(() => import("@/components/consent/ConsentGatedScripts"), { ssr: false });

export const CookieConsentBanner = dynamic(() => import("@/components/consent/CookieConsentBanner"), { ssr: false });

export const ActivityTracker = dynamic(() => import("@/components/activity/ActivityTracker"), { ssr: false });
