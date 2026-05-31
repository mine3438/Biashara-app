import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/auth-context'
import { FormField } from '@/features/auth/form-field'
import { BusinessLoading } from '@/features/business/business-loading'
import { useBusiness } from '@/features/business/business-context'
import { createBusinessOnboarding } from '@/features/business/business-service'
import { businessOnboardingSchema, businessTypes, type BusinessOnboardingFormValues } from '@/lib/validation/business'

const businessTypeLabels: Record<(typeof businessTypes)[number], string> = {
  duka: 'Duka / Retail shop',
  salon: 'Salon',
  mama_lishe: 'Mama lishe',
  clothes: 'Nguo / Clothes',
  phone_accessories: 'Vifaa vya simu / Phone accessories',
  services: 'Huduma / Services',
  other: 'Nyingine / Other',
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { activeBusiness, error: businessLoadError, isLoading, refreshBusinesses } = useBusiness()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<BusinessOnboardingFormValues>({
    resolver: zodResolver(businessOnboardingSchema),
    defaultValues: { businessType: 'duka', location: '', name: '', preferredLanguage: 'sw' },
  })

  async function onSubmit(values: BusinessOnboardingFormValues) {
    if (!user) {
      setFormError('Tafadhali ingia tena / Please sign in again.')
      return
    }

    setFormError(null)
    const { error } = await createBusinessOnboarding(values, user.id)

    if (error) {
      setFormError(error.message)
      return
    }

    await refreshBusinesses()
    navigate('/dashboard', { replace: true })
  }

  if (isLoading) {
    return <BusinessLoading />
  }

  if (activeBusiness) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:py-10">
      <section className="mx-auto w-full max-w-2xl rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-700">BiasharaBook AI</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">Tengeneza biashara yako</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create your first business workspace before using the dashboard. You can add multiple businesses in a future release.
          </p>
        </div>

        {businessLoadError ? (
          <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{businessLoadError}</p>
        ) : null}

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          {formError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</p> : null}

          <FormField
            autoComplete="organization"
            disabled={isSubmitting}
            error={errors.name?.message}
            id="businessName"
            label="Jina la biashara / Business name"
            type="text"
            {...register('name')}
          />

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-slate-800">Aina ya biashara / Business type</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {businessTypes.map((businessType) => (
                <label
                  className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                  key={businessType}
                >
                  <input className="h-4 w-4 accent-blue-600" disabled={isSubmitting} type="radio" value={businessType} {...register('businessType')} />
                  <span>{businessTypeLabels[businessType]}</span>
                </label>
              ))}
            </div>
            {errors.businessType?.message ? <p className="text-sm text-red-600">{errors.businessType.message}</p> : null}
          </fieldset>

          <FormField
            autoComplete="address-level2"
            disabled={isSubmitting}
            error={errors.location?.message}
            id="businessLocation"
            label="Eneo / Location"
            type="text"
            {...register('location')}
          />

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-slate-800">Lugha unayopendelea / Preferred language</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                <input className="h-4 w-4 accent-blue-600" disabled={isSubmitting} type="radio" value="sw" {...register('preferredLanguage')} />
                <span>Swahili</span>
              </label>
              <label className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                <input className="h-4 w-4 accent-blue-600" disabled={isSubmitting} type="radio" value="en" {...register('preferredLanguage')} />
                <span>English</span>
              </label>
            </div>
            {errors.preferredLanguage?.message ? <p className="text-sm text-red-600">{errors.preferredLanguage.message}</p> : null}
          </fieldset>

          <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Inatengeneza biashara...' : 'Endelea / Continue'}
          </Button>
        </form>
      </section>
    </main>
  )
}
