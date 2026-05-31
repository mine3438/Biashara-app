import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { AuthLoading } from '@/features/auth/auth-loading'
import { useAuth } from '@/features/auth/auth-context'

export function PublicOnlyRoute({ children }: { children?: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <AuthLoading />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children ?? <Outlet />
}
