import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useUser } from '@/app/context/UserContext'
import { useAuth as useAuthContext } from '@/app/context/AuthContext'

export const useAuth = () => {
  const router = useRouter()
  const { setUser } = useUser()
  const { setToken } = useAuthContext()

  const signOut = async () => {
    try {
      const res = await fetch(
        `/api/auth/logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      if (!res.ok) throw new Error()

      toast.success('Signed out successfully')
      localStorage.removeItem('token')
      setToken(null)
      setUser(null)
      // Redirect to home after sign-out (not sign-in — intentional logout should go home)
      router.push('/')
    } catch (err) {
      console.log(err)
      toast.error("Couldn't sign out, please try again later.")
    }
  }

  return { signOut }
}