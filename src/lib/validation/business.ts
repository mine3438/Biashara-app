import { z } from 'zod'

export const businessTypes = ['duka', 'salon', 'mama_lishe', 'clothes', 'phone_accessories', 'services', 'other'] as const
export const preferredLanguages = ['sw', 'en'] as const

export const businessOnboardingSchema = z.object({
  name: z.string().trim().min(2, 'Weka jina la biashara / Enter a business name.'),
  businessType: z.enum(businessTypes, { error: 'Chagua aina ya biashara / Choose a business type.' }),
  location: z.string().trim().min(2, 'Weka eneo la biashara / Enter your business location.'),
  preferredLanguage: z.enum(preferredLanguages, { error: 'Chagua lugha / Choose a language.' }),
})

export type BusinessOnboardingFormValues = z.infer<typeof businessOnboardingSchema>
export type BusinessType = (typeof businessTypes)[number]
export type PreferredLanguage = (typeof preferredLanguages)[number]
