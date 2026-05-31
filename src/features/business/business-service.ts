import { supabase } from '@/lib/supabase/client'
import type { BusinessOnboardingFormValues, BusinessType, PreferredLanguage } from '@/lib/validation/business'

export type Business = {
  id: string
  name: string
  business_type: BusinessType
  location: string
  preferred_language: PreferredLanguage
}

export type BusinessMembership = {
  business: Business
  business_id: string
  role: 'owner' | 'admin' | 'member'
}

type BusinessMemberRow = {
  business_id: string
  role: BusinessMembership['role']
}

export async function getBusinessesForUser(userId: string) {
  const { data: memberships, error: membershipsError } = await supabase
    .from('business_members')
    .select('business_id, role')
    .eq('user_id', userId)

  if (membershipsError) {
    return { data: null, error: membershipsError }
  }

  const membershipRows = (memberships ?? []) as BusinessMemberRow[]
  const businessIds = membershipRows.map((membership) => membership.business_id)

  if (businessIds.length === 0) {
    return { data: [] as BusinessMembership[], error: null }
  }

  const { data: businesses, error: businessesError } = await supabase
    .from('businesses')
    .select('id, name, business_type, location, preferred_language')
    .in('id', businessIds)

  if (businessesError) {
    return { data: null, error: businessesError }
  }

  const businessesById = new Map((businesses ?? []).map((business) => [business.id, business as Business]))
  const data = membershipRows.flatMap((membership) => {
    const business = businessesById.get(membership.business_id)
    return business ? [{ ...membership, business }] : []
  })

  return { data, error: null }
}

export async function createBusinessOnboarding(values: BusinessOnboardingFormValues, userId: string) {
  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .insert({
      name: values.name,
      business_type: values.businessType,
      location: values.location,
      preferred_language: values.preferredLanguage,
      owner_id: userId,
    })
    .select('id, name, business_type, location, preferred_language')
    .single()

  if (businessError || !business) {
    return { data: null, error: businessError }
  }

  const { error: memberError } = await supabase.from('business_members').insert({
    business_id: business.id,
    role: 'owner',
    user_id: userId,
  })

  if (memberError) {
    return { data: null, error: memberError }
  }

  const { error: subscriptionError } = await supabase.from('subscriptions').insert({
    business_id: business.id,
    plan: 'free',
    status: 'active',
  })

  if (subscriptionError) {
    return { data: null, error: subscriptionError }
  }

  return { data: business as Business, error: null }
}
