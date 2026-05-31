import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { Session } from '@supabase/supabase-js'
import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context'
import { ProtectedRoute } from '@/features/auth/protected-route'
import { PublicOnlyRoute } from '@/features/auth/public-only-route'

const unauthenticatedAuth: AuthContextValue = {
  session: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
}

const authenticatedSession = {
  user: { id: 'user-123', app_metadata: {}, user_metadata: {}, aud: 'authenticated', created_at: '2026-05-30T00:00:00Z' },
} as Session

const authenticatedAuth: AuthContextValue = {
  session: authenticatedSession,
  user: authenticatedSession.user,
  isAuthenticated: true,
  isLoading: false,
  error: null,
}

const loadingAuth: AuthContextValue = {
  session: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
}

function renderWithAuth(auth: AuthContextValue, initialPath: string, routeElement: ReactNode) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path={initialPath} element={routeElement} />
          <Route path="/login" element={<p>Login screen</p>} />
          <Route path="/dashboard" element={<p>Dashboard screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('auth route wrappers', () => {
  it('redirects unauthenticated users from protected routes to login', () => {
    renderWithAuth(
      unauthenticatedAuth,
      '/transactions',
      <ProtectedRoute>
        <p>Transactions screen</p>
      </ProtectedRoute>,
    )

    expect(screen.getByText('Login screen')).toBeInTheDocument()
  })

  it('shows a loading state while auth is being checked', () => {
    renderWithAuth(
      loadingAuth,
      '/dashboard',
      <ProtectedRoute>
        <p>Dashboard private content</p>
      </ProtectedRoute>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Checking your secure session.')
  })

  it('redirects authenticated users away from public auth routes', () => {
    renderWithAuth(
      authenticatedAuth,
      '/login',
      <PublicOnlyRoute>
        <p>Login form</p>
      </PublicOnlyRoute>,
    )

    expect(screen.getByText('Dashboard screen')).toBeInTheDocument()
  })
})
