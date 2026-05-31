import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AuthPageShell } from '@/features/auth/auth-page-shell'
import { requestPasswordReset } from '@/features/auth/auth-service'
import { FormField } from '@/features/auth/form-field'
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/lib/validation/auth'

export function ForgotPasswordPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  async function onSubmit(values: ForgotPasswordFormValues) {
    setFormError(null)
    setSuccessMessage(null)
    const { error } = await requestPasswordReset(values)

    if (error) {
      setFormError(error.message)
      return
    }

    setSuccessMessage('Tumetuma maelekezo ya kubadili nenosiri kwenye barua pepe yako.')
  }

  return (
    <AuthPageShell subtitle="Tutakutumia kiungo cha kuweka nenosiri jipya." title="Sahau nenosiri / Forgot password">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {formError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</p> : null}
        {successMessage ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{successMessage}</p> : null}
        <FormField
          autoComplete="email"
          disabled={isSubmitting}
          error={errors.email?.message}
          id="forgotEmail"
          label="Barua pepe / Email"
          type="email"
          {...register('email')}
        />
        <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Inatuma...' : 'Tuma kiungo'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        Umekumbuka nenosiri?{' '}
        <Link className="font-medium text-blue-700 hover:text-blue-800" to="/login">
          Rudi kuingia
        </Link>
      </p>
    </AuthPageShell>
  )
}
