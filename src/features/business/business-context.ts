import { createContext, useContext } from 'react'
import type { BusinessMembership } from '@/features/business/business-service'

export type BusinessContextValue = {
  activeBusiness: BusinessMembership['business'] | null
  businesses: BusinessMembership[]
  error: string | null
  isLoading: boolean
  refreshBusinesses: () => Promise<void>
}

export const BusinessContext = createContext<BusinessContextValue | null>(null)

export function useBusiness() {
  const context = useContext(BusinessContext)

  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider.')
  }

  return context
}
