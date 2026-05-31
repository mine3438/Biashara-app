import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AuthPageShell } from '@/features/auth/auth-page-shell'
import { signOut } from '@/features/auth/auth-service'

export function LogoutPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(true)

  const handleLogout = useCallback(async () => {
    setError(null)
    setIsSigningOut(true)
    const { error: signOutError } = await signOut()

    if (signOutError) {
      setError(signOutError.message)
      setIsSigningOut(false)
      return
    }

    navigate('/login', { replace: true })
  }, [navigate])

  useEffect(() => {
    let isMounted = true

    signOut().then(({ error: signOutError }) => {
      if (!isMounted) {
        return
      }

      if (signOutError) {
        setError(signOutError.message)
        setIsSigningOut(false)
        return
      }

      navigate('/login', { replace: true })
    })

    return () => {
      isMounted = false
    }
  }, [navigate])

  return (
    <AuthPageShell subtitle="Tunafunga kipindi chako kwa usalama." title="Toka / Logout">
      {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600" role="status" aria-live="polite">
        {isSigningOut ? 'Inatoka kwenye akaunti...' : 'Imeshindikana kutoka. Jaribu tena.'}
      </div>
      {error ? (
        <Button className="mt-4 h-11 w-full" disabled={isSigningOut} onClick={handleLogout} type="button">
          Jaribu tena
        </Button>
      ) : null}
    </AuthPageShell>
  )
}
