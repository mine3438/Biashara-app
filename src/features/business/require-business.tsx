import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { BusinessLoading } from '@/features/business/business-loading'
import { useBusiness } from '@/features/business/business-context'

export function RequireBusiness() {
  const location = useLocation()
  const { activeBusiness, error, isLoading } = useBusiness()

  if (isLoading) {
    return <BusinessLoading />
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <section className="w-full max-w-md rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-950">Imeshindikana kupakia biashara</h1>
          <p className="mt-2 text-sm text-slate-600">Failed to load your business workspace.</p>
          <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
        </section>
      </main>
    )
  }

  if (!activeBusiness) {
    return <Navigate to="/onboarding" replace state={{ from: location }} />
  }

  return <Outlet />
}
