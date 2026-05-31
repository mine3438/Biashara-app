import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string
  label: string
}

export function FormField({ className, error, id, label, ...props }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-800" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className={cn(
          'h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-100',
          className,
        )}
        id={id}
        {...props}
      />
      {error ? (
        <p className="text-sm text-red-600" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
