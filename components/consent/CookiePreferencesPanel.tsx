'use client'

import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { useConsentStore } from '@/lib/consent/store'

interface CategoryRowProps {
  title: string
  description: string
  checked: boolean
  locked?: boolean
  onChange?: (checked: boolean) => void
}

function CategoryRow({ title, description, checked, locked, onChange }: CategoryRowProps) {
  const id = `consent-category-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Checkbox
        id={id}
        checked={checked}
        disabled={locked}
        onCheckedChange={(v) => onChange?.(v === true)}
        className="mt-0.5"
      />
      <label htmlFor={id} className="flex-1 cursor-pointer select-none">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{title}</span>
          {locked && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              Always Active
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </label>
    </div>
  )
}

/**
 * Inline "Manage Preferences" expansion — per-category toggles + explicit
 * Accept All / Reject All / Save Preferences actions, per GDPR's requirement
 * that a granular option be offered alongside the two blanket ones.
 */
export default function CookiePreferencesPanel() {
  const categories = useConsentStore((s) => s.categories)
  const acceptAll = useConsentStore((s) => s.acceptAll)
  const rejectAll = useConsentStore((s) => s.rejectAll)
  const saveCustom = useConsentStore((s) => s.saveCustom)

  const [analytics, setAnalytics] = useState(categories.analytics)
  const [marketing, setMarketing] = useState(categories.marketing)

  return (
    <div className="mt-3 border-t border-border pt-3">
      <div className="divide-y divide-border">
        <CategoryRow
          title="Necessary"
          description="Required for core site functionality like login, cart, and security. Cannot be disabled."
          checked
          locked
        />
        <CategoryRow
          title="Analytics"
          description="Helps us understand site usage so we can improve the marketplace and support you: Google Analytics, PostHog, Microsoft Clarity, and our own first-party activity log (pages visited, time on page, features used — never what you type)."
          checked={analytics}
          onChange={setAnalytics}
        />
        <CategoryRow
          title="Marketing"
          description="Used to measure and personalize ads (Meta Pixel). No data is shared unless you allow this category."
          checked={marketing}
          onChange={setMarketing}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          className="flex-1 min-w-[100px]"
          onClick={acceptAll}
        >
          Accept All
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 min-w-[100px]"
          onClick={() => saveCustom({ analytics, marketing })}
        >
          Save Preferences
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 min-w-[100px]"
          onClick={rejectAll}
        >
          Reject All
        </Button>
      </div>
    </div>
  )
}
