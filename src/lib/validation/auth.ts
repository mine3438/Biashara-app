import { z } from 'zod'

const emailSchema = z.string().trim().toLowerCase().email('Weka barua pepe sahihi / Enter a valid email address.')
const passwordSchema = z.string().min(8, 'Nenosiri liwe na angalau herufi 8 / Password must be at least 8 characters.')
const phoneSchema = z
  .string()
  .trim()
  .min(9, 'Weka namba ya simu sahihi / Enter a valid phone number.')
  .max(20, 'Namba ya simu ni ndefu sana / Phone number is too long.')
  .regex(/^\+?[0-9\s-]+$/, 'Tumia tarakimu pekee / Use digits, spaces, hyphens, and optional + only.')

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Weka jina kamili / Enter your full name.'),
    phone: phoneSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Manenosiri hayafanani / Passwords do not match.',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
