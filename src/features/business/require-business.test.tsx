import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
vi.mock('@/features/business/business-service', () => ({ getBusinessesForUser: vi.fn() }))

import { BusinessContext, type BusinessContextValue } from '@/features/business/business-context'
import { RequireBusiness } from '@/features/business/require-business'

const refreshBusinesses = vi.fn()

function renderWithBusiness(value: BusinessContextValue) {
  return render(
    <BusinessContext.Provider value={value}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<RequireBusiness />}>
            <Route path="/dashboard" element={<p>Dashboard screen</p>} />
          </Route>
          <Route path="/onboarding" element={<p>Onboarding screen</p>} />
        </Routes>
      </MemoryRouter>
    </BusinessContext.Provider>,
  )
}

describe('RequireBusiness', () => {
  it('redirects dashboard access to onboarding when no business exists', () => {
    renderWithBusiness({ activeBusiness: null, businesses: [], error: null, isLoading: false, refreshBusinesses })

    expect(screen.getByText('Onboarding screen')).toBeInTheDocument()
  })

  it('allows dashboard access when a business exists', () => {
    renderWithBusiness({
      activeBusiness: {
        business_type: 'duka',
        id: 'business-1',
        location: 'Dar es Salaam',
        name: 'Asha Shop',
        preferred_language: 'sw',
      },
      businesses: [],
      error: null,
      isLoading: false,
      refreshBusinesses,
    })

    expect(screen.getByText('Dashboard screen')).toBeInTheDocument()
  })
})
