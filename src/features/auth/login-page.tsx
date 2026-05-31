import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AuthPageShell } from '@/features/auth/auth-page-shell'
import { signInWithEmail } from '@/features/auth/auth-service'
import { FormField } from '@/features/auth/form-field'
import { loginSchema, type LoginFormValues } from '@/lib/validation/auth'

export function LoginPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: LoginFormValues) {
    setFormError(null)
    const { error } = await signInWithEmail(values)

    if (error) {
      setFormError(error.message)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <AuthPageShell subtitle="Ingia kuona taarifa halisi za biashara yako." title="Ingia / Login">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {formError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</p> : null}
        <FormField
          autoComplete="email"
          disabled={isSubmitting}
          error={errors.email?.message}
          id="email"
          label="Barua pepe / Email"
          type="email"
          {...register('email')}
        />
        <FormField
          autoComplete="current-password"
          disabled={isSubmitting}
          error={errors.password?.message}
          id="password"
          label="Nenosiri / Password"
          type="password"
          {...register('password')}
        />
        <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Inaingia...' : 'Ingia'}
        </Button>
      </form>
      <div className="mt-5 space-y-3 text-center text-sm text-slate-600">
        <Link className="font-medium text-blue-700 hover:text-blue-800" to="/forgot-password">
          Umesahau nenosiri? / Forgot password?
        </Link>
        <p>
          Huna akaunti?{' '}
          <Link className="font-medium text-blue-700 hover:text-blue-800" to="/register">
            Jisajili
          </Link>
        </p>
      </div>
    </AuthPageShell>
  )
}
