import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export const useAuth = () => {
  const router = useRouter()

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
      router.push('/sign-in')
      router.refresh()
    } catch (err) {
      console.log(err)
      toast.error("Couldn't sign out, please try again later.")
    }
  }

  return { signOut }
}