import type { ComponentType, SVGProps } from 'react'
import {
  Banknote, Compass, Gamepad2, GraduationCap, Gift, Heart, LifeBuoy, Link2, Mail, MousePointerClick, PenSquare,
  Phone, Search, ShieldCheck, ShoppingCart, Sparkles, Target, UserCog, Wallet, type LucideIcon,
} from 'lucide-react'
import { PALETTE, STATUS_COLORS } from '../ui'
import type { ActivityCategory, AuthMethod, Severity } from './activityTypes'

/** Label, chart/badge colour (hex, readable on light and dark) and icon for each activity category. */
export const CATEGORY_META: Record<ActivityCategory, { label: string; color: string; icon: LucideIcon }> = {
  auth: { label: 'Account access', color: '#0ea5e9', icon: ShieldCheck },
  identity: { label: 'Identity', color: '#64748b', icon: Link2 },
  explore: { label: 'Browsing', color: '#a1a1aa', icon: Compass },
  search: { label: 'Search', color: '#06b6d4', icon: Search },
  engage: { label: 'Engagement', color: '#71717a', icon: MousePointerClick },
  run: { label: 'AI runs', color: '#8b5cf6', icon: Sparkles },
  create: { label: 'Creation', color: '#f59e0b', icon: PenSquare },
  commerce: { label: 'Commerce', color: '#10b981', icon: ShoppingCart },
  learning: { label: 'Learning', color: '#ca8a04', icon: GraduationCap },
  wallet: { label: 'Wallet', color: '#16a34a', icon: Wallet },
  payout: { label: 'Payouts', color: '#14b8a6', icon: Banknote },
  game: { label: 'Games', color: '#ec4899', icon: Gamepad2 },
  social: { label: 'Social', color: '#f43f5e', icon: Heart },
  bounty: { label: 'Bounties', color: '#f97316', icon: Target },
  support: { label: 'Support', color: '#3b82f6', icon: LifeBuoy },
  referral: { label: 'Referrals', color: '#65a30d', icon: Gift },
  account: { label: 'Account', color: '#6366f1', icon: UserCog },
}

/** Display order for category filters and legends. */
export const CATEGORY_ORDER = Object.keys(CATEGORY_META) as ActivityCategory[]

/** Severity colours reuse the admin status palette; `minor` events are hidden in the timeline's "Key events" mode. */
export const SEVERITY: Record<Severity, { label: string; color: string }> = {
  minor: { label: 'Minor', color: STATUS_COLORS.expired },
  standard: { label: 'Standard', color: STATUS_COLORS.completed },
  major: { label: 'Major', color: PALETTE[2] },
}

type IconProps = SVGProps<SVGSVGElement>

export const GoogleIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" {...props}>
    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.81Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3A7.17 7.17 0 0 1 12 19.16a7.2 7.2 0 0 1-6.76-4.97H1.24v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.24 14.19a7.2 7.2 0 0 1 0-4.58v-3.1H1.24a12 12 0 0 0 0 10.78l4-3.1Z" />
    <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.24 6.51l4 3.1A7.2 7.2 0 0 1 12 4.77Z" />
  </svg>
)

export const GithubIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)

/** Sign-in method labels and icons. `email` also covers accounts whose AuthProvider is empty or null. */
export const PROVIDER_META: Record<AuthMethod, { label: string; icon: ComponentType<IconProps> }> = {
  google: { label: 'Google', icon: GoogleIcon },
  github: { label: 'GitHub', icon: GithubIcon },
  email: { label: 'Email', icon: Mail },
  phone: { label: 'Phone', icon: Phone },
}
