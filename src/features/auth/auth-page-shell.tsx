import type { ReactNode } from 'react'

export function AuthPageShell({ children, subtitle, title }: { children: ReactNode; subtitle: string; title: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-700">BiasharaBook AI</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
        </div>
        {children}
      </section>
    </main>
  )
}
