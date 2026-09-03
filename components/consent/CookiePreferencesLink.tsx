'use client'

import { useConsentStore } from '@/lib/consent/store'

interface CookiePreferencesLinkProps {
  className?: string
}

/** Persistent reopen affordance — drop into Footer.tsx near the Privacy link. */
export default function CookiePreferencesLink({ className }: CookiePreferencesLinkProps) {
  const openPreferences = useConsentStore((s) => s.openPreferences)
  return (
    <button
      type="button"
      onClick={openPreferences}
      className={`m-0 border-0 bg-transparent p-0 text-left ${className ?? 'text-muted-foreground hover:text-secondary-foreground'}`}
    >
      Cookie Preferences
    </button>
  )
}
