import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AuthPageShell } from '@/features/auth/auth-page-shell'
import { registerWithEmail } from '@/features/auth/auth-service'
import { FormField } from '@/features/auth/form-field'
import { registerSchema, type RegisterFormValues } from '@/lib/validation/auth'

export function RegisterPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { confirmPassword: '', email: '', fullName: '', password: '', phone: '' },
  })

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null)
    setSuccessMessage(null)
    const { data, error } = await registerWithEmail(values)

    if (error) {
      setFormError(error.message)
      return
    }

    if (data.session) {
      navigate('/dashboard', { replace: true })
      return
    }

    setSuccessMessage('Akaunti imeundwa. Angalia barua pepe yako kuthibitisha akaunti kabla ya kuingia.')
  }

  return (
    <AuthPageShell subtitle="Fungua akaunti salama kwa biashara yako." title="Jisajili / Register">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {formError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</p> : null}
        {successMessage ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{successMessage}</p> : null}
        <FormField
          autoComplete="name"
          disabled={isSubmitting}
          error={errors.fullName?.message}
          id="fullName"
          label="Jina kamili / Full name"
          type="text"
          {...register('fullName')}
        />
        <FormField
          autoComplete="tel"
          disabled={isSubmitting}
          error={errors.phone?.message}
          id="phone"
          inputMode="tel"
          label="Simu / Phone"
          type="tel"
          {...register('phone')}
        />
        <FormField
          autoComplete="email"
          disabled={isSubmitting}
          error={errors.email?.message}
          id="registerEmail"
          label="Barua pepe / Email"
          type="email"
          {...register('email')}
        />
        <FormField
          autoComplete="new-password"
          disabled={isSubmitting}
          error={errors.password?.message}
          id="registerPassword"
          label="Nenosiri / Password"
          type="password"
          {...register('password')}
        />
        <FormField
          autoComplete="new-password"
          disabled={isSubmitting}
          error={errors.confirmPassword?.message}
          id="confirmPassword"
          label="Rudia nenosiri / Confirm password"
          type="password"
          {...register('confirmPassword')}
        />
        <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Inatengeneza akaunti...' : 'Tengeneza akaunti'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        Tayari una akaunti?{' '}
        <Link className="font-medium text-blue-700 hover:text-blue-800" to="/login">
          Ingia
        </Link>
      </p>
    </AuthPageShell>
  )
}
