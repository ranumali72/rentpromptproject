//import type { Permissions, User } from '../../../../auth/types'
import  { Permissions , User } from 'payload/dist/auth'

export type AuthContext<T = User> = {
  fetchFullUser: () => Promise<void>
  logOut: () => void
  permissions?: Permissions
  refreshCookie: (forceRefresh?: boolean) => void
  refreshCookieAsync: () => Promise<User>
  refreshPermissions: ({ locale }?: { locale?: string }) => Promise<void>
  setUser: (user: T) => void
  strategy?: string
  token?: string
  tokenExpiration?: number
  // user?: T | null
  user?: T | null | string | User
}