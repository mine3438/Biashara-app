import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createBusinessOnboarding, getBusinessesForUser } from '@/features/business/business-service'

const supabaseMock = vi.hoisted(() => ({
  businessesIn: vi.fn(),
  businessesInsert: vi.fn(),
  businessesSelect: vi.fn(),
  businessesSingle: vi.fn(),
  businessMembersEq: vi.fn(),
  businessMembersInsert: vi.fn(),
  businessMembersSelect: vi.fn(),
  from: vi.fn(),
  subscriptionsInsert: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: supabaseMock.from,
  },
}))

describe('business service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabaseMock.from.mockImplementation((table: string) => {
      if (table === 'business_members') {
        return {
          insert: supabaseMock.businessMembersInsert,
          select: supabaseMock.businessMembersSelect,
        }
      }

      if (table === 'businesses') {
        return {
          insert: supabaseMock.businessesInsert,
          select: supabaseMock.businessesSelect,
        }
      }

      if (table === 'subscriptions') {
        return {
          insert: supabaseMock.subscriptionsInsert,
        }
      }

      throw new Error(`Unexpected table: ${table}`)
    })
    supabaseMock.businessMembersSelect.mockReturnValue({ eq: supabaseMock.businessMembersEq })
    supabaseMock.businessesSelect.mockReturnValue({ in: supabaseMock.businessesIn })
    supabaseMock.businessesInsert.mockReturnValue({ select: supabaseMock.businessesSelect })
    supabaseMock.businessesSelect.mockReturnValue({ in: supabaseMock.businessesIn, single: supabaseMock.businessesSingle })
  })

  it('loads businesses through memberships for multiple-business support', async () => {
    supabaseMock.businessMembersEq.mockResolvedValue({
      data: [{ business_id: 'business-1', role: 'owner' }],
      error: null,
    })
    supabaseMock.businessesIn.mockResolvedValue({
      data: [
        {
          business_type: 'duka',
          id: 'business-1',
          location: 'Mwanza',
          name: 'Asha Shop',
          preferred_language: 'sw',
        },
      ],
      error: null,
    })

    const result = await getBusinessesForUser('user-123')

    expect(supabaseMock.from).toHaveBeenCalledWith('business_members')
    expect(supabaseMock.businessMembersEq).toHaveBeenCalledWith('user_id', 'user-123')
    expect(supabaseMock.businessesIn).toHaveBeenCalledWith('id', ['business-1'])
    expect(result.data?.[0]?.business.name).toBe('Asha Shop')
  })

  it('creates business, owner membership, and free subscription during onboarding', async () => {
    supabaseMock.businessesSingle.mockResolvedValue({
      data: {
        business_type: 'salon',
        id: 'business-1',
        location: 'Arusha',
        name: 'Asha Salon',
        preferred_language: 'en',
      },
      error: null,
    })
    supabaseMock.businessMembersInsert.mockResolvedValue({ error: null })
    supabaseMock.subscriptionsInsert.mockResolvedValue({ error: null })

    const result = await createBusinessOnboarding(
      {
        businessType: 'salon',
        location: 'Arusha',
        name: 'Asha Salon',
        preferredLanguage: 'en',
      },
      'user-123',
    )

    expect(supabaseMock.businessesInsert).toHaveBeenCalledWith({
      business_type: 'salon',
      location: 'Arusha',
      name: 'Asha Salon',
      owner_id: 'user-123',
      preferred_language: 'en',
    })
    expect(supabaseMock.businessMembersInsert).toHaveBeenCalledWith({
      business_id: 'business-1',
      role: 'owner',
      user_id: 'user-123',
    })
    expect(supabaseMock.subscriptionsInsert).toHaveBeenCalledWith({
      business_id: 'business-1',
      plan: 'free',
      status: 'active',
    })
    expect(result.data?.id).toBe('business-1')
  })
})
