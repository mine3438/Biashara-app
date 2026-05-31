import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registerWithEmail, requestPasswordReset, signInWithEmail } from '@/features/auth/auth-service'

const supabaseMock = vi.hoisted(() => ({
  from: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  upsert: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: supabaseMock.resetPasswordForEmail,
      signInWithPassword: supabaseMock.signInWithPassword,
      signUp: supabaseMock.signUp,
    },
    from: supabaseMock.from,
  },
}))

describe('auth service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabaseMock.from.mockReturnValue({ upsert: supabaseMock.upsert })
    supabaseMock.upsert.mockResolvedValue({ error: null })
  })

  it('signs in with Supabase email/password auth', async () => {
    supabaseMock.signInWithPassword.mockResolvedValue({ data: { session: null }, error: null })

    await signInWithEmail({ email: 'owner@shop.tz', password: 'password123' })

    expect(supabaseMock.signInWithPassword).toHaveBeenCalledWith({
      email: 'owner@shop.tz',
      password: 'password123',
    })
  })

  it('captures signup metadata and creates a profile after signup', async () => {
    supabaseMock.signUp.mockResolvedValue({
      data: { session: null, user: { id: 'user-123' } },
      error: null,
    })

    await registerWithEmail({
      confirmPassword: 'password123',
      email: 'owner@shop.tz',
      fullName: 'Asha Juma',
      password: 'password123',
      phone: '+255 712 345 678',
    })

    expect(supabaseMock.signUp).toHaveBeenCalledWith({
      email: 'owner@shop.tz',
      password: 'password123',
      options: {
        data: {
          full_name: 'Asha Juma',
          phone: '+255 712 345 678',
        },
      },
    })
    expect(supabaseMock.from).toHaveBeenCalledWith('profiles')
    expect(supabaseMock.upsert).toHaveBeenCalledWith(
      {
        full_name: 'Asha Juma',
        id: 'user-123',
        phone: '+255 712 345 678',
      },
      { onConflict: 'id' },
    )
  })

  it('requests a password reset email with a login redirect', async () => {
    supabaseMock.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null })

    await requestPasswordReset({ email: 'owner@shop.tz' })

    expect(supabaseMock.resetPasswordForEmail).toHaveBeenCalledWith('owner@shop.tz', {
      redirectTo: 'http://localhost:3000/login',
    })
  })
})
