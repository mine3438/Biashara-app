export function BusinessLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4" role="status" aria-live="polite">
      <div className="rounded-lg border bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-900">Inaangalia biashara yako...</p>
        <p className="mt-2 text-xs text-slate-500">Checking your business workspace.</p>
      </div>
    </div>
  )
}
