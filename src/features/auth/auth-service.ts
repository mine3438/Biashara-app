import { supabase } from '@/lib/supabase/client'
import type { ForgotPasswordFormValues, LoginFormValues, RegisterFormValues } from '@/lib/validation/auth'

export async function signInWithEmail(values: LoginFormValues) {
  return supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  })
}

export async function registerWithEmail(values: RegisterFormValues) {
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: {
        full_name: values.fullName,
        phone: values.phone,
      },
    },
  })

  if (error || !data.user) {
    return { data, error }
  }

  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      id: data.user.id,
      full_name: values.fullName,
      phone: values.phone,
    },
    { onConflict: 'id' },
  )

  return { data, error: profileError }
}

export async function requestPasswordReset(values: ForgotPasswordFormValues) {
  return supabase.auth.resetPasswordForEmail(values.email, {
    redirectTo: `${window.location.origin}/login`,
  })
}

export async function signOut() {
  return supabase.auth.signOut()
}
