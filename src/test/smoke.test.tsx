import { describe, expect, it } from 'vitest'
import { businessOnboardingSchema } from '@/lib/validation/business'
import { transactionSchema } from '@/lib/validation/transactions'
import { loginSchema, registerSchema } from '@/lib/validation/auth'

describe('validation', () => {
  it('accepts valid login payload', () => {
    const result = loginSchema.safeParse({ email: 'owner@shop.tz', password: 'password123' })
    expect(result.success).toBe(true)
  })

  it('requires matching registration passwords and phone number', () => {
    const result = registerSchema.safeParse({
      confirmPassword: 'password123',
      email: 'owner@shop.tz',
      fullName: 'Asha Juma',
      password: 'password123',
      phone: '+255 712 345 678',
    })

    expect(result.success).toBe(true)
  })

  it('accepts valid transaction details', () => {
    const result = transactionSchema.safeParse({
      amount: 12000,
      category: 'Food',
      customer: '',
      description: 'Lunch sale',
      paymentMethod: 'cash',
      source: 'manual',
      transactionDate: '2026-05-31',
      type: 'sale',
    })

    expect(result.success).toBe(true)
  })

  it('accepts valid business onboarding details', () => {
    const result = businessOnboardingSchema.safeParse({
      businessType: 'mama_lishe',
      location: 'Dodoma',
      name: 'Mama Asha Food',
      preferredLanguage: 'sw',
    })

    expect(result.success).toBe(true)
  })
})
