import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/auth-context'
import { BusinessContext, type BusinessContextValue } from '@/features/business/business-context'
import { getBusinessesForUser, type BusinessMembership } from '@/features/business/business-service'

export function BusinessProvider({ children }: { children?: ReactNode }) {
  const { user } = useAuth()
  const [businesses, setBusinesses] = useState<BusinessMembership[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshBusinesses = useCallback(async () => {
    if (!user) {
      setBusinesses([])
      setError(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    const { data, error: businessesError } = await getBusinessesForUser(user.id)

    if (businessesError) {
      setBusinesses([])
      setError(businessesError.message)
      setIsLoading(false)
      return
    }

    setBusinesses(data ?? [])
    setIsLoading(false)
  }, [user])

  useEffect(() => {
    void Promise.resolve().then(refreshBusinesses)
  }, [refreshBusinesses])

  const value = useMemo<BusinessContextValue>(
    () => ({
      activeBusiness: businesses[0]?.business ?? null,
      businesses,
      error,
      isLoading,
      refreshBusinesses,
    }),
    [businesses, error, isLoading, refreshBusinesses],
  )

  return <BusinessContext.Provider value={value}>{children ?? <Outlet />}</BusinessContext.Provider>
}
